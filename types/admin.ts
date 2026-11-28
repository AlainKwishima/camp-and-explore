import { CustomerBooking, SpecialRequirements } from "./tour";

export type StaffRole =
  | "super_admin"
  | "operations_manager"
  | "reservation_agent"
  | "field_guide";

export type StaffPermission =
  | "manage_bookings"
  | "manage_departures"
  | "manage_catalog"
  | "view_guests"
  | "moderate_reviews"
  | "view_analytics"
  | "manage_staff"
  | "manage_system_settings";

export interface PermissionDefinition {
  id: StaffPermission;
  label: string;
  category: "Operations" | "Content & CRM" | "Administration";
  description: string;
}

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
  roleTitle: string;
  avatarUrl?: string;
  phone: string;
  assignedTours?: string[];
  permissions?: StaffPermission[];
  active: boolean;
  createdAt?: string;
}

export interface Guide {
  id: string;
  name: string;
  phone: string;
  avatar?: string;
  specialties: string[];
  status: "available" | "on_trail" | "off_duty";
  languages: string[];
  rating: number;
  totalTripsCompleted: number;
}

export type BookingStatus =
  | "confirmed"
  | "provisionally_held"
  | "completed"
  | "cancelled";

export type PaymentStatus = "paid" | "pending" | "refunded" | "deposit_paid";

export type CheckInStatus =
  | "not_arrived"
  | "checked_in"
  | "on_trail"
  | "completed"
  | "no_show";

export interface InternalNote {
  id: string;
  author: string;
  authorRole: string;
  createdAt: string;
  text: string;
}

export interface AdminBooking extends CustomerBooking {
  assignedGuideId?: string;
  assignedGuideName?: string;
  specialReqAcknowledged?: boolean;
  specialReqAcknowledgedAt?: string;
  specialReqAcknowledgedBy?: string;
  internalNotes?: InternalNote[];
  paymentStatus: PaymentStatus;
  checkInStatus: CheckInStatus;
  pickupLocationNotes?: string;
}

export interface TrailStatus {
  summitTrail: "open" | "caution" | "closed";
  forestTrail: "open" | "caution" | "closed";
  basePavilion: "open" | "closed";
  weatherNotice: string;
  lastUpdated: string;
}

export interface DailyDepartureSlot {
  id: string;
  date: string;
  time: string;
  tourId: string;
  tourTitle: string;
  packageId: string;
  packageTitle: string;
  bookings: AdminBooking[];
  totalTravelers: number;
  assignedGuideId?: string;
  assignedGuideName?: string;
  specialFlagsCount: number;
  status: "scheduled" | "in_progress" | "completed" | "cancelled";
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  country?: string;
  totalBookings: number;
  totalSpend: number;
  firstBookedAt: string;
  lastBookedAt: string;
  dietaryFlags: string[];
  accessibilityFlags: string[];
  notes?: string;
}

export interface B2BPartnerInquiry {
  id: string;
  organization: string;
  contactPerson: string;
  email: string;
  phone: string;
  inquiryType: "hotel_concierge" | "corporate_retreat" | "school_group" | "custom_tour";
  targetDate?: string;
  guestEstimate: number;
  status: "new" | "quote_sent" | "contract_signed" | "completed" | "declined";
  quotedAmount?: number;
  notes?: string;
  createdAt: string;
}

export interface AdminSettings {
  currency: "USD" | "RWF";
  rwfRate: number; // e.g. 1350
  childDiscountPercent: number; // e.g. 25
  cancellationWindowHours: number; // e.g. 24
  organizationName: string;
  organizationLocation: string;
  organizationPhone: string;
  organizationAltPhone: string;
  organizationEmail: string;
  organizationWhatsApp: string;
  emergencyContact: string;
}
