import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { mountJaliTourData } from "@/data/mountJaliTour";
import { toursList } from "@/data/tours";
import { TourHeader } from "@/components/tour-detail/TourHeader";
import { PhotoGallery } from "@/components/tour-detail/PhotoGallery";
import { TourNavigationTabs } from "@/components/tour-detail/TourNavigationTabs";
import { TourOverview } from "@/components/tour-detail/TourOverview";
import { InclusionsExclusions } from "@/components/tour-detail/InclusionsExclusions";
import { ItineraryTimeline } from "@/components/tour-detail/ItineraryTimeline";
import { MeetingPickup } from "@/components/tour-detail/MeetingPickup";
import { ReviewsSection } from "@/components/tour-detail/ReviewsSection";
import { FaqAccordion } from "@/components/tour-detail/FaqAccordion";
import { StickyMobileBar } from "@/components/tour-detail/StickyMobileBar";
import { getTourDetailBySlug } from "@/lib/getTourDetailBySlug";

interface TourPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return toursList.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: TourPageProps): Promise<Metadata> {
  const { slug } = await params;

  if (slug === "mount-jali-hiking") {
    return {
      title: `${mountJaliTourData.title} | Camp & Explore Kigali`,
      description: mountJaliTourData.description,
      openGraph: {
        title: mountJaliTourData.title,
        description: mountJaliTourData.description,
        images: [mountJaliTourData.featuredImage],
      },
    };
  }

  const basicTour = toursList.find((t) => t.slug === slug);
  if (basicTour) {
    return {
      title: `${basicTour.title} | Camp & Explore Kigali`,
      description: basicTour.description,
      openGraph: {
        title: basicTour.title,
        description: basicTour.description,
        images: [basicTour.featuredImage],
      },
    };
  }

  return {
    title: "Experience Not Found | Camp & Explore Kigali",
  };
}

export default async function TourDetailPage({ params }: TourPageProps) {
  const { slug } = await params;

  const tour = getTourDetailBySlug(slug);
  if (!tour) notFound();

  return (
    <div className="min-h-screen bg-white pb-28 lg:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        {/* Tour Header: Badges, Title, Ratings, Actions */}
        <TourHeader tour={tour} />

        {/* 5-Photo Mosaic Hero Gallery + Lightbox Modal */}
        <PhotoGallery images={tour.images} tourTitle={tour.title} />

        {/* Sticky Scroll Navigation Tabs */}
        <TourNavigationTabs />

        {/* Activity Details */}
        <div className="mx-auto mt-6 max-w-4xl space-y-2">
          {/* 1. Overview */}
          <TourOverview tour={tour} />

          {/* 2. Inclusions & Exclusions */}
          <InclusionsExclusions
            inclusions={tour.inclusions}
            exclusions={tour.exclusions}
          />

          {/* 3. Itinerary Timeline */}
          <ItineraryTimeline stops={tour.itinerary} />

          {/* 4. Meeting & Pickup Details */}
          <MeetingPickup departureDetails={tour.departureDetails} />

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
