import { DailyDepartureSlot, TrailStatus } from "@/types/admin";
import { bookingService } from "./bookingService";
import { guidesList } from "@/data/guides";

const TRAIL_STATUS_KEY = "camp_explorer_trail_status";

const DEFAULT_TRAIL_STATUS: TrailStatus = {
  summitTrail: "open",
  forestTrail: "open",
  basePavilion: "open",
  weatherNotice: "Clear morning mountain skies. Moderate breeze at summit ridge. Optimal hiking conditions.",
  lastUpdated: new Date().toISOString(),
};

export const operationsService = {
  getTrailStatus(): TrailStatus {
    if (typeof window === "undefined") return DEFAULT_TRAIL_STATUS;
    try {
      const stored = localStorage.getItem(TRAIL_STATUS_KEY);
      if (!stored) {
        localStorage.setItem(TRAIL_STATUS_KEY, JSON.stringify(DEFAULT_TRAIL_STATUS));
        return DEFAULT_TRAIL_STATUS;
      }
      return JSON.parse(stored);
    } catch {
      return DEFAULT_TRAIL_STATUS;
    }
  },

  updateTrailStatus(updates: Partial<TrailStatus>): TrailStatus {
    const current = this.getTrailStatus();
    const updated: TrailStatus = {
      ...current,
      ...updates,
      lastUpdated: new Date().toISOString(),
    };

    if (typeof window !== "undefined") {
      localStorage.setItem(TRAIL_STATUS_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("trail_status_updated", { detail: updated }));
    }

    return updated;
  },

  getDailyDepartureSlots(date: string): DailyDepartureSlot[] {
    const allBookings = bookingService.getAllBookings();
    const dateBookings = allBookings.filter(
      (b) => b.departureDate === date && b.status !== "cancelled"
    );

    // Group bookings by time and tour
    const slotMap = new Map<string, DailyDepartureSlot>();

    for (const b of dateBookings) {
      const slotKey = `${b.departureTime}-${b.tourTitle}-${b.packageTitle}`;

      if (!slotMap.has(slotKey)) {
        // Calculate special flags
        const hasFlags =
          b.specialRequirements.dietaryRestrictions.some((d) => d !== "No Dietary Restrictions") ||
          Boolean(b.specialRequirements.otherDietaryOrAllergies) ||
          b.specialRequirements.accessibilityNeeds.some((a) => a !== "No Special Needs") ||
          Boolean(b.specialRequirements.otherSpecialNeeds);

        slotMap.set(slotKey, {
          id: `slot-${date}-${b.departureTime.replace(/[: ]/g, "-")}-${slotMap.size + 1}`,
          date: b.departureDate,
          time: b.departureTime,
          tourId: b.packageId,
          tourTitle: b.tourTitle,
          packageId: b.packageId,
          packageTitle: b.packageTitle,
          bookings: [b],
          totalTravelers: b.totalTravelers,
          assignedGuideId: b.assignedGuideId || "",
          assignedGuideName: b.assignedGuideName || "",
          specialFlagsCount: hasFlags ? 1 : 0,
          status: b.checkInStatus === "completed" ? "completed" : b.checkInStatus === "on_trail" ? "in_progress" : "scheduled",
        });
      } else {
        const slot = slotMap.get(slotKey)!;
        slot.bookings.push(b);
        slot.totalTravelers += b.totalTravelers;
        const hasFlags =
          b.specialRequirements.dietaryRestrictions.some((d) => d !== "No Dietary Restrictions") ||
          Boolean(b.specialRequirements.otherDietaryOrAllergies) ||
          b.specialRequirements.accessibilityNeeds.some((a) => a !== "No Special Needs") ||
          Boolean(b.specialRequirements.otherSpecialNeeds);
        if (hasFlags) slot.specialFlagsCount += 1;
        if (!slot.assignedGuideId && b.assignedGuideId) {
          slot.assignedGuideId = b.assignedGuideId;
          slot.assignedGuideName = b.assignedGuideName;
        }
      }
    }

    return Array.from(slotMap.values()).sort((a, b) => a.time.localeCompare(b.time));
  },

  getAllGuides() {
    return guidesList;
  },
};
