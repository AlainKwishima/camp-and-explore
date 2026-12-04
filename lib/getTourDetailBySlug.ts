import { mountJaliTourData } from "@/data/mountJaliTour";
import { toursList } from "@/data/tours";
import { campingItinerary } from "@/data/campingItinerary";
import { TourDetail } from "@/types/tour";
import { createClient } from "@/lib/supabase/server";

function getStaticTourDetailBySlug(slug: string): TourDetail | undefined {
  if (slug === "mount-jali-hiking") {
    return mountJaliTourData;
  }

  const basic = toursList.find((tour) => tour.slug === slug);
  if (!basic) return undefined;

  return {
    ...mountJaliTourData,
    id: basic.id,
    slug: basic.slug,
    title: basic.title,
    description: basic.description,
    overview: basic.description,
    rating: basic.rating,
    reviewCount: basic.reviewCount,
    duration: basic.duration,
    price: basic.price,
    featuredImage: basic.featuredImage,
    images: basic.images,
    categories: basic.categories,
    highlights: basic.highlights,
    itinerary:
      basic.slug === "hiking"
        ? mountJaliTourData.itinerary
        : basic.slug === "camping"
          ? campingItinerary
          : [],
    packageOptions: [
      {
        id: `${basic.id}-opt-1`,
        title: "Standard Guided Experience",
        duration: basic.duration,
        startTime: "09:00 AM",
        price: basic.price,
        description: `Full guided ${basic.title} with experienced Camp & Explore Kigali local hosts and materials included.`,
        features: [
          "All equipment & workshop materials included",
          "Expert local guide & cultural storytelling",
          "Snacks and refreshments at Camp & Explore Kigali",
          "Free cancellation up to 24h before",
        ],
      },
      {
        id: `${basic.id}-opt-2`,
        title: "Extended VIP / Afternoon Session",
        duration: basic.duration,
        startTime: "02:00 PM",
        price: Number((basic.price * 1.35).toFixed(2)),
        description: `Extended private session with dedicated host, complimentary take-home gift, and full afternoon tasting platter.`,
        features: [
          "Private dedicated instructor / host",
          "Complimentary artisanal souvenir / tasting pack",
          "Full tasting platter & beverages",
          "Flexible pace and custom photo stops",
        ],
      },
    ],
  };
}

export async function getTourDetailBySlug(slug: string): Promise<TourDetail | undefined> {
  const fallback = getStaticTourDetailBySlug(slug);
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("experiences")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();
    if (error || !data) return fallback;

    const detail = data.detail && typeof data.detail === "object" ? data.detail as Partial<TourDetail> : {};
    const packageOptions = Array.isArray(detail.packageOptions) && detail.packageOptions.length
      ? detail.packageOptions.map((option, index) => index === 0 ? { ...option, price: Number(data.price_rwf) } : option)
      : fallback?.packageOptions.map((option, index) => index === 0 ? { ...option, price: Number(data.price_rwf) } : option) ?? [];

    return {
      ...(fallback ?? {} as TourDetail),
      ...detail,
      id: data.id,
      slug: data.slug,
      title: data.title,
      location: data.location,
      rating: Number(data.rating),
      reviewCount: data.review_count,
      duration: data.duration,
      price: Number(data.price_rwf),
      originalPrice: data.original_price_rwf === null ? undefined : Number(data.original_price_rwf),
      currency: "RWF",
      featuredImage: data.featured_image,
      images: data.images ?? [],
      badges: data.badges ?? [],
      categories: data.categories ?? [],
      freeCancellation: data.free_cancellation,
      pickupAvailable: data.pickup_available,
      description: data.description,
      overview: detail.overview ?? data.description,
      highlights: data.highlights ?? [],
      packageOptions,
      itinerary: Array.isArray(detail.itinerary) ? detail.itinerary : fallback?.itinerary ?? [],
      inclusions: detail.inclusions ?? fallback?.inclusions ?? [],
      exclusions: detail.exclusions ?? fallback?.exclusions ?? [],
      departureDetails: detail.departureDetails ?? fallback?.departureDetails ?? {
        locationName: "Camp & Explore Kigali",
        locationAddress: data.location,
        arrivalNotes: "Please make your own way to our location. Contact us if you need directions.",
        returnDetails: "The experience ends at Camp & Explore Kigali.",
      },
      reviewsList: detail.reviewsList ?? fallback?.reviewsList ?? [],
      faqs: detail.faqs ?? fallback?.faqs ?? [],
      additionalInfo: detail.additionalInfo ?? fallback?.additionalInfo ?? [],
      cancellationPolicy: detail.cancellationPolicy ?? fallback?.cancellationPolicy ?? "Contact us for cancellation details.",
      whyChooseThis: detail.whyChooseThis ?? fallback?.whyChooseThis ?? [],
    } as TourDetail;
  } catch (error) {
    console.error("Could not read public experience from Supabase:", error);
    return fallback;
  }
}
