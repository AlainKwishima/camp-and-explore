import { Tour, TourDetail } from "@/types/tour";
import { toursList } from "@/data/tours";
import { mountJaliTourData } from "@/data/mountJaliTour";
import { campingItinerary } from "@/data/campingItinerary";
import { convertLegacyAmountToRwf } from "@/lib/currency";

const STORAGE_KEY = "camp_explorer_tours";
const DETAIL_KEY_PREFIX = "camp_explorer_tour_detail_";

export const tourService = {
  getAllTours(): Tour[] {
    if (typeof window === "undefined") {
      return toursList;
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toursList));
        return toursList;
      }
      const parsed: Array<Omit<Tour, "currency"> & { currency?: string }> = JSON.parse(stored);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toursList));
        return toursList;
      }
      const migrated = parsed.map((tour) =>
        tour.currency === "RWF"
          ? tour
          : {
              ...tour,
              price: convertLegacyAmountToRwf(tour.price),
              originalPrice: tour.originalPrice
                ? convertLegacyAmountToRwf(tour.originalPrice)
                : undefined,
              currency: "RWF" as const,
            }
      );
      if (migrated.some((tour, index) => tour !== parsed[index])) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      }
      return migrated as Tour[];
    } catch {
      return toursList;
    }
  },

  getTourBySlug(slug: string): Tour | undefined {
    return this.getAllTours().find((t) => t.slug === slug);
  },

  getTourById(id: string): Tour | undefined {
    return this.getAllTours().find((t) => t.id === id);
  },

  getTourDetail(slug: string): TourDetail {
    if (slug === "mount-jali-hiking") {
      return mountJaliTourData;
    }

    if (typeof window !== "undefined") {
      try {
        const basicTour = this.getTourBySlug(slug);
        const stored = localStorage.getItem(`${DETAIL_KEY_PREFIX}${slug}`);
        if (stored) {
          const detail = JSON.parse(stored) as Omit<TourDetail, "currency"> & { currency?: string };
          const normalizedItinerary =
            slug === "hiking"
              ? detail.itinerary || mountJaliTourData.itinerary
              : slug === "camping"
                ? JSON.stringify(detail.itinerary) === JSON.stringify(mountJaliTourData.itinerary)
                  ? campingItinerary
                  : detail.itinerary || campingItinerary
                : [];
          const normalizedDetail = {
            ...detail,
            featuredImage: detail.featuredImage ?? basicTour?.featuredImage ?? "",
            images: detail.images ?? basicTour?.images ?? [],
            itinerary: normalizedItinerary,
          };
          if (detail.currency === "RWF") {
            if (normalizedItinerary !== detail.itinerary) {
              localStorage.setItem(`${DETAIL_KEY_PREFIX}${slug}`, JSON.stringify(normalizedDetail));
            }
            return normalizedDetail as TourDetail;
          }

          const migrated: TourDetail = {
            ...normalizedDetail,
            currency: "RWF",
            price: convertLegacyAmountToRwf(detail.price),
            originalPrice: detail.originalPrice
              ? convertLegacyAmountToRwf(detail.originalPrice)
              : undefined,
            packageOptions: detail.packageOptions.map((option) => ({
              ...option,
              price: convertLegacyAmountToRwf(option.price),
            })),
          };
          localStorage.setItem(`${DETAIL_KEY_PREFIX}${slug}`, JSON.stringify(migrated));
          return migrated;
        }
      } catch {}
    }

    const basic = this.getTourBySlug(slug) || toursList[0];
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
      ],
    };
  },

  updateTour(id: string, updates: Partial<Tour>): Tour | null {
    if (typeof window === "undefined") return null;

    try {
      const all = this.getAllTours();
      const index = all.findIndex((t) => t.id === id);
      if (index === -1) return null;

      const updated = { ...all[index], ...updates };
      all[index] = updated;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
      window.dispatchEvent(new CustomEvent("admin_tours_updated", { detail: { id, updated } }));
      return updated;
    } catch (err) {
      console.error("Error updating tour:", err);
      return null;
    }
  },

  saveTourDetail(slug: string, detail: TourDetail): boolean {
    if (typeof window === "undefined") return false;

    try {
      const updated = this.updateTour(detail.id, {
        title: detail.title,
        featuredImage: detail.featuredImage,
        images: detail.images,
        price: detail.price,
        originalPrice: detail.originalPrice,
        duration: detail.duration,
        description: detail.description,
        categories: detail.categories,
        badges: detail.badges,
        highlights: detail.highlights,
      });
      if (!updated) return false;
      localStorage.setItem(
        `${DETAIL_KEY_PREFIX}${slug}`,
        JSON.stringify({ ...detail, featuredImage: undefined, images: undefined })
      );
      return true;
    } catch {
      return false;
    }
  },

  createTour(tourData: Omit<Tour, "id">): Tour {
    const newId = `tour-${Date.now()}`;
    const newTour: Tour = {
      ...tourData,
      id: newId,
    };

    if (typeof window !== "undefined") {
      const all = this.getAllTours();
      all.unshift(newTour);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
      window.dispatchEvent(new CustomEvent("admin_tours_updated"));
    }

    return newTour;
  },
};
