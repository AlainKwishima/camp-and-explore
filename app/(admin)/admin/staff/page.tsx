import { Metadata } from "next";
import { StaffManagementView } from "@/components/admin/staff/StaffManagementView";

export const metadata: Metadata = {
  title: "Staff | Camp & Explore Kigali Admin",
  description: "Manage staff contact records and saved role profiles.",
};

export default function StaffPage() {
  return <StaffManagementView />;
}
