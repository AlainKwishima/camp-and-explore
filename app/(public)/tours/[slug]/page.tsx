import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { TourHeader } from "@/components/tour-detail/TourHeader";
import { PhotoGallery } from "@/components/tour-detail/PhotoGallery";
import { TourNavigationTabs } from "@/components/tour-detail/TourNavigationTabs";
import { TourOverview } from "@/components/tour-detail/TourOverview";
import { InclusionsExclusions } from "@/components/tour-detail/InclusionsExclusions";
import { ItineraryTimeline } from "@/components/tour-detail/ItineraryTimeline";
import { LocationDetails } from "@/components/tour-detail/LocationDetails";
import { ReviewsSection } from "@/components/tour-detail/ReviewsSection";
import { FaqAccordion } from "@/components/tour-detail/FaqAccordion";
import { StickyMobileBar } from "@/components/tour-detail/StickyMobileBar";
import { getTourDetailBySlug } from "@/lib/getTourDetailBySlug";

interface TourPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: TourPageProps): Promise<Metadata> {
  const { slug } = await params;
  const currentTour = await getTourDetailBySlug(slug);

  if (currentTour) {
    return {
      title: `${currentTour.title} | Camp & Explore Kigali`,
      description: currentTour.description,
      openGraph: {
        title: currentTour.title,
        description: currentTour.description,
        images: [currentTour.featuredImage],
      },
    };
  }

  return {
    title: "Experience Not Found | Camp & Explore Kigali",
  };
}

export default async function TourDetailPage({ params }: TourPageProps) {
  const { slug } = await params;

  const tour = await getTourDetailBySlug(slug);
  if (!tour) notFound();

  return (
    <div className="min-h-screen bg-white pb-28 lg:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        {/* Tour Header: Badges, Title, Ratings, Actions */}
        <TourHeader tour={tour} />

        {/* 5-Photo Mosaic Hero Gallery + Lightbox Modal */}
        <PhotoGallery images={tour.images} tourTitle={tour.title} />

        {/* Sticky Scroll Navigation Tabs */}
        <TourNavigationTabs showItinerary={tour.itinerary.length > 0} />

        {/* Activity Details */}
        <div className="mx-auto mt-6 max-w-4xl space-y-2">
          {/* 1. Overview */}
          <TourOverview tour={tour} />

          {/* 2. Inclusions & Exclusions */}
          <InclusionsExclusions
            inclusions={tour.inclusions}
            exclusions={tour.exclusions}
          />

          {tour.itinerary.length > 0 && <ItineraryTimeline stops={tour.itinerary} />}

          {/* 4. Activity Location */}
          <LocationDetails departureDetails={tour.departureDetails} />

          {/* 5. Traveler Reviews & Breakdown */}
          <ReviewsSection
            reviews={tour.reviewsList}
            rating={tour.rating}
            reviewCount={tour.reviewCount}
          />

          {/* 6. Frequently Asked Questions */}
          <FaqAccordion faqs={tour.faqs} />
        </div>
      </div>

      {/* Mobile Sticky Bottom CTA Bar */}
      <StickyMobileBar price={tour.price} slug={tour.slug} />
    </div>
  );
}
