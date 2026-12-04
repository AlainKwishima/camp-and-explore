"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { operatingData } from "@/lib/services/operatingData";
import { Tour } from "@/types/tour";
import { TourImageManager } from "@/components/admin/tours/TourImageManager";

export default function NewTourPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("Adventure & Outdoors");
  const [duration, setDuration] = useState("2 to 3 hours");
  const [price, setPrice] = useState("40500");
  const [location, setLocation] = useState("Mount Jali, Kigali, Rwanda");
  const [description, setDescription] = useState("");
  const [highlight1, setHighlight1] = useState("");
  const [highlight2, setHighlight2] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [saveError, setSaveError] = useState("");

  const handleTitleChange = (val: string) => {
    setTitle(val);
    setSlug(
      val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !slug.trim()) return;

    const newTour: Tour = {
      id: `tour-${slug}`,
      slug,
      title: title.trim(),
      location,
      rating: 5.0,
      reviewCount: 0,
      duration,
      price: parseFloat(price) || 33750,
      currency: "RWF",
      featuredImage: images[0] || "/images/tours/mount-jali-hiking.jpg",
      images: images.length ? images : ["/images/tours/mount-jali-hiking.jpg"],
      badges: ["New Experience"],
      categories: [category],
      freeCancellation: true,
      pickupAvailable: false,
      description: description.trim(),
      highlights: [highlight1, highlight2].filter(Boolean),
    };
    try {
      await operatingData.saveExperience(newTour);
      router.push(`/admin/tours`);
    } catch (error) {
      console.error("Could not create activity in Supabase:", error);
      setSaveError("This activity could not be saved. Check your admin access and try again.");
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-in fade-in duration-200">
      <div className="flex items-center space-x-3">
        <Link
          href="/admin/tours"
          className="p-2 rounded-xl bg-white border border-neutral-300 hover:bg-neutral-50 text-neutral-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h2 className="text-xl font-extrabold text-neutral-900 tracking-tight">
            Create Experience
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Add a new outdoor adventure, cultural tour, or workshop.
          </p>
          <p className="mt-1 text-xs leading-5 text-neutral-500">
            This prototype saves new experiences in this browser; it does not publish them to the public site.
          </p>
        </div>
      </div>

      <form onSubmit={handleCreate} className="bg-white border border-neutral-200/90 rounded-2xl p-6 shadow-xs space-y-5">
        {saveError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{saveError}</p>}
        <div>
          <label className="text-xs font-bold text-neutral-700 block mb-1">
            Experience Title *
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Mount Jali Sunset Bonfire & Traditional Storytelling"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            className="w-full text-sm border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary font-semibold"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-neutral-700 block mb-1">
              URL Slug *
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full text-xs font-mono border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-700 block mb-1">
              Primary Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full text-xs border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary font-medium"
            >
              <option value="Adventure & Outdoors">Adventure & Outdoors</option>
              <option value="Home Host & Culture">Home Host & Culture</option>
              <option value="Agro-Tourism">Agro-Tourism</option>
              <option value="Hiking & Trails">Hiking & Trails</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-bold text-neutral-700 block mb-1">
              Base Price (FRw) *
            </label>
            <input
              type="number"
              step="1"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full text-xs border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary font-semibold"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-700 block mb-1">
              Duration *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 2 hours"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full text-xs border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-700 block mb-1">
              Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full text-xs border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-neutral-700 block mb-1">
            Short Description *
          </label>
          <textarea
            rows={3}
            required
            placeholder="Describe the experience and what guests can expect..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full text-xs border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary leading-relaxed"
          />
        </div>

        <TourImageManager images={images} onChange={setImages} />

        <div className="space-y-2">
          <label className="text-xs font-bold text-neutral-700 block">
            Highlights
          </label>
          <input
            type="text"
            placeholder="Highlight 1 (e.g. 360-degree views over Kigali)"
            value={highlight1}
            onChange={(e) => setHighlight1(e.target.value)}
            className="w-full text-xs border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary"
          />
          <input
            type="text"
            placeholder="Highlight 2 (e.g. Traditional tea tasting included)"
            value={highlight2}
            onChange={(e) => setHighlight2(e.target.value)}
            className="w-full text-xs border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary"
          />
        </div>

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
            Create Experience
          </button>
        </div>
      </form>
    </div>
  );
}
