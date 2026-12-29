import React from "react";
import { Navigation, Info } from "lucide-react";

interface DepartureDetailsData {
  locationName: string;
  locationAddress: string;
  arrivalNotes: string;
  returnDetails: string;
}

interface LocationDetailsProps {
  departureDetails?: DepartureDetailsData;
}

export function LocationDetails({ departureDetails }: LocationDetailsProps) {
  const details = departureDetails ?? {
    locationName: "Camp & Explore Kigali Base Pavilion",
    locationAddress: "Mount Jali Road, Jali Sector, Gasabo District, Kigali, Rwanda",
    arrivalNotes: "Please make your own way to our location. Contact us if you need directions.",
    returnDetails: "The experience ends at Camp & Explore Kigali Base.",
  };

  const embeddedMapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(`${details.locationName}, ${details.locationAddress}`)}&output=embed`;

  return (
    <section id="location" className="scroll-mt-32 py-8 border-b border-neutral-200">
      <h2 className="text-base sm:text-lg font-extrabold text-neutral-900 mb-6 font-sans">Location</h2>

      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm">
        <div className="relative h-52 sm:h-64 border-b border-neutral-200 bg-neutral-100">
          <iframe
            title={`Map showing ${details.locationName}`}
            src={embeddedMapUrl}
            className="absolute inset-0 h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex items-start space-x-3">
            <Navigation className="w-4 h-4 text-brand-primary mt-0.5 flex-shrink-0" />
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-neutral-900">Getting here</h4>
              <p className="text-xs text-neutral-600 mt-1 leading-relaxed">{details.locationAddress}</p>
              <p className="text-[11px] text-neutral-500 mt-0.5">{details.arrivalNotes}</p>
            </div>
          </div>

          <div className="flex items-start space-x-3 pt-3 border-t border-neutral-100">
            <Info className="w-4 h-4 text-neutral-400 mt-0.5 flex-shrink-0" />
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-neutral-900">End of the experience</h4>
              <p className="text-xs text-neutral-600 mt-0.5">{details.returnDetails}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
