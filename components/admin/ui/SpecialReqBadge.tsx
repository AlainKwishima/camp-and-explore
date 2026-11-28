"use client";

import React from "react";
import { AlertCircle, Utensils, Accessibility, Luggage } from "lucide-react";

interface SpecialReqBadgeProps {
  label: string;
  category: "dietary" | "accessibility" | "preparation" | "custom";
  isCritical?: boolean;
}

export function SpecialReqBadge({ label, category, isCritical = false }: SpecialReqBadgeProps) {
  if (label === "No Dietary Restrictions" || label === "No Special Needs" || label === "All Standard Gear (Nothing Special)") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-neutral-100 text-neutral-500 whitespace-nowrap flex-shrink-0">
        None
      </span>
    );
  }

  const isNutOrSevere = label.toLowerCase().includes("peanut") || label.toLowerCase().includes("allergy") || isCritical;

  if (category === "dietary") {
    return (
      <span
        className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap flex-shrink-0 ${
          isNutOrSevere
            ? "bg-red-50 text-red-700 border border-red-300 font-bold"
            : "bg-amber-50 text-amber-800 border border-amber-200"
        }`}
      >
        <Utensils className={`w-3.5 h-3.5 flex-shrink-0 ${isNutOrSevere ? "text-red-600" : "text-amber-600"}`} />
        <span>{label}</span>
      </span>
    );
  }

  if (category === "accessibility") {
    return (
      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap flex-shrink-0">
        <Accessibility className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
        <span>{label}</span>
      </span>
    );
  }

  if (category === "preparation") {
    return (
      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200 whitespace-nowrap flex-shrink-0">
        <Luggage className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs font-medium bg-neutral-100 text-neutral-800 border border-neutral-200 whitespace-nowrap flex-shrink-0">
      <AlertCircle className="w-3.5 h-3.5 text-neutral-500 flex-shrink-0" />
      <span>{label}</span>
    </span>
  );
}
