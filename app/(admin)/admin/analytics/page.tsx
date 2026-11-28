"use client";

import React, { useState, useEffect } from "react";
import {
  BarChart3,
  TrendingUp,
  Coins,
  Users,
  Percent,
} from "lucide-react";
import { bookingService } from "@/lib/services/bookingService";
import { settingsService } from "@/lib/services/settingsService";
import { AdminBooking } from "@/types/admin";
import { MetricCard } from "@/components/admin/ui/MetricCard";

export default function AnalyticsPage() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [settings, setSettings] = useState(settingsService.getSettings());

  useEffect(() => {
    setBookings(bookingService.getAllBookings());
    setSettings(settingsService.getSettings());

    const handleUpdate = () => {
      setBookings(bookingService.getAllBookings());
      setSettings(settingsService.getSettings());
    };
    window.addEventListener("admin_bookings_updated", handleUpdate);
    window.addEventListener("admin_settings_updated", handleUpdate);
    return () => {
      window.removeEventListener("admin_bookings_updated", handleUpdate);
      window.removeEventListener("admin_settings_updated", handleUpdate);
    };
  }, []);

  const activeBookings = bookings.filter((b) => b.status !== "cancelled");
  const totalRevenue = activeBookings.reduce((sum, b) => sum + b.totalPrice, 0);
  const totalTravelers = activeBookings.reduce((sum, b) => sum + b.totalTravelers, 0);
  const avgRevPerGuest = totalTravelers > 0 ? totalRevenue / totalTravelers : 0;

  // Revenue by tour
  const tourRevenueMap = new Map<string, { count: number; revenue: number; travelers: number }>();
  activeBookings.forEach((b) => {
    if (!tourRevenueMap.has(b.tourTitle)) {
      tourRevenueMap.set(b.tourTitle, { count: 1, revenue: b.totalPrice, travelers: b.totalTravelers });
    } else {
      const cur = tourRevenueMap.get(b.tourTitle)!;
      cur.count += 1;
      cur.revenue += b.totalPrice;
      cur.travelers += b.totalTravelers;
    }
  });

  const tourRankings = Array.from(tourRevenueMap.entries())
    .map(([title, stats]) => ({ title, ...stats }))
    .sort((a, b) => b.revenue - a.revenue);

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Top Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900 tracking-tight flex items-center space-x-2">
          <BarChart3 className="w-6 h-6 text-brand-primary" />
          <span>Analytics & Performance</span>
        </h2>
        <p className="text-xs text-neutral-500 mt-1">
          Operational statistics, revenue yields, and experience performance.
        </p>
      </div>

      {/* Financial KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <MetricCard
          title="Gross Booked Revenue"
          value={settingsService.formatMoney(totalRevenue, settings)}
          subtitle="Active bookings"
          icon={<Coins className="w-5 h-5" />}
          trend={{ value: "+28.4%", isPositive: true }}
        />

        <MetricCard
          title="Average Yield / Traveler"
          value={settingsService.formatMoney(avgRevPerGuest, settings)}
          subtitle="Per guest hosted"
          icon={<TrendingUp className="w-5 h-5" />}
          trend={{ value: "+8.2%", isPositive: true }}
        />

        <MetricCard
          title="Total Travelers Hosted"
          value={totalTravelers}
          subtitle="Adults & children"
          icon={<Users className="w-5 h-5" />}
          trend={{ value: "+14.6%", isPositive: true }}
        />

        <MetricCard
          title="Family Discount Benefit"
          value={`${settings.childDiscountPercent}%`}
          subtitle="Active child discount"
          icon={<Percent className="w-5 h-5" />}
        />
      </div>

      {/* Top Grossing Experiences Table */}
      <div className="bg-white border border-neutral-200/90 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <h3 className="font-bold text-sm sm:text-base text-neutral-900 pb-2 border-b border-neutral-100">
          Experience Performance Leaderboard
        </h3>

        {/* Mobile Leaderboard Cards (< md) */}
        <div className="block md:hidden divide-y divide-neutral-100 space-y-3">
          {tourRankings.map((tour, idx) => (
            <div key={tour.title} className="pt-3 first:pt-0 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start space-x-2">
                  <span className="font-mono text-xs font-bold text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded flex-shrink-0">
                    #{idx + 1}
                  </span>
                  <p className="font-extrabold text-xs text-neutral-900 leading-snug">{tour.title}</p>
                </div>
                <span className="font-extrabold text-xs text-brand-dark tabular-nums flex-shrink-0">
                  {settingsService.formatMoney(tour.revenue, settings)}
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] text-neutral-500 pl-8">
                <span>{tour.count} bookings • {tour.travelers} guests</span>
                <span className="font-mono">Avg: {settingsService.formatMoney(tour.revenue / tour.count, settings)}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200 text-neutral-500 uppercase tracking-wider font-semibold">
                <th className="pb-3 pr-4">Rank</th>
                <th className="pb-3 pr-4">Experience Title</th>
                <th className="pb-3 pr-4">Bookings</th>
                <th className="pb-3 pr-4">Travelers Hosted</th>
                <th className="pb-3 pr-4">Total Revenue</th>
                <th className="pb-3 text-right">Average Booking</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-medium text-neutral-800">
              {tourRankings.map((tour, idx) => (
                <tr key={tour.title} className="hover:bg-neutral-50/80 transition-colors">
                  <td className="py-3.5 pr-4 font-bold text-neutral-400">
                    #{idx + 1}
                  </td>
                  <td className="py-3.5 pr-4 font-extrabold text-neutral-900">
                    {tour.title}
                  </td>
                  <td className="py-3.5 pr-4 whitespace-nowrap">
                    {tour.count} bookings
                  </td>
                  <td className="py-3.5 pr-4 whitespace-nowrap">
                    {tour.travelers} guests
                  </td>
                  <td className="py-3.5 pr-4 whitespace-nowrap font-extrabold text-brand-dark tabular-nums">
                    {settingsService.formatMoney(tour.revenue, settings)}
                  </td>
                  <td className="py-3.5 text-right whitespace-nowrap font-mono text-neutral-600 tabular-nums">
                    {settingsService.formatMoney(tour.revenue / tour.count, settings)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
