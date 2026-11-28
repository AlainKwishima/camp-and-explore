import { mountJaliTourData } from "@/data/mountJaliTour";
import { toursList } from "@/data/tours";
import { TourDetail } from "@/types/tour";

export function getTourDetailBySlug(slug: string): TourDetail | undefined {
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
