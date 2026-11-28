"use client";

import React from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: {
    value: string;
    isPositive?: boolean;
    label?: string;
  };
  highlightAlert?: boolean;
  onClick?: () => void;
}

export function MetricCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  highlightAlert = false,
  onClick,
}: MetricCardProps) {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl border p-3.5 sm:p-5 transition-all shadow-sm ${
        highlightAlert
          ? "border-red-200 bg-red-50/40"
          : "border-neutral-200/80 hover:border-neutral-300"
      } ${onClick ? "cursor-pointer hover:shadow-md" : ""}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] sm:text-xs font-bold text-neutral-500 uppercase tracking-wider truncate">
          {title}
        </span>
        <div
          className={`p-1.5 sm:p-2 rounded-xl flex-shrink-0 ${
            highlightAlert
              ? "bg-red-100 text-red-700"
              : "bg-brand-light text-brand-dark"
          }`}
        >
          {icon}
        </div>
      </div>

      <div className="mt-2 sm:mt-3 flex items-baseline justify-between gap-1.5">
        <span className="text-xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight tabular-nums truncate">
          {value}
        </span>
        {trend && (
          <div
            className={`inline-flex items-center text-[10px] sm:text-xs font-bold px-1.5 sm:px-2 py-0.5 rounded-md flex-shrink-0 ${
              trend.isPositive
                ? "bg-emerald-50 text-emerald-700"
                : "bg-rose-50 text-rose-700"
            }`}
          >
            {trend.isPositive ? (
              <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-0.5" />
            ) : (
              <ArrowDownRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-0.5" />
            )}
            <span>{trend.value}</span>
          </div>
        )}
      </div>

      {subtitle && (
        <p className="mt-1 text-[11px] sm:text-xs text-neutral-500 line-clamp-1">{subtitle}</p>
      )}
    </div>
  );
}
