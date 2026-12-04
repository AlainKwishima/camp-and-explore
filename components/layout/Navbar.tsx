"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { ArrowLeft, Search, X } from "lucide-react";

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("search");
      if (q) setQuery(q);
    }
  }, []);

  const handleSearchChange = (val: string) => {
    setQuery(val);
    if (pathname === "/") {
      window.dispatchEvent(new CustomEvent("header_search", { detail: val }));
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pathname === "/") {
      window.dispatchEvent(new CustomEvent("header_search", { detail: query }));
    } else {
      router.push(`/?search=${encodeURIComponent(query)}`);
    }
  };

  const handleClear = () => {
    setQuery("");
    if (pathname === "/") {
      window.dispatchEvent(new CustomEvent("header_search", { detail: "" }));
    }
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3 sm:gap-6">
          {/* Left: Camp & Explore Kigali Logo */}
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            {pathname !== "/" && (
              <button
                type="button"
                onClick={handleBack}
                aria-label="Go back"
                className="inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand-primary text-white shadow-sm transition-colors hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40 sm:hidden"
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
            <Link
              href="/"
              className="group flex min-w-0 flex-shrink-0 items-center space-x-2.5 sm:space-x-3"
            >
              <div className="relative h-9 w-9 flex-shrink-0 overflow-hidden rounded-lg border border-neutral-200/80 bg-white shadow-xs sm:h-10 sm:w-10">
                <Image
                  src="/images/logo.jpg"
                  alt="Camp & Explore Kigali"
                  fill
                  priority
                  className="object-contain p-0.5"
                />
              </div>
              <span className="whitespace-nowrap text-sm font-extrabold tracking-tight text-neutral-900 transition-colors group-hover:text-brand-primary sm:text-lg">
                Camp & Explore Kigali
              </span>
            </Link>
          </div>

          {/* Search Bar Only */}
          <div className="mobile-search ml-auto hidden max-w-md flex-1 sm:block sm:max-w-lg md:max-w-xl">
            <form onSubmit={handleSearchSubmit} role="search" className="group relative w-full">
              <Search className="w-4 h-4 text-brand-primary/80 group-focus-within:text-brand-primary absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
              <input
                type="text"
                aria-label="Search activities"
                placeholder="Search activities (hiking, coffee, cuisine, camping)..."
                value={query}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/80 pl-11 pr-11 text-sm text-neutral-900 shadow-sm outline-none transition-all placeholder:text-neutral-500 hover:border-neutral-300 hover:bg-white focus:border-brand-primary focus:bg-white focus:ring-4 focus:ring-brand-primary/10"
              />
              {query && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>
          </div>
        </div>
      </div>
    </header>
  );
}
