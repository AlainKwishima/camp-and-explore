"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Calendar,
  Users,
  Coins,
  ArrowRight,
  MessageCircle,
  Eye,
} from "lucide-react";
import { operatingData } from "@/lib/services/operatingData";
import { settingsService } from "@/lib/services/settingsService";
import { AdminBooking } from "@/types/admin";
import { MetricCard } from "@/components/admin/ui/MetricCard";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { BookingDetailDrawer } from "@/components/admin/bookings/BookingDetailDrawer";
import { bookingHasRequests } from "@/lib/admin/bookingRequests";

export default function AdminDashboardPage() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [settings, setSettings] = useState(settingsService.getSettings());
  const [selectedBooking, setSelectedBooking] = useState<AdminBooking | null>(null);

  const loadData = async () => {
    try {
      setBookings(await operatingData.listBookings());
    } catch (error) {
      console.error("Could not load bookings from Supabase:", error);
      setBookings([]);
    }
    setSettings(settingsService.getSettings());
  };

  useEffect(() => {
    loadData();
    window.addEventListener("admin_bookings_updated", loadData);
    window.addEventListener("admin_settings_updated", loadData);
    return () => {
      window.removeEventListener("admin_bookings_updated", loadData);
      window.removeEventListener("admin_settings_updated", loadData);
    };
  }, []);

  // Compute metrics
  const activeBookings = bookings.filter((b) => b.status !== "cancelled");
  const totalRevenue = activeBookings.reduce((sum, b) => sum + b.totalPrice, 0);
  const totalTravelers = activeBookings.reduce((sum, b) => sum + b.totalTravelers, 0);
  const provisionalHolds = bookings.filter((b) => b.status === "provisionally_held");

  // Requests still awaiting staff review.
  const urgentAlerts = bookings.filter(
    (b) =>
      b.status !== "cancelled" &&
      !b.specialReqAcknowledged &&
      bookingHasRequests(b)
  );

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* KPI Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <MetricCard
          title="Active Bookings"
          value={activeBookings.length}
          subtitle={`${provisionalHolds.length} awaiting confirmation`}
          icon={<Calendar className="w-5 h-5" />}
        />

        <MetricCard
          title="Booked Value"
          value={settingsService.formatMoney(totalRevenue, settings)}
          subtitle="Non-cancelled bookings"
          icon={<Coins className="w-5 h-5" />}
        />

        <MetricCard
          title="Travelers Hosted"
          value={totalTravelers}
          subtitle="Adults & children"
          icon={<Users className="w-5 h-5" />}
        />

        <MetricCard
          title="Requests to Review"
          value={urgentAlerts.length}
          subtitle={urgentAlerts.length > 0 ? "Requires review" : "No pending requests"}
          icon={<MessageCircle className="w-5 h-5" />}
        />
      </div>

      {/* Recent Bookings Stream Table */}
      <div className="bg-white border border-neutral-200/90 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
          <div>
            <h3 className="font-bold text-sm sm:text-base text-neutral-900 tracking-tight">
              Recent Bookings
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">
              Latest reservations
            </p>
          </div>
          <Link
            href="/admin/bookings"
            className="text-xs font-bold text-brand-primary hover:text-brand-hover flex items-center space-x-1 whitespace-nowrap flex-shrink-0"
          >
            <span>View All ({bookings.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Mobile Feed View (< md) */}
        <div className="block 2xl:hidden space-y-3">
          {bookings.slice(0, 5).map((b) => {
            const cleanPhone = b.leadTraveler.phone.replace(/[^0-9]/g, "");

            return (
              <div
                key={b.id}
                onClick={() => setSelectedBooking(b)}
                className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-200/80 space-y-2 hover:border-neutral-300 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-end">
                  <StatusBadge status={b.status} type="booking" />
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-neutral-900 truncate">{b.leadTraveler.fullName}</p>
                    <p className="text-[11px] text-neutral-500 font-mono">{b.leadTraveler.phone}</p>
                  </div>
                  <span className="font-extrabold text-xs text-neutral-900 tabular-nums flex-shrink-0">
                    {settingsService.formatMoney(b.totalPrice, settings)}
                  </span>
                </div>

                <div className="text-[11px] text-neutral-600 truncate">
                  <span className="font-semibold text-neutral-800">{b.tourTitle}</span>
                  <span className="text-neutral-400"> • {b.departureDate} at {b.departureTime}</span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-neutral-200/60 flex-wrap gap-2" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => setSelectedBooking(b)}
                    className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-100 whitespace-nowrap flex-shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5 text-neutral-500" />
                    <span>View</span>
                  </button>

                  <a
                    href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Muraho ${b.leadTraveler.fullName}! This is Camp & Explore Kigali regarding booking ${b.id}.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#25D366] text-white hover:bg-[#20ba59] whitespace-nowrap flex-shrink-0"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table View (>= md) */}
        <div className="hidden 2xl:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200 text-neutral-500 uppercase tracking-wider font-semibold">
                <th className="pb-3 pr-4">Departure</th>
                <th className="pb-3 pr-4">Lead Traveler</th>
                <th className="pb-3 pr-4">Experience & Package</th>
                <th className="pb-3 pr-4">Travelers</th>
                <th className="pb-3 pr-4">Amount</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-medium text-neutral-800">
              {bookings.slice(0, 5).map((b) => {
                const cleanPhone = b.leadTraveler.phone.replace(/[^0-9]/g, "");

                return (
                  <tr key={b.id} className="hover:bg-neutral-50/80 transition-colors">
                    <td className="py-3.5 pr-4 whitespace-nowrap">
                      <div className="font-bold text-neutral-900">{b.departureDate}</div>
                      <div className="text-[11px] text-neutral-400">{b.departureTime}</div>
                    </td>
                    <td className="py-3.5 pr-4 whitespace-nowrap">
                      <div className="font-bold text-neutral-900">{b.leadTraveler.fullName}</div>
                      <div className="text-[11px] text-neutral-400">{b.leadTraveler.phone}</div>
                    </td>
                    <td className="py-3.5 pr-4 max-w-[220px] truncate">
                      <div className="font-bold text-neutral-900 truncate">{b.tourTitle}</div>
                      <div className="text-[11px] text-neutral-500 truncate">{b.packageTitle}</div>
                    </td>
                    <td className="py-3.5 pr-4 whitespace-nowrap">
                      <span className="font-bold text-neutral-900">{b.totalTravelers}</span>
                      <span className="text-[11px] text-neutral-400 ml-1">
                        ({b.adults}A {b.children > 0 ? `+ ${b.children}C` : ""})
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 whitespace-nowrap font-extrabold text-neutral-900 tabular-nums">
                      {settingsService.formatMoney(b.totalPrice, settings)}
                    </td>
                    <td className="py-3.5 pr-4 whitespace-nowrap">
                      <StatusBadge status={b.status} type="booking" />
                    </td>
                    <td className="py-3.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedBooking(b)}
                          className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200 transition-colors"
                          title="Open Booking Dossier"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <a
                          href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Muraho ${b.leadTraveler.fullName}! This is Camp & Explore Kigali regarding booking ${b.id}.`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                          title="Message on WhatsApp"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Detail Drawer */}
      <BookingDetailDrawer
        booking={selectedBooking}
        isOpen={Boolean(selectedBooking)}
        onClose={() => setSelectedBooking(null)}
        onBookingUpdated={() => loadData()}
      />
    </div>
  );
}
