import React from "react";
import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/layout/AdminShell";
import { redirect } from "next/navigation";
import { isAllowedAdminEmail, isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin Console | Camp & Explore Kigali Mount Jali",
  description: "Operations and booking management console for Camp & Explore Kigali Mount Jali, Kigali, Rwanda.",
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) redirect("/login?error=setup");

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const email = typeof data?.claims?.email === "string" ? data.claims.email : null;

  if (!isAllowedAdminEmail(email)) redirect("/login?error=unauthorized");

  return <AdminShell>{children}</AdminShell>;
}
