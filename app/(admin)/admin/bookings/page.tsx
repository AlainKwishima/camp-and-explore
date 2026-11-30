"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  AlertTriangle,
  Download,
  RotateCcw,
  Eye,
  MessageCircle,
} from "lucide-react";
import { bookingService } from "@/lib/services/bookingService";
import { settingsService } from "@/lib/services/settingsService";
import { operationsService } from "@/lib/services/operationsService";
import { AdminBooking } from "@/types/admin";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { BookingDetailDrawer } from "@/components/admin/bookings/BookingDetailDrawer";

export default function BookingsManagementPage() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [settings, setSettings] = useState(settingsService.getSettings());
  const [selectedBooking, setSelectedBooking] = useState<AdminBooking | null>(null);

  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [specialReqOnly, setSpecialReqOnly] = useState<boolean>(false);
  const [selectedTour, setSelectedTour] = useState<string>("all");

  const guides = operationsService.getAllGuides();

  const loadData = () => {
    setBookings(bookingService.getAllBookings());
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

  // Filtered bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesId = b.id.toLowerCase().includes(q);
        const matchesName = b.leadTraveler.fullName.toLowerCase().includes(q);
        const matchesPhone = b.leadTraveler.phone.toLowerCase().includes(q);
        const matchesEmail = b.leadTraveler.email.toLowerCase().includes(q);
        const matchesTour = b.tourTitle.toLowerCase().includes(q);
        if (!matchesId && !matchesName && !matchesPhone && !matchesEmail && !matchesTour) {
          return false;
        }
      }

      // Status
      if (statusFilter !== "all" && b.status !== statusFilter) {
        return false;
      }

      // Tour filter
      if (selectedTour !== "all" && b.tourTitle !== selectedTour) {
        return false;
      }

      // Date filter presets
      if (dateFilter === "today" && b.departureDate !== "2026-11-21") return false;
      if (dateFilter === "tomorrow" && b.departureDate !== "2026-11-22") return false;
      if (dateFilter === "upcoming" && b.departureDate < "2026-11-21") return false;

      // Special Requirements only
      if (specialReqOnly) {
        const hasFlags =
          b.specialRequirements.dietaryRestrictions.some((d) => d !== "No Dietary Restrictions") ||
          Boolean(b.specialRequirements.otherDietaryOrAllergies) ||
          b.specialRequirements.accessibilityNeeds.some((a) => a !== "No Special Needs") ||
          Boolean(b.specialRequirements.otherSpecialNeeds);
        if (!hasFlags) return false;
      }

      return true;
    });
  }, [bookings, searchQuery, statusFilter, dateFilter, specialReqOnly, selectedTour]);

  // Unique tour titles for filter
  const uniqueTours = useMemo(() => {
    const set = new Set<string>();
    bookings.forEach((b) => set.add(b.tourTitle));
    return Array.from(set);
  }, [bookings]);

  const handleExportCSV = () => {
    const headers = [
      "Booking ID",
      "Date",
      "Time",
      "Lead Traveler",
      "Phone",
      "Email",
      "Nationality",
      "Pickup Location",
      "Preferred Language",
      "Emergency Contact Name",
      "Emergency Contact Phone",
      "Tour",
      "Package",
      "Adults",
      "Children",
      "Total Price (FRw)",
      "Status",
      "Payment",
      "Special Dietary",
      "Special Accessibility",
    ];

    const rows = filteredBookings.map((b) => [
      b.id,
      b.departureDate,
      b.departureTime,
      `"${b.leadTraveler.fullName}"`,
      `"${b.leadTraveler.phone}"`,
      b.leadTraveler.email,
      `"${b.nationality || ""}"`,
      `"${b.pickupLocation || ""}"`,
      `"${b.preferredLanguage === "Other" ? b.preferredLanguageOther || "Other" : b.preferredLanguage || ""}"`,
      `"${b.emergencyContact?.name || ""}"`,
      `"${b.emergencyContact?.phone || ""}"`,
      `"${b.tourTitle}"`,
      `"${b.packageTitle}"`,
      b.adults,
      b.children,
      b.totalPrice,
      b.status,
      b.paymentStatus,
      `"${b.specialRequirements.dietaryRestrictions.join("; ")}"`,
      `"${b.specialRequirements.accessibilityNeeds.join("; ")}"`,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `camp_explorer_bookings_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleResetToSeed = () => {
    if (confirm("Reset bookings back to default demo seed data?")) {
      bookingService.resetToSeed();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900 tracking-tight">
            Bookings & Guest Dossier
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Review reservations, party requirements, and booking status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto flex-shrink-0">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-700 transition-colors shadow-xs whitespace-nowrap flex-shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={handleResetToSeed}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-600 transition-colors shadow-xs whitespace-nowrap flex-shrink-0"
            title="Reset to default seed bookings"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Seed</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
        {/* Search Input Row */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by guest name, phone, email, or tour..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-neutral-50 hover:bg-neutral-100/60 focus:bg-white border border-neutral-300 focus:border-brand-primary rounded-xl outline-none transition-all placeholder:text-neutral-400"
            />
          </div>

          {/* Tour Dropdown Filter */}
          <div className="w-full md:w-64">
            <select
              value={selectedTour}
              onChange={(e) => setSelectedTour(e.target.value)}
              className="w-full py-2 px-3 text-xs bg-neutral-50 border border-neutral-300 rounded-xl outline-none focus:border-brand-primary font-medium"
            >
              <option value="all">All Experiences ({uniqueTours.length})</option>
              {uniqueTours.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Date Preset Filter */}
          <div className="w-full md:w-44">
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full py-2 px-3 text-xs bg-neutral-50 border border-neutral-300 rounded-xl outline-none focus:border-brand-primary font-medium"
            >
              <option value="all">All Dates</option>
              <option value="today">Today (Nov 21)</option>
              <option value="tomorrow">Tomorrow (Nov 22)</option>
              <option value="upcoming">Upcoming Only</option>
            </select>
          </div>
        </div>

        {/* Status Pill Tabs & Special Req Toggle */}
        <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-neutral-100">
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 max-w-full">
            {[
              { id: "all", label: "All Bookings", count: bookings.length },
              {
                id: "provisionally_held",
                label: "Provisional",
                count: bookings.filter((b) => b.status === "provisionally_held").length,
              },
              {
                id: "confirmed",
                label: "Confirmed",
                count: bookings.filter((b) => b.status === "confirmed").length,
              },
              {
                id: "completed",
                label: "Completed",
                count: bookings.filter((b) => b.status === "completed").length,
              },
              {
                id: "cancelled",
                label: "Cancelled",
                count: bookings.filter((b) => b.status === "cancelled").length,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                  statusFilter === tab.id
                    ? "bg-neutral-900 text-white shadow-xs"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          {/* Special Requirements Only Toggle */}
          <button
            type="button"
            onClick={() => setSpecialReqOnly(!specialReqOnly)}
            className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all whitespace-nowrap flex-shrink-0 ${
              specialReqOnly
                ? "bg-red-50 text-red-700 border-red-300"
                : "bg-neutral-50 text-neutral-600 border-neutral-200 hover:border-neutral-300"
            }`}
          >
            <AlertTriangle className={`w-3.5 h-3.5 flex-shrink-0 ${specialReqOnly ? "text-red-600" : "text-neutral-400"}`} />
            <span>Flagged Requirements Only</span>
          </button>
        </div>
      </div>

      {/* Bookings Table Container */}
      <div className="bg-white border border-neutral-200/90 rounded-2xl shadow-xs overflow-hidden">
        {/* Mobile Booking Cards (< lg) */}
        <div className="block lg:hidden divide-y divide-neutral-100 p-3 sm:p-4 space-y-3">
          {filteredBookings.length === 0 ? (
            <div className="py-12 text-center text-neutral-400">
              <p className="text-sm font-semibold text-neutral-600">No bookings found</p>
              <p className="text-xs text-neutral-400 mt-1">
                Try adjusting your search query or status filter.
              </p>
            </div>
          ) : (
            filteredBookings.map((b) => {
              const hasFlags =
                b.specialRequirements.dietaryRestrictions.some((d) => d !== "No Dietary Restrictions") ||
                Boolean(b.specialRequirements.otherDietaryOrAllergies) ||
                b.specialRequirements.accessibilityNeeds.some((a) => a !== "No Special Needs");

              const cleanPhone = b.leadTraveler.phone.replace(/[^0-9]/g, "");

              return (
                <div
                  key={b.id}
                  onClick={() => setSelectedBooking(b)}
                  className="pt-3 first:pt-0 space-y-2.5 cursor-pointer"
                >
                  <div className="flex items-center space-x-1.5">
                    <StatusBadge status={b.status} type="booking" />
                    <StatusBadge status={b.paymentStatus} type="payment" />
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-extrabold text-neutral-900 text-sm">{b.leadTraveler.fullName}</h4>
                      <p className="text-[11px] text-neutral-500 font-mono">{b.leadTraveler.phone}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="font-extrabold text-sm text-neutral-900 tabular-nums block">
                        {settingsService.formatMoney(b.totalPrice, settings)}
                      </span>
                      <span className="text-[10px] text-neutral-500">
                        {b.totalTravelers} Pax ({b.adults}A{b.children > 0 ? `, ${b.children}C` : ""})
                      </span>
                    </div>
                  </div>

                  <div className="text-xs bg-neutral-50 p-2.5 rounded-xl border border-neutral-100 space-y-1">
                    <p className="font-bold text-neutral-900 leading-tight">{b.tourTitle}</p>
                    <p className="text-[11px] text-brand-primary font-semibold">{b.packageTitle}</p>
                    <div className="text-[11px] text-neutral-500 pt-1 border-t border-neutral-200/50">
                      <span>Departure: <strong>{b.departureDate} at {b.departureTime}</strong></span>
                    </div>
                  </div>

                  {hasFlags && (
                    <div className="pt-0.5">
                      <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-[11px] font-bold ${
                        b.specialReqAcknowledged
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-red-50 text-red-700 border border-red-300"
                      }`}>
                        <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>{b.specialReqAcknowledged ? "Cleared" : "Flagged"}</span>
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-neutral-100 flex-wrap gap-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => setSelectedBooking(b)}
                      className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-neutral-100 hover:bg-neutral-200 text-neutral-800 transition-colors whitespace-nowrap flex-shrink-0"
                    >
                      <Eye className="w-3.5 h-3.5 text-neutral-500" />
                      <span>View</span>
                    </button>

                    <a
                      href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Muraho ${b.leadTraveler.fullName}! This is Camp & Explore Kigali regarding your booking ${b.id}.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#25D366] text-white hover:bg-[#20ba59] transition-colors whitespace-nowrap flex-shrink-0"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table View (>= lg) */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 uppercase tracking-wider font-semibold">
                <th className="py-3.5 px-4">Departure</th>
                <th className="py-3.5 px-4">Lead Traveler</th>
                <th className="py-3.5 px-4">Experience & Package</th>
                <th className="py-3.5 px-4">Party</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Payment</th>
                <th className="py-3.5 px-4">Special Req</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-medium text-neutral-800">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-neutral-400">
                    <p className="text-sm font-semibold text-neutral-600">No bookings found</p>
                    <p className="text-xs text-neutral-400 mt-1">
                      Try adjusting your search query or status filter.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => {
                  const hasFlags =
                    b.specialRequirements.dietaryRestrictions.some((d) => d !== "No Dietary Restrictions") ||
                    Boolean(b.specialRequirements.otherDietaryOrAllergies) ||
                    b.specialRequirements.accessibilityNeeds.some((a) => a !== "No Special Needs");

                  const cleanPhone = b.leadTraveler.phone.replace(/[^0-9]/g, "");

                  return (
                    <tr
                      key={b.id}
                      className="hover:bg-neutral-50/80 transition-colors group cursor-pointer"
                      onClick={() => setSelectedBooking(b)}
                    >
                      {/* Departure */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-bold text-neutral-900">{b.departureDate}</div>
                        <div className="text-[11px] text-neutral-400">{b.departureTime}</div>
                      </td>

                      {/* Lead Traveler */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-bold text-neutral-900">{b.leadTraveler.fullName}</div>
                        <div className="text-[11px] text-neutral-400 font-mono">{b.leadTraveler.phone}</div>
                      </td>

                      {/* Tour */}
                      <td className="py-3.5 px-4 max-w-[200px] truncate">
                        <div className="font-bold text-neutral-900 truncate">{b.tourTitle}</div>
                        <div className="text-[11px] text-neutral-500 truncate">{b.packageTitle}</div>
                      </td>

                      {/* Party */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="font-bold text-neutral-900">{b.totalTravelers}</span>
                        <span className="text-[11px] text-neutral-400 ml-1">
                          ({b.adults}A{b.children > 0 ? `, ${b.children}C` : ""})
                        </span>
                      </td>

                      {/* Total Price */}
                      <td className="py-3.5 px-4 whitespace-nowrap font-extrabold text-neutral-900 tabular-nums">
                        {settingsService.formatMoney(b.totalPrice, settings)}
                      </td>

                      {/* Booking Status */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge status={b.status} type="booking" />
                      </td>

                      {/* Payment Status */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge status={b.paymentStatus} type="payment" />
                      </td>

                      {/* Special Req Alert */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {hasFlags ? (
                          <span
                            className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-[11px] font-bold ${
                              b.specialReqAcknowledged
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-red-50 text-red-700 border border-red-300"
                            }`}
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>{b.specialReqAcknowledged ? "Cleared" : "Flagged"}</span>
                          </span>
                        ) : (
                          <span className="text-neutral-400 text-[11px]">None</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedBooking(b)}
                            className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200 transition-colors"
                            title="View Dossier"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <a
                            href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Muraho ${b.leadTraveler.fullName}! This is Camp & Explore Kigali regarding your booking ${b.id}.`)}`}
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
                })
              )}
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
