"use client";

import React from "react";
import { Tour } from "@/types/tour";
import { TourCard } from "./TourCard";

interface TourGridProps {
  tours: Tour[];
  onResetFilters: () => void;
}

export function TourGrid({
  tours,
  onResetFilters,
}: TourGridProps) {
  return (
    <div className="w-full min-w-0">
      {/* Grid or Empty State */}
      {tours.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
          {tours.map((tour) => (
            <TourCard key={tour.id} tour={tour} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-neutral-50 border border-dashed border-neutral-300 rounded-2xl p-6 sm:p-8">
          <div className="w-12 h-12 rounded-full bg-neutral-200 text-neutral-500 flex items-center justify-center mx-auto mb-3 text-lg font-bold">
            ?
          </div>
          <h3 className="text-sm sm:text-base font-bold text-neutral-900 mb-1">
            No experiences found matching your search
          </h3>
          <p className="text-xs text-neutral-500 max-w-sm mx-auto mb-4 leading-relaxed">
            Try searching for a different keyword or explore all experiences at Mount Jali.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="px-4 py-2 bg-brand-primary hover:bg-brand-hover text-white text-xs font-bold rounded-lg transition-colors shadow-sm active:scale-95"
          >
            View All Experiences
          </button>
        </div>
      )}
    </div>
  );
}
