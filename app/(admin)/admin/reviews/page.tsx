"use client";

import React, { useState } from "react";
import {
  Star,
  CheckCircle2,
  MessageSquare,
  Send,
  Search,
  Award,
} from "lucide-react";
import { mountJaliTourData } from "@/data/mountJaliTour";
import { Review } from "@/types/tour";

interface AdminReviewItem extends Review {
  experienceTitle: string;
  isFeatured: boolean;
  staffResponse?: string;
}

const INITIAL_REVIEWS: AdminReviewItem[] = [
  ...mountJaliTourData.reviewsList.map((r, idx) => ({
    ...r,
    experienceTitle: mountJaliTourData.title,
    isFeatured: idx === 0,
    staffResponse:
      idx === 0
        ? "Thank you so much David! Jean-Luc was thrilled to read your review. We hope to welcome you back for the banana brewing experience next time!"
        : undefined,
  })),
  {
    id: "rev-4",
    author: "Sophie Laurent",
    location: "Paris, France",
    rating: 5,
    date: "November 2026",
    title: "Incredible hands-on cooking in a real home",
    content: "Mama Keza taught us how to peel plantains traditional way and cook with imbehe wooden dishes. The food was delicious and full of flavor. Best authentic experience in Kigali!",
    travelerType: "Couples",
    verified: true,
    experienceTitle: "Traditional Rwandan Cuisine Cooking & Home Host Tasting Feast",
    isFeatured: true,
  },
  {
    id: "rev-5",
    author: "Kenji Sato",
    location: "Tokyo, Japan",
    rating: 5,
    date: "October 2026",
    title: "Best coffee experience I've had in Africa",
    content: "Roasting high-altitude beans over open wood embers in a clay pot was an unforgettable experience. Jean-Paul is a master coffee expert. Took home fresh roasted beans!",
    travelerType: "Solo",
    verified: true,
    experienceTitle: "Rwandan High-Altitude Coffee: Complete Crop-to-Cup Experience",
    isFeatured: false,
  },
];

export default function ReviewsModerationPage() {
  const [reviews, setReviews] = useState<AdminReviewItem[]>(INITIAL_REVIEWS);
  const [filterRating, setFilterRating] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [replyTextMap, setReplyTextMap] = useState<Record<string, string>>({});

  const handleToggleFeatured = (id: string) => {
    setReviews(
      reviews.map((r) => (r.id === id ? { ...r, isFeatured: !r.isFeatured } : r))
    );
  };

  const handleSendReply = (id: string) => {
    const text = replyTextMap[id];
    if (!text?.trim()) return;
    setReviews(
      reviews.map((r) => (r.id === id ? { ...r, staffResponse: text.trim() } : r))
    );
    setReplyTextMap({ ...replyTextMap, [id]: "" });
  };

  const filteredReviews = reviews.filter((r) => {
    if (filterRating > 0 && r.rating < filterRating) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (
        !r.author.toLowerCase().includes(q) &&
        !r.content.toLowerCase().includes(q) &&
        !r.experienceTitle.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  const totalReviews = reviews.length;
  const averageRating = totalReviews > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews).toFixed(1)
    : "5.0";
  const featuredCount = reviews.filter((r) => r.isFeatured).length;
  const responseRate = totalReviews > 0
    ? Math.round((reviews.filter((r) => !!r.staffResponse).length / totalReviews) * 100)
    : 100;

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900 tracking-tight flex items-center space-x-2">
            <Star className="w-6 h-6 text-brand-gold fill-brand-gold" />
            <span>Traveler Reviews</span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Monitor guest testimonials, feature highlights, and publish responses.
          </p>
        </div>
      </div>

      {/* 4 Top KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 shadow-xs">
          <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Total Reviews</p>
          <p className="text-2xl font-extrabold text-neutral-900 tracking-tight mt-1 tabular-nums">
            {totalReviews}
          </p>
          <p className="text-[11px] text-neutral-400 mt-0.5">All submissions</p>
        </div>

        <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 shadow-xs">
          <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Average Rating</p>
          <p className="text-2xl font-extrabold text-brand-gold tracking-tight mt-1 tabular-nums flex items-baseline space-x-1">
            <span>{averageRating}</span>
            <span className="text-xs text-neutral-400 font-semibold">/ 5.0</span>
          </p>
          <p className="text-[11px] text-neutral-400 mt-0.5">Overall score</p>
        </div>

        <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 shadow-xs">
          <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Featured</p>
          <p className="text-2xl font-extrabold text-emerald-700 tracking-tight mt-1 tabular-nums">
            {featuredCount}
          </p>
          <p className="text-[11px] text-neutral-400 mt-0.5">Public highlights</p>
        </div>

        <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 shadow-xs">
          <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Response Rate</p>
          <p className="text-2xl font-extrabold text-neutral-900 tracking-tight mt-1 tabular-nums">
            {responseRate}%
          </p>
          <p className="text-[11px] text-neutral-400 mt-0.5">Replies published</p>
        </div>
      </div>

      {/* Filter Row */}
      <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by guest, comment, or experience..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-neutral-50 border border-neutral-300 rounded-xl outline-none focus:border-brand-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto">
          <span className="text-xs font-bold text-neutral-500 mr-1">Filter:</span>
          {[0, 5, 4].map((stars) => (
            <button
              key={stars}
              type="button"
              onClick={() => setFilterRating(stars)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex-shrink-0 ${
                filterRating === stars
                  ? "bg-neutral-900 text-white shadow-xs"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              {stars === 0 ? "All Ratings" : `${stars} Stars`}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filteredReviews.map((rev) => (
          <div
            key={rev.id}
            className="bg-white border border-neutral-200/90 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4 hover:border-neutral-300 transition-all"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-neutral-100">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-extrabold text-sm sm:text-base text-neutral-900">
                    {rev.author}
                  </span>
                  {rev.location && (
                    <span className="text-xs text-neutral-400">({rev.location})</span>
                  )}
                  {rev.verified && (
                    <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Verified</span>
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold text-brand-primary mt-0.5">
                  {rev.experienceTitle} • <span className="text-neutral-400 font-normal">{rev.travelerType} • {rev.date}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto pt-1 sm:pt-0">
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < rev.rating
                          ? "fill-brand-gold text-brand-gold"
                          : "text-neutral-300"
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleFeatured(rev.id)}
                  className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-bold border transition-all whitespace-nowrap flex-shrink-0 ${
                    rev.isFeatured
                      ? "bg-brand-light text-brand-dark border-brand-primary/30"
                      : "bg-neutral-50 text-neutral-500 border-neutral-200 hover:text-neutral-800"
                  }`}
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>{rev.isFeatured ? "Featured" : "Feature"}</span>
                </button>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-xs sm:text-sm text-neutral-900 mb-1">
                &ldquo;{rev.title}&rdquo;
              </h4>
              <p className="text-xs text-neutral-600 leading-relaxed">
                {rev.content}
              </p>
            </div>

            {/* Official Staff Response */}
            {rev.staffResponse ? (
              <div className="p-3 bg-neutral-50 border border-neutral-200/80 rounded-xl space-y-1">
                <div className="flex items-center space-x-1.5 text-xs font-bold text-neutral-900">
                  <MessageSquare className="w-3.5 h-3.5 text-brand-primary" />
                  <span>Official Response:</span>
                </div>
                <p className="text-xs text-neutral-700 italic leading-relaxed">
                  &ldquo;{rev.staffResponse}&rdquo;
                </p>
              </div>
            ) : (
              <div className="pt-2 flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="Write an official response..."
                  value={replyTextMap[rev.id] || ""}
                  onChange={(e) =>
                    setReplyTextMap({ ...replyTextMap, [rev.id]: e.target.value })
                  }
                  className="flex-1 text-xs border border-neutral-300 rounded-xl px-3 py-2 outline-none focus:border-brand-primary"
                />
                <button
                  type="button"
                  onClick={() => handleSendReply(rev.id)}
                  className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 shadow-xs transition-colors whitespace-nowrap flex-shrink-0 self-end sm:self-auto w-full sm:w-auto"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Reply</span>
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
