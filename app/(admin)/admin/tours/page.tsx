"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Layers,
  Plus,
  Search,
  Star,
  Clock,
  Edit3,
  ExternalLink,
} from "lucide-react";
import { tourService } from "@/lib/services/tourService";
import { settingsService } from "@/lib/services/settingsService";
import { Tour } from "@/types/tour";

export default function ToursManagementPage() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [settings, setSettings] = useState(settingsService.getSettings());
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const loadTours = () => {
    setTours(tourService.getAllTours());
    setSettings(settingsService.getSettings());
  };

  useEffect(() => {
    loadTours();
    window.addEventListener("admin_tours_updated", loadTours);
    window.addEventListener("admin_settings_updated", loadTours);
    return () => {
      window.removeEventListener("admin_tours_updated", loadTours);
      window.removeEventListener("admin_settings_updated", loadTours);
    };
  }, []);

  const filteredTours = tours.filter((t) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (!t.title.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q)) {
        return false;
      }
    }
    if (selectedCategory !== "all" && !t.categories.includes(selectedCategory)) {
      return false;
    }
    return true;
  });

  const categories = [
    "Adventure & Outdoors",
    "Home Host & Culture",
    "Agro-Tourism",
    "Hiking & Trails",
  ];

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900 tracking-tight flex items-center space-x-2">
            <Layers className="w-6 h-6 text-brand-primary" />
            <span>Experience Catalog</span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Manage experience catalog, pricing tiers, and availability.
          </p>
        </div>

        <Link
          href="/admin/tours/new"
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-brand-primary hover:bg-brand-hover text-white transition-colors shadow-xs whitespace-nowrap flex-shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Experience</span>
        </Link>
      </div>

      {/* 4 Top KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 shadow-xs">
          <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Total Experiences</p>
          <p className="text-2xl font-extrabold text-neutral-900 tracking-tight mt-1 tabular-nums">
            {tours.length}
          </p>
          <p className="text-[11px] text-neutral-400 mt-0.5">All activities</p>
        </div>

        <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 shadow-xs">
          <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Active & Bookable</p>
          <p className="text-2xl font-extrabold text-emerald-700 tracking-tight mt-1 tabular-nums">
            {tours.length}
          </p>
          <p className="text-[11px] text-neutral-400 mt-0.5">Published live</p>
        </div>

        <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 shadow-xs">
          <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Activity Pillars</p>
          <p className="text-2xl font-extrabold text-neutral-900 tracking-tight mt-1 tabular-nums">
            {categories.length}
          </p>
          <p className="text-[11px] text-neutral-400 mt-0.5">Active categories</p>
        </div>

        <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 shadow-xs">
          <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Average Base Price</p>
          <p className="text-2xl font-extrabold text-neutral-900 tracking-tight mt-1 tabular-nums">
            {settingsService.formatMoney(tours.length > 0 ? tours.reduce((s, t) => s + t.price, 0) / tours.length : 0, settings)}
          </p>
          <p className="text-[11px] text-neutral-400 mt-0.5">Per person</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search experiences by title or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-neutral-50 hover:bg-neutral-100/60 focus:bg-white border border-neutral-300 focus:border-brand-primary rounded-xl outline-none transition-all placeholder:text-neutral-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pb-1 sm:pb-0">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap flex-shrink-0 transition-all ${
                selectedCategory === "all"
                  ? "bg-neutral-900 text-white shadow-xs"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              All ({tours.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap flex-shrink-0 transition-all ${
                  selectedCategory === cat
                    ? "bg-neutral-900 text-white shadow-xs"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tours Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTours.map((tour) => {
          return (
            <div
              key={tour.id}
              className="bg-white border border-neutral-200/90 rounded-2xl overflow-hidden shadow-xs hover:shadow-cardHover transition-all flex flex-col group"
            >
              {/* Tour Image with Badges */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100">
                <Image
                  src={tour.featuredImage}
                  alt={tour.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1 z-10">
                  {tour.badges.map((b) => (
                    <span
                      key={b}
                      className="bg-neutral-900/85 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-xs"
                    >
                      {b}
                    </span>
                  ))}
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-neutral-500 font-semibold">
                    <span className="text-brand-primary">{tour.categories[0]}</span>
                    <span className="flex items-center space-x-1">
                      <Star className="w-3.5 h-3.5 fill-brand-gold text-brand-gold" />
                      <span className="font-bold text-neutral-900">{tour.rating}</span>
                      <span>({tour.reviewCount})</span>
                    </span>
                  </div>

                  <h3 className="font-extrabold text-sm text-neutral-900 leading-snug line-clamp-2">
                    {tour.title}
                  </h3>

                  <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                    {tour.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-neutral-100 space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-[11px] text-neutral-400 block">Base Price</span>
                      <span className="font-extrabold text-base text-neutral-900 tabular-nums">
                        {settingsService.formatMoney(tour.price, settings)}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[11px] text-neutral-400 block">Duration</span>
                      <span className="text-xs font-bold text-neutral-700 flex items-center space-x-1 justify-end">
                        <Clock className="w-3.5 h-3.5 text-neutral-400" />
                        <span>{tour.duration}</span>
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <Link
                      href={`/tours/${tour.slug}`}
                      target="_blank"
                      className="inline-flex items-center space-x-1 text-xs font-semibold text-neutral-500 hover:text-neutral-800 transition-colors whitespace-nowrap flex-shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>View Live</span>
                    </Link>

                    <Link
                      href={`/admin/tours/${tour.id}/edit`}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-neutral-900 hover:bg-neutral-800 text-white transition-colors shadow-xs whitespace-nowrap flex-shrink-0"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
