"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Edit3, ExternalLink, Plus, Search } from "lucide-react";
import { operatingData } from "@/lib/services/operatingData";
import { Tour } from "@/types/tour";

export default function ToursAdminPage() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const refresh = () => {
      void operatingData.listExperiences().then(setTours).catch((error) => {
        console.error("Could not load activities from Supabase:", error);
        setTours([]);
      });
    };
    refresh();
    window.addEventListener("admin_tours_updated", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("admin_tours_updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const filteredTours = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return [...tours]
      .filter((tour) => {
        if (!normalizedQuery) return true;
        return [tour.title, tour.description, tour.location, ...tour.categories]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);
      })
      .sort((a, b) => {
        if (a.slug === "mount-jali-hiking") return -1;
        if (b.slug === "mount-jali-hiking") return 1;
        return b.reviewCount - a.reviewCount;
      });
  }, [query, tours]);

  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-6 pb-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-neutral-500">
            Website content
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
            Experience Catalog
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-600">
            Browse the experiences shown on the public website and manage their details.
          </p>
        </div>
        <Link
          href="/admin/tours/new"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add experience
        </Link>
      </header>

      <div className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <label className="relative block w-full sm:max-w-sm">
          <span className="sr-only">Search activities</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search activities"
            className="min-h-11 w-full rounded-lg border border-neutral-300 bg-white py-2 pl-9 pr-3 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15"
          />
        </label>
        <p className="text-sm text-neutral-500" aria-live="polite">
          Showing <span className="font-semibold text-neutral-800">{filteredTours.length}</span> of {tours.length} activities
        </p>
      </div>

      <p className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-xs leading-5 text-neutral-600">
        Catalog changes are saved to the shared operating database.
      </p>

      {filteredTours.length > 0 ? (
        <section aria-label="Activities" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-6">
          {filteredTours.map((tour) => (
            <article
              key={tour.id}
              className="group overflow-hidden rounded-xl border border-neutral-200 bg-white transition-shadow hover:shadow-md"
            >
              <Link
                href={`/tours/${tour.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="relative block aspect-[4/3] overflow-hidden bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-primary"
                aria-label={`View ${tour.title} on the public website`}
              >
                <Image
                  src={tour.featuredImage || "/images/tours/mount-jali-hiking.jpg"}
                  alt={tour.title}
                  fill
                  unoptimized
                  sizes="(max-width: 639px) 100vw, (max-width: 1279px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                  <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
                    {tour.title}
                  </h2>
                  <p className="mt-1 line-clamp-2 max-w-xl text-sm leading-5 text-white/85">
                    {tour.description}
                  </p>
                </div>
              </Link>

              <div className="flex gap-2 p-3 sm:p-4">
                  <Link
                    href={`/tours/${tour.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg border border-neutral-300 px-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    View live
                  </Link>
                  <Link
                    href={`/admin/tours/${tour.id}/edit`}
                    className="inline-flex min-h-10 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg bg-neutral-900 px-2 text-sm font-medium text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-700 focus-visible:ring-offset-2"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white px-5 py-14 text-center">
          <h2 className="text-base font-semibold text-neutral-900">No activities found</h2>
          <p className="mt-1 text-sm text-neutral-500">Try another search or add a new experience.</p>
        </div>
      )}
    </main>
  );
}
