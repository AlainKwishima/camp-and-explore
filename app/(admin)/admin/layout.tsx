import React from "react";
import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/layout/AdminShell";

export const metadata: Metadata = {
  title: "Admin Console | Camp & Explore Kigali Mount Jali",
  description: "Operations and booking management console for Camp & Explore Kigali Mount Jali, Kigali, Rwanda.",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminShell>{children}</AdminShell>;
}
