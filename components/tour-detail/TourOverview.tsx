"use client";

import React, { useState } from "react";
import { TourDetail } from "@/types/tour";
import { CheckCircle2, ChevronDown, ChevronUp } from "lucide-react";

interface TourOverviewProps {
  tour: TourDetail;
}

export function TourOverview({ tour }: TourOverviewProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section id="overview" className="scroll-mt-32 pb-8 border-b border-neutral-200 space-y-6">
      {/* Overview Description with Expand/Collapse */}
      <div>
        <h2 className="text-base sm:text-lg font-bold text-neutral-900 mb-2.5">Overview</h2>
        <div
          className={`text-xs sm:text-sm text-neutral-700 leading-relaxed space-y-3 whitespace-pre-line ${
            !expanded ? "line-clamp-4" : ""
          }`}
        >
          {tour.overview}
        </div>
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="mt-3 text-xs font-bold text-brand-primary hover:text-brand-hover inline-flex items-center space-x-1 transition-colors py-1"
        >
          <span>{expanded ? "Read less" : "Read more"}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Highlights List */}
      <div>
        <h3 className="text-sm font-bold text-neutral-900 mb-3">Tour Highlights</h3>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {tour.highlights.map((h, i) => (
            <li key={i} className="text-xs text-neutral-700 flex items-start space-x-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-brand-primary mt-0.5 flex-shrink-0" />
              <span className="leading-relaxed">{h}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
