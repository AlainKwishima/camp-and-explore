"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { FloatingWhatsAppButton } from "@/components/layout/FloatingWhatsAppButton";

const whatsappUrl = `https://wa.me/250788621474?text=${encodeURIComponent(
  "Hello Camp & Explore Kigali, I need help finding a page on your website."
)}`;

function TrailMap() {
  return (
    <svg
      aria-hidden="true"
      className="h-full w-full"
      viewBox="0 0 520 500"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M0 342 112 268l81 43 110-147 78 58 139-104v382H0V342Z" fill="#DDECE3" />
      <path d="m0 382 116-73 83 41 113-137 78 50 130-91v328H0v-118Z" fill="#C8DED0" />
      <path d="m0 427 121-80 81 36 112-115 79 54 127-71v249H0v-73Z" fill="#B3D1BE" />

      <g stroke="#95BBA4" strokeWidth="1.5" opacity=".78">
        <path d="M-28 93c57-42 138-48 197-11 66 41 95 32 150-2 52-33 106-25 156 10 33 23 58 28 85 15" />
        <path d="M-30 115c56-40 132-44 187-9 66 41 96 38 163-2 46-27 93-21 139 10 31 21 61 31 102 18" />
        <path d="M-31 139c52-36 123-41 177-7 71 44 108 42 175 1 44-27 84-20 124 8 35 24 70 36 118 20" />
        <path d="M-32 165c51-33 111-35 162-4 75 45 120 50 190 7 41-25 74-17 111 8 43 29 77 42 131 24" />
        <path d="M-25 200c44-29 101-29 145 1 76 52 137 58 209 17 39-23 66-10 103 15 46 31 85 44 140 26" />
        <path d="M41 461c31-49 80-67 128-43 50 25 96 15 132-22 38-39 79-44 119-11 34 28 65 40 105 28" />
        <path d="M58 481c27-41 67-55 106-35 56 29 109 19 150-23 31-31 64-34 96-8 39 31 74 47 120 36" />
      </g>

      <path
        className="not-found-trail"
        d="M70 397c29-22 41-73 91-79 48-6 60 32 104 4 41-26 50-90 104-99 39-7 56 21 82-2 18-16 14-45 39-67"
        stroke="#006D48"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="3 13"
      />

      <g transform="translate(470 142)">
        <circle r="25" fill="#F8FBF8" stroke="#006D48" strokeWidth="2" />
        <circle r="13" fill="#00875A" />
        <circle r="4" fill="#FFFFFF" />
        <path d="M0-37v-8M0 37v8M-37 0h-8M37 0h8" stroke="#006D48" strokeWidth="2" strokeLinecap="round" />
      </g>

      <g transform="translate(70 397)">
        <circle r="16" fill="#FFFFFF" stroke="#006D48" strokeWidth="2" />
        <circle r="5" fill="#00875A" />
      </g>

      <path d="M339 80v34m-17-17h34" stroke="#668E76" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="338" cy="97" r="24" stroke="#95BBA4" strokeWidth="1.5" />
    </svg>
  );
}

export default function NotFound() {
  const router = useRouter();

  const handleGoBack = () => {
    if (window.history.length > 1) {
      router.back();
      return;
    }

    router.push("/");
  };

  return (
    <main className="relative flex min-h-svh flex-col overflow-hidden bg-[#f7f9f6] text-neutral-900">
      <FloatingWhatsAppButton />

      <header className="mx-auto flex w-full max-w-7xl items-center px-5 py-5 sm:px-8 lg:px-12">
        <Link href="/" aria-label="Camp & Explore Kigali home" className="group flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-4">
          <span className="relative block h-10 w-10 overflow-hidden rounded-lg border border-neutral-200 bg-white">
            <Image src="/images/logo.jpg" alt="" fill priority sizes="40px" className="object-contain p-0.5" />
          </span>
          <span className="flex flex-col">
            <span className="text-sm font-bold leading-tight tracking-[-0.02em] text-neutral-900 transition-colors group-hover:text-brand-primary sm:text-base">
              Camp &amp; Explore Kigali
            </span>
            <span className="mt-0.5 text-[11px] leading-tight text-neutral-500">Culture &amp; nature at Mount Jali</span>
          </span>
        </Link>
      </header>

      <section className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-8 px-5 pb-12 pt-4 sm:px-8 sm:pb-16 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12 lg:px-12 lg:pb-20 lg:pt-6">
        <div className="not-found-copy order-1 max-w-[39rem] lg:order-1">
          <p className="mb-5 text-[clamp(5.5rem,13vw,9rem)] font-black leading-[0.78] tracking-[-0.075em] text-brand-dark sm:mb-7 sm:text-[clamp(7rem,11vw,10rem)]">
            404
          </p>
          <h1 className="max-w-[11ch] text-[2.5rem] font-bold leading-[1.04] tracking-[-0.04em] text-neutral-900 sm:text-5xl lg:text-[3.6rem]">
            This path ends here.
          </h1>
          <p className="mt-5 max-w-[47ch] text-base leading-7 text-neutral-600 sm:mt-6 sm:text-lg sm:leading-8">
            We couldn’t find the page you were looking for. Let’s get you back to the trails, views, and experiences of Mount Jali.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:items-center">
            <Link
              href="/"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-brand-primary px-5 text-sm font-semibold text-white shadow-[0_4px_10px_rgba(0,90,60,0.16)] transition duration-200 hover:-translate-y-0.5 hover:bg-brand-hover hover:shadow-[0_7px_16px_rgba(0,90,60,0.22)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-primary/25"
            >
              Explore activities
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleGoBack}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-5 text-sm font-semibold text-neutral-800 transition duration-200 hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neutral-400/20"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Go back
            </button>
          </div>

          <p className="mt-8 text-sm text-neutral-500 sm:mt-10">
            Need a hand?{" "}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-dark underline decoration-brand-primary/40 underline-offset-4 transition-colors hover:text-brand-primary hover:decoration-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
            >
              Message our team on WhatsApp
            </a>
          </p>
        </div>

        <div className="not-found-map order-2 mx-auto aspect-square w-full max-w-[25rem] overflow-hidden rounded-[1.75rem] border border-[#d4e3d8] bg-[#e9f1eb] lg:order-2 lg:max-w-[34rem] lg:rounded-[2rem]">
          <TrailMap />
        </div>
      </section>

      <footer className="mx-auto flex w-full max-w-7xl flex-col gap-1 border-t border-neutral-200/80 px-5 py-5 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <span>© 2026 Camp &amp; Explore Kigali</span>
        <span>Mount Jali · Kigali, Rwanda</span>
      </footer>
    </main>
  );
}
