import { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Admin Settings | Camp & Explore Kigali",
  description: "Admin settings are not yet available.",
};

export default function SettingsRedirectPage() {
  redirect("/admin/staff");
}
