import React from "react";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";

export interface PlaceCardProps {
  title?: string;
  description?: string;
  image?: string;
  href?: string;
}

const PlaceCard = ({
  title = "Whispering Grasslands",
  description = "Open plains and quiet trails, best explored at golden hour.",
  image = "https://images.shadcnspace.com/assets/feature/feature-18-img.webp",
  href = "#",
}: PlaceCardProps) => {
  return (
    <div className="p-2 sm:p-4">
      <a href={href} className="block">
        <Card className="group relative h-[380px] sm:h-[400px] w-full gap-0 overflow-hidden rounded-2xl border border-neutral-200/80 dark:border-neutral-800 p-0 shadow-sm transition-all duration-300 hover:shadow-xl">
          <Image
            src={image}
            alt={title}
            fill
            sizes="(max-width: 639px) 100vw, 50vw"
            unoptimized
            className="absolute inset-0 h-full w-full object-cover grayscale transition-all duration-300 ease-out group-hover:scale-[1.06] group-hover:grayscale-0"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
          <CardContent className="absolute inset-x-0 bottom-0 p-5">
            <p className="text-lg font-medium text-white">{title}</p>
            <p className="text-sm text-white/70 max-w-sm line-clamp-2 mt-1">{description}</p>
          </CardContent>
        </Card>
      </a>
    </div>
  );
};

export default PlaceCard;
export { PlaceCard };
