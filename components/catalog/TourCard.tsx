"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Tour } from "@/types/tour";
import { Card, CardContent } from "@/components/ui/card";

interface TourCardProps {
  tour: Tour;
}

export function TourCard({ tour }: TourCardProps) {
  return (
    <Link href={`/tours/${tour.slug}`} className="block group">
      <Card className="relative h-[300px] sm:h-[320px] w-full gap-0 overflow-hidden rounded-2xl border border-neutral-200/80 dark:border-neutral-800 p-0 shadow-sm transition-all duration-300 ease-out hover:shadow-xl">
        <Image
          src={tour.featuredImage}
          alt={tour.title}
          fill
          sizes="(max-width: 639px) 100vw, (max-width: 1279px) 50vw, 33vw"
          unoptimized
          className="absolute inset-0 h-full w-full object-cover transition-all duration-300 ease-out group-hover:scale-[1.06]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Arrow button — bottom right */}
        <div className="absolute bottom-4 right-4 z-10 w-10 h-10 rounded-full bg-brand-primary flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110 group-hover:bg-brand-hover">
          <ArrowUpRight className="w-5 h-5 text-white" strokeWidth={2.5} />
        </div>

        <CardContent className="absolute inset-x-0 bottom-0 p-5 pr-16">
          <p className="text-lg font-semibold text-white">{tour.title}</p>
          <p className="text-sm text-white/60 line-clamp-2 mt-1">{tour.description}</p>
        </CardContent>
      </Card>
    </Link>
  );
}

export default TourCard;
