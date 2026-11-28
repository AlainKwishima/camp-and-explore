"use client";

import React from "react";
import Link from "next/link";
import { Tour } from "@/types/tour";
import { Card, CardContent } from "@/components/ui/card";

interface TourCardProps {
  tour: Tour;
}

export function TourCard({ tour }: TourCardProps) {
  return (
    <Link href={`/tours/${tour.slug}`} className="block group">
      <Card className="relative h-[380px] sm:h-[400px] w-full gap-0 overflow-hidden rounded-2xl border border-neutral-200/80 dark:border-neutral-800 p-0 shadow-sm transition-all duration-300 ease-out hover:shadow-xl">
        <img
          src={tour.featuredImage}
          alt={tour.title}
          className="absolute inset-0 h-full w-full object-cover grayscale transition-all duration-300 ease-out group-hover:scale-[1.06] group-hover:grayscale-0"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
        <CardContent className="absolute inset-x-0 bottom-0 p-5">
          <p className="text-lg font-medium text-white">{tour.title}</p>
          <p className="text-sm text-white/60 line-clamp-2 mt-1">{tour.description}</p>
        </CardContent>
      </Card>
    </Link>
  );
}

export default TourCard;
