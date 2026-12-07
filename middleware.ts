import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isAdminHost } from "@/lib/admin/hosts";

export async function middleware(request: NextRequest) {
  const adminHost = isAdminHost(request.nextUrl.hostname);
  const isAdminHostRoot = adminHost && request.nextUrl.pathname === "/";
  // The main website homepage is public. Only the dedicated admin host's root
  // should be rewritten to the protected admin dashboard.
  if (request.nextUrl.pathname === "/" && !adminHost) {
    return NextResponse.next({ request });
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) {
    return isAdminHostRoot
      ? NextResponse.rewrite(new URL("/admin", request.url))
      : NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const email = typeof data?.claims?.email === "string" ? data.claims.email : "";
  const allowedEmails = (process.env.ADMIN_ALLOWED_EMAILS ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  const isAllowed = allowedEmails.includes(email.toLowerCase());

  if (!isAllowed) {
    const loginUrl = new URL("/login", request.url);
    if (email) loginUrl.searchParams.set("error", "unauthorized");
    loginUrl.searchParams.set("next", isAdminHostRoot ? "/" : request.nextUrl.pathname);
    const redirect = NextResponse.redirect(loginUrl);
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  }

  if (isAdminHostRoot) {
    const rewrite = NextResponse.rewrite(new URL("/admin", request.url));
    response.cookies.getAll().forEach((cookie) => rewrite.cookies.set(cookie));
    return rewrite;
  }

  return response;
}

export const config = {
  matcher: ["/", "/admin/:path*"],
};
