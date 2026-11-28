"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Calendar,
  Users,
  Coins,
  AlertTriangle,
  Compass,
  ArrowRight,
  Clock,
  CheckCircle2,
  Phone,
  MessageCircle,
  Eye,
} from "lucide-react";
import { bookingService } from "@/lib/services/bookingService";
import { operationsService } from "@/lib/services/operationsService";
import { settingsService } from "@/lib/services/settingsService";
import { AdminBooking } from "@/types/admin";
import { MetricCard } from "@/components/admin/ui/MetricCard";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { SpecialReqBadge } from "@/components/admin/ui/SpecialReqBadge";
import { BookingDetailDrawer } from "@/components/admin/bookings/BookingDetailDrawer";

export default function AdminDashboardPage() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [settings, setSettings] = useState(settingsService.getSettings());
  const [selectedBooking, setSelectedBooking] = useState<AdminBooking | null>(null);

  const loadData = () => {
    const list = bookingService.getAllBookings();
    setBookings(list);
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

  // Critical alerts count
  const urgentAlerts = bookings.filter(
    (b) =>
      b.status !== "cancelled" &&
      !b.specialReqAcknowledged &&
      (b.specialRequirements.dietaryRestrictions.some((d) => d !== "No Dietary Restrictions") ||
        Boolean(b.specialRequirements.otherDietaryOrAllergies) ||
        b.specialRequirements.accessibilityNeeds.some((a) => a !== "No Special Needs") ||
        Boolean(b.specialRequirements.otherSpecialNeeds))
  );

  // Today departures
  const todayStr = "2026-11-21";
  const todayDepartures = operationsService.getDailyDepartureSlots(todayStr);

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <MetricCard
          title="Active Bookings"
          value={activeBookings.length}
          subtitle={`${provisionalHolds.length} awaiting confirmation`}
          icon={<Calendar className="w-5 h-5" />}
          trend={{ value: "+18%", isPositive: true }}
          onClick={() => {}}
        />

        <MetricCard
          title="Total Revenue"
          value={settingsService.formatMoney(totalRevenue, settings)}
          subtitle={`Currency: ${settings.currency}`}
          icon={<Coins className="w-5 h-5" />}
          trend={{ value: "+24%", isPositive: true }}
        />

        <MetricCard
          title="Travelers Hosted"
          value={totalTravelers}
          subtitle="Adults & children"
          icon={<Users className="w-5 h-5" />}
          trend={{ value: "+12%", isPositive: true }}
        />

        <MetricCard
          title="Safety & Dietary Alerts"
          value={urgentAlerts.length}
          subtitle={urgentAlerts.length > 0 ? "Requires review" : "Cleared"}
          icon={<AlertTriangle className="w-5 h-5" />}
          highlightAlert={urgentAlerts.length > 0}
        />
      </div>

      {/* Today's Departures Schedule */}
      <div className="bg-white border border-neutral-200/90 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
          <div>
            <h3 className="font-bold text-sm sm:text-base text-neutral-900 tracking-tight flex items-center space-x-2">
              <Compass className="w-4 h-4 text-brand-primary" />
              <span>Today's Departures</span>
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">
              Manifest for today ({todayStr})
            </p>
          </div>
          <Link
            href="/admin/departures"
            className="text-xs font-bold text-brand-primary hover:text-brand-hover flex items-center space-x-1"
          >
            <span>Full Manifest</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {todayDepartures.length === 0 ? (
          <div className="py-8 text-center text-neutral-400 text-xs">
            No tours scheduled for departure today.
          </div>
        ) : (
          <div className="space-y-3">
            {todayDepartures.map((slot) => (
              <div
                key={slot.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-neutral-50 rounded-xl border border-neutral-200/70 hover:border-neutral-300 transition-all gap-3"
              >
                <div className="flex items-start space-x-3">
                  <div className="px-2.5 py-1.5 rounded-lg bg-brand-light text-brand-dark font-mono text-xs font-bold flex-shrink-0">
                    {slot.time}
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-neutral-900 leading-tight">
                      {slot.tourTitle}
                    </h4>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      {slot.packageTitle} • {slot.totalTravelers} Travelers ({slot.bookings.length} Bookings)
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 self-end sm:self-auto">
                  {slot.assignedGuideName ? (
                    <span className="text-xs font-semibold text-neutral-700 bg-white px-2.5 py-1 rounded-md border border-neutral-200">
                      Guide: {slot.assignedGuideName.split(" ")[0]}
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                      Unassigned
                    </span>
                  )}

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      slot.status === "in_progress"
                        ? "bg-blue-100 text-blue-800"
                        : slot.status === "completed"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-neutral-200 text-neutral-700"
                    }`}
                  >
                    {slot.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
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
        <div className="block md:hidden space-y-3">
          {bookings.slice(0, 5).map((b) => {
            const hasFlags =
              b.specialRequirements.dietaryRestrictions.some((d) => d !== "No Dietary Restrictions") ||
              Boolean(b.specialRequirements.otherDietaryOrAllergies) ||
              b.specialRequirements.accessibilityNeeds.some((a) => a !== "No Special Needs");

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

                {hasFlags && (
                  <div className="pt-1">
                    <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                      b.specialReqAcknowledged
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-red-100 text-red-800 border border-red-200"
                    }`}>
                      <AlertTriangle className="w-3 h-3" />
                      <span>{b.specialReqAcknowledged ? "Cleared" : "Flagged"}</span>
                    </span>
                  </div>
                )}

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
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200 text-neutral-500 uppercase tracking-wider font-semibold">
                <th className="pb-3 pr-4">Departure</th>
                <th className="pb-3 pr-4">Lead Traveler</th>
                <th className="pb-3 pr-4">Experience & Package</th>
                <th className="pb-3 pr-4">Travelers</th>
                <th className="pb-3 pr-4">Amount</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 pr-4">Special Req</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-medium text-neutral-800">
              {bookings.slice(0, 5).map((b) => {
                const hasFlags =
                  b.specialRequirements.dietaryRestrictions.some((d) => d !== "No Dietary Restrictions") ||
                  Boolean(b.specialRequirements.otherDietaryOrAllergies) ||
                  b.specialRequirements.accessibilityNeeds.some((a) => a !== "No Special Needs");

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
                    <td className="py-3.5 pr-4 whitespace-nowrap">
                      {hasFlags ? (
                        <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] font-bold ${
                          b.specialReqAcknowledged
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-red-100 text-red-800 border border-red-200"
                        }`}>
                          <AlertTriangle className="w-3 h-3" />
                          <span>{b.specialReqAcknowledged ? "Cleared" : "Flagged"}</span>
                        </span>
                      ) : (
                        <span className="text-neutral-400 text-[11px]">None</span>
                      )}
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
