import { AdminBooking, BookingStatus, PaymentStatus, CheckInStatus } from "@/types/admin";
import { seedBookingsList } from "@/data/seedBookings";
import { convertLegacyAmountToRwf } from "@/lib/currency";

const STORAGE_KEY = "camp_explorer_bookings";
type StoredBooking = Omit<AdminBooking, "currency"> & { currency?: string };

function normalizeBooking(raw: StoredBooking): AdminBooking {
  const isLegacyCurrency = raw.currency !== "RWF";
  return {
    ...raw,
    totalPrice: isLegacyCurrency ? convertLegacyAmountToRwf(raw.totalPrice) : raw.totalPrice,
    currency: "RWF",
    specialRequirements: {
      otherRequests: raw.specialRequirements?.otherRequests || undefined,
    },
    paymentStatus: raw.paymentStatus || (raw.status === "confirmed" ? "paid" : "pending"),
    checkInStatus: raw.checkInStatus || "not_arrived",
    specialReqAcknowledged: raw.specialReqAcknowledged ?? false,
    internalNotes: raw.internalNotes || [],
    assignedGuideId: raw.assignedGuideId || "",
    assignedGuideName: raw.assignedGuideName || "",
  };
}

export const bookingService = {
  getAllBookings(): AdminBooking[] {
    if (typeof window === "undefined") {
      return seedBookingsList;
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seedBookingsList));
        return seedBookingsList;
      }

      const parsed: StoredBooking[] = JSON.parse(stored);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seedBookingsList));
        return seedBookingsList;
      }

      // Check if seed bookings are already present; if not, merge them so admin is never empty
      const existingIds = new Set(parsed.map((b) => b.id));
      let hasNewSeed = false;
      let updatedSeedLabels = false;
      const merged = [...parsed];
      const seedsById = new Map(seedBookingsList.map((booking) => [booking.id, booking]));

      // Keep existing demo records aligned with the current catalog and single activity booking flow.
      for (const booking of merged) {
        const currentSeed = seedsById.get(booking.id);
        if (!currentSeed) continue;
        if (booking.tourTitle !== currentSeed.tourTitle || booking.packageTitle !== currentSeed.packageTitle) {
          booking.tourTitle = currentSeed.tourTitle;
          booking.packageTitle = currentSeed.packageTitle;
          updatedSeedLabels = true;
        }
      }

      for (const seed of seedBookingsList) {
        if (!existingIds.has(seed.id)) {
          merged.push(seed);
          hasNewSeed = true;
        }
      }

      if (hasNewSeed || updatedSeedLabels) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      }

      const normalized = merged.map(normalizeBooking);
      const hasLegacyRequirements = merged.some((booking) => {
        return Object.keys(booking.specialRequirements || {}).some((key) => key !== "otherRequests");
      });
      if (hasNewSeed || updatedSeedLabels || hasLegacyRequirements || normalized.some((booking, index) => booking.totalPrice !== merged[index].totalPrice || merged[index].currency !== "RWF")) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      }
      return normalized;
    } catch (err) {
      console.error("Error accessing localStorage bookings:", err);
      return seedBookingsList;
    }
  },

  getBookingById(id: string): AdminBooking | undefined {
    const list = this.getAllBookings();
    return list.find((b) => b.id === id);
  },

  updateBooking(id: string, updates: Partial<AdminBooking>): AdminBooking | null {
    if (typeof window === "undefined") return null;

    try {
      const list = this.getAllBookings();
      const index = list.findIndex((b) => b.id === id);
      if (index === -1) return null;

      const updated = {
        ...list[index],
        ...updates,
      };

      list[index] = updated;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      window.dispatchEvent(new CustomEvent("admin_bookings_updated", { detail: { id, updated } }));
      return updated;
    } catch (err) {
      console.error("Error updating booking:", err);
      return null;
    }
  },

  updateBookingStatus(id: string, status: BookingStatus): AdminBooking | null {
    return this.updateBooking(id, { status });
  },

  updatePaymentStatus(id: string, paymentStatus: PaymentStatus): AdminBooking | null {
    return this.updateBooking(id, { paymentStatus });
  },

  updateCheckInStatus(id: string, checkInStatus: CheckInStatus): AdminBooking | null {
    return this.updateBooking(id, { checkInStatus });
  },

  assignGuide(bookingId: string, guideId: string, guideName: string): AdminBooking | null {
    return this.updateBooking(bookingId, {
      assignedGuideId: guideId,
      assignedGuideName: guideName,
    });
  },

  acknowledgeSpecialReq(bookingId: string, staffName: string): AdminBooking | null {
    return this.updateBooking(bookingId, {
      specialReqAcknowledged: true,
      specialReqAcknowledgedAt: new Date().toISOString(),
      specialReqAcknowledgedBy: staffName,
    });
  },

  addInternalNote(bookingId: string, author: string, authorRole: string, text: string): AdminBooking | null {
    const booking = this.getBookingById(bookingId);
    if (!booking) return null;

    const newNote = {
      id: `note-${Date.now()}`,
      author,
      authorRole,
      createdAt: new Date().toISOString(),
      text,
    };

    const notes = [newNote, ...(booking.internalNotes || [])];
    return this.updateBooking(bookingId, { internalNotes: notes });
  },

  rescheduleBooking(bookingId: string, newDate: string, newTime: string): AdminBooking | null {
    return this.updateBooking(bookingId, {
      departureDate: newDate,
      departureTime: newTime,
    });
  },

  resetToSeed(): AdminBooking[] {
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seedBookingsList));
      window.dispatchEvent(new Event("admin_bookings_updated"));
    }
    return seedBookingsList;
  },
};
