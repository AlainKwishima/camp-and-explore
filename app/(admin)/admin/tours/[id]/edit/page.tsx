"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Save,
  Plus,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { tourService } from "@/lib/services/tourService";
import { operatingData } from "@/lib/services/operatingData";
import { TourDetail } from "@/types/tour";
import { TourImageManager } from "@/components/admin/tours/TourImageManager";

export default function TourEditPage() {
  const params = useParams();
  const tourId = params.id as string;

  const [tour, setTour] = useState<TourDetail | null>(null);
  const [activeTab, setActiveTab] = useState<"basic" | "packages" | "itinerary" | "inclusions" | "faqs">("basic");
  const [savedNotice, setSavedNotice] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    setActiveTab("basic");
    let active = true;
    void operatingData.getExperienceDetailById(tourId).then((record) => {
      if (!active || !record) return;
      const base = tourService.getTourDetail(record.tour.slug);
      setTour({ ...base, ...record.tour, ...record.detail, currency: "RWF" } as TourDetail);
    }).catch((error) => {
      console.error("Could not load activity from Supabase:", error);
      if (active) setSaveError("Could not load this activity. Check your admin access and try again.");
    });
    return () => { active = false; };
  }, [tourId]);

  if (!tour) {
    return (
      <div className="py-12 text-center text-neutral-500 text-sm">
        Loading experience details...
      </div>
    );
  }

  const supportsItinerary = tour.slug === "hiking" || tour.slug === "camping";

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tour) return;
    try {
      await operatingData.saveExperience(tour, tour);
    } catch (error) {
      console.error("Could not save activity in Supabase:", error);
      setSaveError("Changes could not be saved. Check your admin access and try again.");
      return;
    }
    setSaveError("");
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex min-w-0 items-start space-x-3">
          <Link
            href="/admin/tours"
            className="p-2 rounded-xl bg-white border border-neutral-300 hover:bg-neutral-50 text-neutral-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <span className="text-xs font-bold text-brand-primary uppercase tracking-wider block">
              Editing Experience
            </span>
            <h2 className="break-words text-lg sm:text-xl font-extrabold text-neutral-900 tracking-tight line-clamp-2">
              {tour.title}
            </h2>
            <p className="mt-1 text-xs leading-5 text-neutral-500">
              Changes stay in this browser and are not published to the public site.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-stretch sm:self-auto">
          {savedNotice && (
            <span className="inline-flex min-h-10 items-center space-x-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 animate-in fade-in">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Saved Successfully</span>
            </span>
          )}
          {saveError && <span role="alert" className="text-xs font-medium text-red-700">{saveError}</span>}

          <Link
            href={`/tours/${tour.slug}`}
            target="_blank"
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-700 transition-colors shadow-xs"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Live</span>
          </Link>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-brand-primary hover:bg-brand-hover text-white transition-colors shadow-xs"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex w-full max-w-full touch-pan-x items-center space-x-1 bg-neutral-100 p-1 rounded-xl overflow-x-auto overscroll-x-contain">
        {[
          { id: "basic", label: "Basic Info & Pricing" },
          { id: "packages", label: `Packages (${tour.packageOptions?.length || 0})` },
          { id: "itinerary", label: `Itinerary (${tour.itinerary?.length || 0})` },
          { id: "inclusions", label: "Inclusions & Location" },
          { id: "faqs", label: `FAQs (${tour.faqs?.length || 0})` },
        ].filter((tab) => tab.id !== "itinerary" || supportsItinerary).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as "basic" | "packages" | "itinerary" | "inclusions" | "faqs")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? "bg-white text-neutral-900 shadow-xs"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Form Containers */}
      <form onSubmit={handleSave} className="bg-white border border-neutral-200/90 rounded-2xl p-5 sm:p-6 shadow-xs space-y-6">
        {/* TAB 1: BASIC INFO */}
        {activeTab === "basic" && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">
                  Experience Title
                </label>
                <input
                  type="text"
                  value={tour.title}
                  onChange={(e) => setTour({ ...tour, title: e.target.value })}
                  className="w-full text-xs sm:text-sm border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary font-medium"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={tour.slug}
                  disabled
                  className="w-full text-xs sm:text-sm border border-neutral-200 bg-neutral-50 rounded-xl p-2.5 font-mono text-neutral-500 cursor-not-allowed"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">
                  Base Adult Price (FRw)
                </label>
                <input
                  type="number"
                  step="1"
                  value={tour.price}
                  onChange={(e) => setTour({ ...tour, price: parseFloat(e.target.value) || 0 })}
                  className="w-full text-xs sm:text-sm border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary font-medium"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">
                  Original Price (FRw, optional strike-through)
                </label>
                <input
                  type="number"
                  step="1"
                  value={tour.originalPrice || ""}
                  onChange={(e) => setTour({ ...tour, originalPrice: parseFloat(e.target.value) || undefined })}
                  className="w-full text-xs sm:text-sm border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary font-medium"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">
                  Duration Label
                </label>
                <input
                  type="text"
                  value={tour.duration}
                  onChange={(e) => setTour({ ...tour, duration: e.target.value })}
                  className="w-full text-xs sm:text-sm border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary font-medium"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">
                Short Description (Catalog Cards)
              </label>
              <textarea
                rows={3}
                value={tour.description}
                onChange={(e) => setTour({ ...tour, description: e.target.value })}
                className="w-full text-xs sm:text-sm border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary font-medium leading-relaxed"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">
                Full Experience Overview
              </label>
              <textarea
                rows={4}
                value={tour.overview || tour.description}
                onChange={(e) => setTour({ ...tour, overview: e.target.value })}
                className="w-full text-xs sm:text-sm border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary font-medium leading-relaxed"
              />
            </div>

            <TourImageManager
              images={tour.images || []}
              onChange={(images) => setTour({ ...tour, images, featuredImage: images[0] || "" })}
            />

            {/* Badges Selector */}
            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1.5">
                Promotion Badges
              </label>
              <div className="flex flex-wrap gap-2">
                {["Badge of Excellence", "Likely to Sell Out", "Top Rated", "Best Seller", "Family Friendly", "Guest Favorite"].map((badge) => {
                  const has = tour.badges.includes(badge);
                  return (
                    <button
                      key={badge}
                      type="button"
                      onClick={() => {
                        const next = has
                          ? tour.badges.filter((b) => b !== badge)
                          : [...tour.badges, badge];
                        setTour({ ...tour, badges: next });
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                        has
                          ? "bg-brand-primary text-white border-brand-primary shadow-xs"
                          : "bg-neutral-50 text-neutral-700 border-neutral-300 hover:bg-neutral-100"
                      }`}
                    >
                      {badge}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PACKAGES */}
        {activeTab === "packages" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                Package Tiers
              </span>
              <button
                type="button"
                onClick={() => {
                  const newPkg = {
                    id: `opt-${Date.now()}`,
                    title: "New Custom Package Tier",
                    duration: "2 hours",
                    startTime: "09:00 AM",
                    price: tour.price,
                    description: "Package description here.",
                    features: ["Guide included", "Refreshments provided"],
                  };
                  setTour({ ...tour, packageOptions: [...(tour.packageOptions || []), newPkg] });
                }}
                className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-neutral-900 text-white hover:bg-neutral-800"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Package Tier</span>
              </button>
            </div>

            <div className="space-y-3">
              {tour.packageOptions?.map((pkg, idx) => (
                <div key={pkg.id} className="p-4 bg-neutral-50 rounded-xl border border-neutral-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-neutral-500">Tier #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = tour.packageOptions.filter((p) => p.id !== pkg.id);
                        setTour({ ...tour, packageOptions: next });
                      }}
                      className="text-red-500 hover:text-red-700 text-xs font-semibold p-1"
                    >
                      Remove Tier
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Tier Title"
                      value={pkg.title}
                      onChange={(e) => {
                        const updated = [...tour.packageOptions];
                        updated[idx].title = e.target.value;
                        setTour({ ...tour, packageOptions: updated });
                      }}
                      className="text-xs border border-neutral-300 rounded-lg p-2 bg-white outline-none focus:border-brand-primary font-bold"
                    />

                    <input
                      type="text"
                      placeholder="Start Time (e.g. 09:00 AM)"
                      value={pkg.startTime}
                      onChange={(e) => {
                        const updated = [...tour.packageOptions];
                        updated[idx].startTime = e.target.value;
                        setTour({ ...tour, packageOptions: updated });
                      }}
                      className="text-xs border border-neutral-300 rounded-lg p-2 bg-white outline-none focus:border-brand-primary"
                    />

                    <input
                      type="number"
                      placeholder="Price per adult (FRw)"
                      value={pkg.price}
                      onChange={(e) => {
                        const updated = [...tour.packageOptions];
                        updated[idx].price = parseFloat(e.target.value) || 0;
                        setTour({ ...tour, packageOptions: updated });
                      }}
                      className="text-xs border border-neutral-300 rounded-lg p-2 bg-white outline-none focus:border-brand-primary font-semibold"
                    />
                  </div>

                  <input
                    type="text"
                    placeholder="Short description"
                    value={pkg.description}
                    onChange={(e) => {
                      const updated = [...tour.packageOptions];
                      updated[idx].description = e.target.value;
                      setTour({ ...tour, packageOptions: updated });
                    }}
                    className="w-full text-xs border border-neutral-300 rounded-lg p-2 bg-white outline-none focus:border-brand-primary"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: ITINERARY */}
        {activeTab === "itinerary" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                Itinerary Stops
              </span>
              <button
                type="button"
                onClick={() => {
                  const newStop = {
                    stopNumber: (tour.itinerary?.length || 0) + 1,
                    title: "New Scenic Stop",
                    duration: "30 minutes",
                    description: "Details of this stop.",
                    admissionIncluded: true,
                  };
                  setTour({ ...tour, itinerary: [...(tour.itinerary || []), newStop] });
                }}
                className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-neutral-900 text-white hover:bg-neutral-800"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Stop</span>
              </button>
            </div>

            <div className="space-y-3">
              {tour.itinerary?.map((stop, idx) => (
                <div key={idx} className="p-4 bg-neutral-50 rounded-xl border border-neutral-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-brand-dark bg-brand-light px-2 py-0.5 rounded">
                      Stop #{stop.stopNumber}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = tour.itinerary.filter((_, i) => i !== idx);
                        setTour({ ...tour, itinerary: next });
                      }}
                      className="text-red-500 hover:text-red-700 text-xs font-semibold"
                    >
                      Remove Stop
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="Stop Title"
                      value={stop.title}
                      onChange={(e) => {
                        const updated = [...tour.itinerary];
                        updated[idx].title = e.target.value;
                        setTour({ ...tour, itinerary: updated });
                      }}
                      className="sm:col-span-2 text-xs border border-neutral-300 rounded-lg p-2 bg-white font-bold"
                    />

                    <input
                      type="text"
                      placeholder="Duration (e.g. 45 mins)"
                      value={stop.duration}
                      onChange={(e) => {
                        const updated = [...tour.itinerary];
                        updated[idx].duration = e.target.value;
                        setTour({ ...tour, itinerary: updated });
                      }}
                      className="text-xs border border-neutral-300 rounded-lg p-2 bg-white"
                    />
                  </div>

                  <textarea
                    rows={2}
                    placeholder="Description of activities at this stop"
                    value={stop.description}
                    onChange={(e) => {
                      const updated = [...tour.itinerary];
                      updated[idx].description = e.target.value;
                      setTour({ ...tour, itinerary: updated });
                    }}
                    className="w-full text-xs border border-neutral-300 rounded-lg p-2 bg-white"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: INCLUSIONS & LOCATION */}
        {activeTab === "inclusions" && (
          <div className="space-y-5">
            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">
                Location Name
              </label>
              <input
                type="text"
                value={tour.departureDetails?.locationName || "Camp & Explore Kigali Base Pavilion"}
                onChange={(e) =>
                  setTour({
                    ...tour,
                    departureDetails: {
                      ...tour.departureDetails,
                      locationName: e.target.value,
                    },
                  })
                }
                className="w-full text-xs border border-neutral-300 rounded-xl p-2.5 font-medium"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">
                Location Address
              </label>
              <input
                type="text"
                value={tour.departureDetails?.locationAddress || "Mount Jali Road, Jali Sector, Gasabo District, Kigali"}
                onChange={(e) =>
                  setTour({
                    ...tour,
                    departureDetails: {
                      ...tour.departureDetails,
                      locationAddress: e.target.value,
                    },
                  })
                }
                className="w-full text-xs border border-neutral-300 rounded-xl p-2.5 font-medium"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">
                Inclusions
              </label>
              <textarea
                rows={3}
                value={tour.inclusions?.join("\n")}
                onChange={(e) => setTour({ ...tour, inclusions: e.target.value.split("\n") })}
                className="w-full text-xs border border-neutral-300 rounded-xl p-2.5 font-medium"
                placeholder="One item per line"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">
                Exclusions
              </label>
              <textarea
                rows={3}
                value={tour.exclusions?.join("\n")}
                onChange={(e) => setTour({ ...tour, exclusions: e.target.value.split("\n") })}
                className="w-full text-xs border border-neutral-300 rounded-xl p-2.5 font-medium"
                placeholder="One item per line"
              />
            </div>
          </div>
        )}

        {/* TAB 5: FAQS */}
        {activeTab === "faqs" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                Frequently Asked Questions
              </span>
              <button
                type="button"
                onClick={() => {
                  const newFaq = {
                    id: `faq-${Date.now()}`,
                    question: "New Question?",
                    answer: "Answer to the question.",
                  };
                  setTour({ ...tour, faqs: [...(tour.faqs || []), newFaq] });
                }}
                className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-neutral-900 text-white hover:bg-neutral-800"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add FAQ</span>
              </button>
            </div>

            <div className="space-y-3">
              {tour.faqs?.map((faq, idx) => (
                <div key={faq.id} className="p-4 bg-neutral-50 rounded-xl border border-neutral-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-neutral-500">FAQ #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = tour.faqs.filter((f) => f.id !== faq.id);
                        setTour({ ...tour, faqs: next });
                      }}
                      className="text-red-500 hover:text-red-700 text-xs font-semibold"
                    >
                      Remove FAQ
                    </button>
                  </div>

                  <input
                    type="text"
                    placeholder="Question"
                    value={faq.question}
                    onChange={(e) => {
                      const updated = [...tour.faqs];
                      updated[idx].question = e.target.value;
                      setTour({ ...tour, faqs: updated });
                    }}
                    className="w-full text-xs border border-neutral-300 rounded-lg p-2 bg-white font-bold"
                  />

                  <textarea
                    rows={2}
                    placeholder="Answer"
                    value={faq.answer}
                    onChange={(e) => {
                      const updated = [...tour.faqs];
                      updated[idx].answer = e.target.value;
                      setTour({ ...tour, faqs: updated });
                    }}
                    className="w-full text-xs border border-neutral-300 rounded-lg p-2 bg-white"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Save Bar */}
        <div className="pt-4 border-t border-neutral-100 flex items-center justify-end space-x-2">
          <Link
            href="/admin/tours"
            className="px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold text-neutral-600 hover:bg-neutral-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="px-5 py-2 bg-brand-primary hover:bg-brand-hover text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
