import type { AdminBooking } from "@/types/admin";

export function getBookingRequestSummary(booking: AdminBooking) {
  return {
    additionalInformation: booking.specialRequirements?.otherRequests?.trim() || "",
  };
}

export function bookingHasRequests(booking: AdminBooking) {
  return Boolean(getBookingRequestSummary(booking).additionalInformation);
}

export function bookingRequestPreview(booking: AdminBooking) {
  return getBookingRequestSummary(booking).additionalInformation;
}
