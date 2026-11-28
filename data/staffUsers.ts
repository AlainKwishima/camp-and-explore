import { StaffUser, StaffRole, StaffPermission, PermissionDefinition } from "@/types/admin";

export const PERMISSION_DEFINITIONS: PermissionDefinition[] = [
  {
    id: "manage_bookings",
    label: "Bookings & Safety Dossiers",
    category: "Operations",
    description: "Create, confirm, cancel reservations, manage deposit statuses, and review dietary/allergy flags.",
  },
  {
    id: "manage_departures",
    label: "Daily Departures & Guide Dispatch",
    category: "Operations",
    description: "Assign field guides, update trail conditions (Open/Caution/Closed), and manage on-trail check-ins.",
  },
  {
    id: "manage_catalog",
    label: "Experience Catalog CMS",
    category: "Content & CRM",
    description: "Publish and update tour itineraries, packages, pricing tiers, inclusions, and photography.",
  },
  {
    id: "view_guests",
    label: "Guests CRM & History",
    category: "Content & CRM",
    description: "Access traveler directory, lifetime spend stats, dietary precautions, and WhatsApp contact links.",
  },
  {
    id: "moderate_reviews",
    label: "Review Moderation",
    category: "Content & CRM",
    description: "Approve, feature, and respond to public traveler ratings and Mount Jali reviews.",
  },
  {
    id: "view_analytics",
    label: "Revenue & Analytics",
    category: "Administration",
    description: "Inspect business KPIs, conversion rates, pillar performance, and export financial summaries.",
  },
  {
    id: "manage_staff",
    label: "Staff & Access Control",
    category: "Administration",
    description: "Add, remove, and configure staff team accounts, role titles, and granular permissions.",
  },
  {
    id: "manage_system_settings",
    label: "Platform Policies & Currency",
    category: "Administration",
    description: "Update official organization contact info, emergency numbers, and USD/RWF exchange rates.",
  },
];

export const ROLE_DEFAULT_PERMISSIONS: Record<StaffRole, StaffPermission[]> = {
  super_admin: [
    "manage_bookings",
    "manage_departures",
    "manage_catalog",
    "view_guests",
    "moderate_reviews",
    "view_analytics",
    "manage_staff",
    "manage_system_settings",
  ],
  operations_manager: [
    "manage_bookings",
    "manage_departures",
    "manage_catalog",
    "view_guests",
    "view_analytics",
  ],
  reservation_agent: [
    "manage_bookings",
    "view_guests",
    "moderate_reviews",
  ],
  field_guide: [
    "manage_departures",
  ],
};

export const staffUsersList: StaffUser[] = [
  {
    id: "staff-1",
    name: "Alain Kwishima",
    email: "alain@campandexplorekigali.com",
    role: "super_admin",
    roleTitle: "Founder & Executive Director",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    phone: "+250 788 621 474",
    permissions: [
      "manage_bookings",
      "manage_departures",
      "manage_catalog",
      "view_guests",
      "moderate_reviews",
      "view_analytics",
      "manage_staff",
      "manage_system_settings",
    ],
    active: true,
    createdAt: "2026-01-10",
  },
  {
    id: "staff-2",
    name: "Cedric Mugabo",
    email: "cedric@campandexplorekigali.com",
    role: "operations_manager",
    roleTitle: "Head of Operations & Trail Logistics",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    phone: "+250 788 223 344",
    permissions: [
      "manage_bookings",
      "manage_departures",
      "manage_catalog",
      "view_guests",
      "view_analytics",
    ],
    active: true,
    createdAt: "2026-02-01",
  },
  {
    id: "staff-3",
    name: "Aline Uwase",
    email: "aline@campandexplorekigali.com",
    role: "reservation_agent",
    roleTitle: "Reservations & Guest Relations Specialist",
    avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    phone: "+250 728 421 419",
    permissions: [
      "manage_bookings",
      "view_guests",
      "moderate_reviews",
    ],
    active: true,
    createdAt: "2026-03-15",
  },
  {
    id: "staff-4",
    name: "Jean-Luc Ndayisenga",
    email: "jeanluc@campandexplorekigali.com",
    role: "field_guide",
    roleTitle: "Senior Mountain Trail Guide",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    phone: "+250 788 412 890",
    permissions: [
      "manage_departures",
    ],
    active: true,
    createdAt: "2026-04-01",
  },
];
