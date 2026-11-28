import { Metadata } from "next";
import { StaffManagementView } from "@/components/admin/staff/StaffManagementView";

export const metadata: Metadata = {
  title: "Staff Management & Access Control | Camp & Explore Kigali Admin",
  description: "Manage employee credentials, operational roles, and granular privileges.",
};

export default function SettingsRedirectPage() {
  return <StaffManagementView />;
}