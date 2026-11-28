import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, MapPin } from "lucide-react";
import { BookingWidget } from "@/components/tour-detail/BookingWidget";
import { getTourDetailBySlug } from "@/lib/getTourDetailBySlug";
import { mountJaliTourData } from "@/data/mountJaliTour";
import { toursList } from "@/data/tours";

interface BookingPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return [
    { slug: mountJaliTourData.slug },
    ...toursList.map((tour) => ({ slug: tour.slug })),
  ];
}

export async function generateMetadata({ params }: BookingPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tour = getTourDetailBySlug(slug);

  return {
    title: tour ? `Book ${tour.title} | Camp & Explore Kigali` : "Booking | Camp & Explore Kigali",
    description: tour ? `Choose a date and package for ${tour.title}.` : "Book an experience with Camp & Explore Kigali.",
  };
}

export default async function BookingPage({ params }: BookingPageProps) {
  const { slug } = await params;
  const tour = getTourDetailBySlug(slug);
  if (!tour) notFound();

  return (
    <div className="min-h-screen bg-neutral-50 px-4 py-6 pb-12 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-2xl">
        <Link
          href={`/tours/${tour.slug}`}
          className="mb-6 inline-flex items-center gap-2 rounded-lg py-2 text-sm font-semibold text-neutral-600 transition-colors hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to experience</span>
        </Link>

        <header className="mb-6">
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
            Book your experience
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            Choose a date, group size, and package to continue your reservation.
          </p>
        </header>

        <div className="mb-5 flex items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-4">
          <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl bg-neutral-100 sm:h-20 sm:w-20">
            <Image
              src={tour.featuredImage}
              alt=""
              fill
              sizes="80px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-semibold uppercase tracking-wide text-brand-dark">
              Selected experience
            </span>
            <h2 className="mt-1 text-sm font-bold leading-snug text-neutral-900 sm:text-base">
              {tour.title}
            </h2>
            <p className="mt-1 flex items-center gap-1 text-xs text-neutral-500">
              <MapPin className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
              <span>{tour.location}</span>
            </p>
          </div>
        </div>

        <BookingWidget
          packageOption={tour.packageOptions[0]}
          tourTitle={tour.title}
          returnHref={`/tours/${tour.slug}`}
        />
      </div>
    </div>
  );
}
