"use client";

import React from "react";
import Link from "next/link";
import { Calendar } from "lucide-react";
import { formatRwf } from "@/lib/currency";

interface StickyMobileBarProps {
  price: number;
  slug: string;
}

export function StickyMobileBar({ price, slug }: StickyMobileBarProps) {
  return (
    <div
      data-sticky-mobile-bar
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-neutral-200 px-4 py-3 shadow-2xl flex items-center justify-between pb-[max(12px,env(safe-area-inset-bottom))]"
    >
      <div>
        <span className="text-[10px] text-neutral-500 block leading-tight">From</span>
        <div className="flex items-baseline space-x-1">
          <span className="text-xl font-extrabold text-neutral-900">{formatRwf(price)}</span>
          <span className="text-xs text-neutral-500">/ adult</span>
        </div>
      </div>

      <Link
        href={`/booking/${slug}`}
        className="px-5 py-2.5 bg-brand-primary hover:bg-brand-hover text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center space-x-1.5 active:scale-95"
      >
        <Calendar className="w-3.5 h-3.5" />
        <span>Book Now</span>
      </Link>
    </div>
  );
}
