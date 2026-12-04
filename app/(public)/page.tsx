"use client";

import React, { useState, useMemo, useEffect } from "react";
import { toursList } from "@/data/tours";
import { Tour } from "@/types/tour";
import { operatingData } from "@/lib/services/operatingData";
import { TourGrid } from "@/components/catalog/TourGrid";
import { MapPin, Compass } from "lucide-react";

export default function CatalogPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [tours, setTours] = useState<Tour[]>(toursList);

  useEffect(() => {
    void operatingData.listExperiences().then(setTours).catch((error) => {
      console.error("Could not load the live activity catalog:", error);
    });

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("search");
      if (q) {
        setSearchQuery(q);
      }
    }

    const handleHeaderSearch = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      setSearchQuery(customEvent.detail ?? "");
    };

    window.addEventListener("header_search", handleHeaderSearch);
    return () => window.removeEventListener("header_search", handleHeaderSearch);
  }, []);

  // Compute filtered & sorted tours based on search
  const filteredTours = useMemo(() => {
    return tours
      .filter((tour: Tour) => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesTitle = tour.title.toLowerCase().includes(q);
          const matchesDesc = tour.description.toLowerCase().includes(q);
          const matchesCategory = tour.categories.some((c) =>
            c.toLowerCase().includes(q)
          );
          if (!matchesTitle && !matchesDesc && !matchesCategory) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.slug === "mount-jali-hiking") return -1;
        if (b.slug === "mount-jali-hiking") return 1;
        return b.reviewCount - a.reviewCount;
      });
  }, [searchQuery, tours]);

  const handleResetSearch = () => {
    setSearchQuery("");
    if (typeof window !== "undefined") {
      window.history.replaceState({}, "", "/");
      window.dispatchEvent(new CustomEvent("header_search", { detail: "" }));
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-16">
        {/* Clean Header Title */}
        <div className="pb-6">
          <h1 className="font-plus-jakarta text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
            Outdoor Adventures & Cultural Activities at Mount Jali
          </h1>
        </div>

        {/* Main Content Layout: Full-width Tour Grid */}
        <TourGrid
          tours={filteredTours}
          onResetFilters={handleResetSearch}
        />

        {/* Informative Camp & Explore Kigali Visitor Guide Section */}
        <section className="mt-16 sm:mt-20 pt-8 sm:pt-12 border-t border-neutral-200">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 mb-4 font-sans">
              Planning Your Visit to Camp & Explore Kigali (Mount Jali)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-neutral-600 leading-relaxed">
              <div>
                <h3 className="font-bold text-neutral-800 text-xs sm:text-sm mb-2 flex items-center">
                  <MapPin className="w-4 h-4 text-brand-primary mr-1.5 flex-shrink-0" />
                  <span>How to Get to Camp & Explore Kigali</span>
                </h3>
                <p>
                  Camp & Explore Kigali is situated on Mount Jali in Jali Sector, Gasabo District—just a 15-minute scenic drive
                  north of Nyabugogo and central Kigali. Please make your own way to our location by private car, taxi, or
                  motorcycle. Contact us if you need directions.
                </p>
              </div>

              <div>
                <h3 className="font-bold text-neutral-800 text-xs sm:text-sm mb-2 flex items-center">
                  <Compass className="w-4 h-4 text-brand-primary mr-1.5 flex-shrink-0" />
                  <span>Custom Packages for Groups & Hotels</span>
                </h3>
                <p>
                  We welcome private groups, team-building retreats, school excursions, and hotel partnerships. Activities
                  such as hiking, camping, archery, picnics, painting, bicycle rides, and movie nights can be combined into
                  custom half-day or full-day outings for groups.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
