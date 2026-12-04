import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Admin Sign In | Camp & Explore Kigali",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="min-h-screen bg-neutral-50 px-4 py-10 sm:px-6 flex items-center justify-center">
      <LoginForm
        configured={isSupabaseConfigured()}
        errorCode={params.error}
        nextPath={params.next}
      />
    </main>
  );
}
