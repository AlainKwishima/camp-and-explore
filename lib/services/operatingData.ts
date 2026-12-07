import { createClient } from "@/lib/supabase/client";
import type { AdminBooking } from "@/types/admin";
import type { Tour, TourDetail } from "@/types/tour";

type ExperienceRow = {
  id: string; slug: string; title: string; location: string; rating: number;
  review_count: number; duration: string; price_rwf: number; original_price_rwf: number | null;
  featured_image: string; images: string[]; badges: string[]; categories: string[];
  free_cancellation: boolean; pickup_available: boolean; description: string;
  highlights: string[]; detail: Record<string, unknown>; is_published: boolean; sort_order: number;
};

type BookingRow = {
  id: string; booking_code: string; experience_id: string; tour_title: string;
  package_id: string; package_title: string; departure_date: string; departure_time: string;
  adults: number; children: number; total_travelers: number; total_price_rwf: number;
  lead_traveler: AdminBooking["leadTraveler"]; nationality: string | null;
  pickup_location: string | null; preferred_language: string | null;
  preferred_language_other: string | null; emergency_contact: AdminBooking["emergencyContact"] | null;
  special_requests: string | null; status: AdminBooking["status"];
  payment_status: AdminBooking["paymentStatus"]; check_in_status: AdminBooking["checkInStatus"];
  assigned_guide_id: string | null; assigned_guide_name: string | null;
  special_req_acknowledged: boolean; special_req_acknowledged_at: string | null;
  special_req_acknowledged_by: string | null; internal_notes: AdminBooking["internalNotes"];
  created_at: string;
};

const fromExperience = (row: ExperienceRow): Tour => ({
  id: row.id, slug: row.slug, title: row.title, location: row.location, rating: Number(row.rating),
  reviewCount: row.review_count, duration: row.duration, price: Number(row.price_rwf),
  originalPrice: row.original_price_rwf === null ? undefined : Number(row.original_price_rwf),
  currency: "RWF", featuredImage: row.featured_image, images: row.images ?? [], badges: row.badges ?? [],
  categories: row.categories ?? [], freeCancellation: row.free_cancellation,
  pickupAvailable: row.pickup_available, description: row.description, highlights: row.highlights ?? [],
});

const fromBooking = (row: BookingRow): AdminBooking => ({
  id: row.booking_code, tourTitle: row.tour_title, packageId: row.package_id,
  packageTitle: row.package_title, departureDate: row.departure_date,
  departureTime: row.departure_time, adults: row.adults, children: row.children,
  totalTravelers: row.total_travelers, totalPrice: Number(row.total_price_rwf), currency: "RWF",
  nationality: row.nationality ?? undefined, pickupLocation: row.pickup_location ?? undefined,
  preferredLanguage: row.preferred_language ?? undefined,
  preferredLanguageOther: row.preferred_language_other ?? undefined,
  emergencyContact: row.emergency_contact ?? undefined, leadTraveler: row.lead_traveler,
  specialRequirements: { otherRequests: row.special_requests ?? undefined }, status: row.status,
  paymentStatus: row.payment_status, checkInStatus: row.check_in_status,
  assignedGuideId: row.assigned_guide_id ?? "", assignedGuideName: row.assigned_guide_name ?? "",
  specialReqAcknowledged: row.special_req_acknowledged,
  specialReqAcknowledgedAt: row.special_req_acknowledged_at ?? undefined,
  specialReqAcknowledgedBy: row.special_req_acknowledged_by ?? undefined,
  internalNotes: row.internal_notes ?? [], createdAt: row.created_at,
});

export const operatingData = {
  async listExperiences(): Promise<Tour[]> {
    const { data, error } = await createClient().from("experiences").select("*").order("sort_order");
    if (error) throw error;
    return (data as ExperienceRow[]).map(fromExperience);
  },

  async getExperienceById(id: string): Promise<Tour | undefined> {
    const { data, error } = await createClient().from("experiences").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    return data ? fromExperience(data as ExperienceRow) : undefined;
  },

  async getExperienceDetailById(id: string): Promise<{ tour: Tour; detail: Record<string, unknown> } | undefined> {
    const { data, error } = await createClient().from("experiences").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    if (!data) return undefined;
    const row = data as ExperienceRow;
    return { tour: fromExperience(row), detail: row.detail ?? {} };
  },

  async saveExperience(tour: Tour, detail?: TourDetail): Promise<void> {
    const supabase = createClient();
    const { data: current } = await supabase.from("experiences").select("images,featured_image").eq("id", tour.id).maybeSingle();
    const storedImages: string[] = [];
    for (const [index, image] of tour.images.entries()) {
      if (!image.startsWith("data:image/")) {
        storedImages.push(image);
        continue;
      }
      const mime = image.match(/^data:(image\/[a-z0-9.+-]+);base64,/i)?.[1] ?? "image/jpeg";
      const extension = mime.split("/")[1]?.replace("jpeg", "jpg") ?? "jpg";
      const blob = await (await fetch(image)).blob();
      const path = `${tour.id}/${crypto.randomUUID()}-${index}.${extension}`;
      const { error: uploadError } = await supabase.storage.from("experience-images").upload(path, blob, {
        contentType: mime,
        upsert: false,
      });
      if (uploadError) throw uploadError;
      storedImages.push(supabase.storage.from("experience-images").getPublicUrl(path).data.publicUrl);
    }
    const normalizedTour = { ...tour, images: storedImages, featuredImage: storedImages[0] ?? tour.featuredImage };
    const normalizedDetail = detail
      ? { ...detail, images: storedImages, featuredImage: normalizedTour.featuredImage }
      : {};
    const { error } = await createClient().from("experiences").upsert({
      id: normalizedTour.id, slug: normalizedTour.slug, title: normalizedTour.title, location: normalizedTour.location,
      rating: normalizedTour.rating, review_count: normalizedTour.reviewCount, duration: normalizedTour.duration,
      price_rwf: normalizedTour.price, original_price_rwf: normalizedTour.originalPrice ?? null,
      featured_image: normalizedTour.featuredImage, images: storedImages, badges: normalizedTour.badges,
      categories: normalizedTour.categories, free_cancellation: normalizedTour.freeCancellation,
      pickup_available: normalizedTour.pickupAvailable, description: normalizedTour.description,
      highlights: normalizedTour.highlights, detail: normalizedDetail, is_published: true,
      updated_at: new Date().toISOString(),
    });
    if (error) throw error;

    const publicPrefix = "/storage/v1/object/public/experience-images/";
    const oldImages = [current?.featured_image, ...(current?.images ?? [])].filter((value): value is string => Boolean(value));
    const kept = new Set([normalizedTour.featuredImage, ...storedImages]);
    const removedPaths = [...new Set(oldImages
      .filter((url) => url.includes(publicPrefix) && !kept.has(url))
      .map((url) => decodeURIComponent(url.split(publicPrefix)[1])) )];
    if (removedPaths.length) {
      const { error: removeError } = await supabase.storage.from("experience-images").remove(removedPaths);
      if (removeError) console.error("Could not remove unused experience photos:", removeError);
    }
  },

  async listBookings(): Promise<AdminBooking[]> {
    const { data, error } = await createClient().from("bookings").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return (data as BookingRow[]).map(fromBooking);
  },

  async submitBooking(input: {
    id: string; experienceId: string; tourTitle: string; packageId: string; packageTitle: string;
    departureDate: string; departureTime: string; adults: number; children: number;
    leadTraveler: AdminBooking["leadTraveler"]; nationality?: string;
    preferredLanguage?: string; preferredLanguageOther?: string;
    specialRequests?: string;
  }): Promise<void> {
    const { error } = await createClient().from("bookings").insert({
      booking_code: input.id, experience_id: input.experienceId, tour_title: input.tourTitle,
      package_id: input.packageId, package_title: input.packageTitle,
      departure_date: input.departureDate, departure_time: input.departureTime,
      adults: input.adults, children: input.children, total_price_rwf: 0,
      lead_traveler: input.leadTraveler, nationality: input.nationality ?? null,
      pickup_location: null, preferred_language: input.preferredLanguage ?? null,
      preferred_language_other: input.preferredLanguageOther ?? null,
      special_requests: input.specialRequests ?? null, status: "provisionally_held",
      payment_status: "pending", check_in_status: "not_arrived",
    });
    if (error) throw error;
  },

  async createManualBooking(input: {
    id: string;
    experienceId: string;
    packageTitle: string;
    departureDate: string;
    departureTime: string;
    adults: number;
    children: number;
    leadTraveler: AdminBooking["leadTraveler"];
    nationality?: string;
    preferredLanguage: string;
    preferredLanguageOther?: string;
    specialRequests?: string;
    status: AdminBooking["status"];
    paymentStatus: AdminBooking["paymentStatus"];
  }): Promise<AdminBooking> {
    const { data, error } = await createClient()
      .from("bookings")
      .insert({
        booking_code: input.id,
        experience_id: input.experienceId,
        tour_title: "",
        package_id: "manual",
        package_title: input.packageTitle,
        departure_date: input.departureDate,
        departure_time: input.departureTime,
        adults: input.adults,
        children: input.children,
        total_price_rwf: 0,
        lead_traveler: input.leadTraveler,
        nationality: input.nationality || null,
        pickup_location: null,
        preferred_language: input.preferredLanguage,
        preferred_language_other: input.preferredLanguage === "Other" ? input.preferredLanguageOther || null : null,
        special_requests: input.specialRequests || null,
        status: input.status,
        payment_status: input.paymentStatus,
        check_in_status: "not_arrived",
      })
      .select("*")
      .single();

    if (error) throw error;
    return fromBooking(data as BookingRow);
  },

  async updateBooking(bookingCode: string, updates: Partial<AdminBooking>): Promise<AdminBooking> {
    const payload: Record<string, unknown> = {};
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.paymentStatus !== undefined) payload.payment_status = updates.paymentStatus;
    if (updates.checkInStatus !== undefined) payload.check_in_status = updates.checkInStatus;
    if (updates.assignedGuideId !== undefined) payload.assigned_guide_id = updates.assignedGuideId;
    if (updates.assignedGuideName !== undefined) payload.assigned_guide_name = updates.assignedGuideName;
    if (updates.specialReqAcknowledged !== undefined) payload.special_req_acknowledged = updates.specialReqAcknowledged;
    if (updates.specialReqAcknowledgedAt !== undefined) payload.special_req_acknowledged_at = updates.specialReqAcknowledgedAt;
    if (updates.specialReqAcknowledgedBy !== undefined) payload.special_req_acknowledged_by = updates.specialReqAcknowledgedBy;
    if (updates.internalNotes !== undefined) payload.internal_notes = updates.internalNotes;
    const { data, error } = await createClient().from("bookings").update(payload).eq("booking_code", bookingCode).select("*").single();
    if (error) throw error;
    return fromBooking(data as BookingRow);
  },
};
