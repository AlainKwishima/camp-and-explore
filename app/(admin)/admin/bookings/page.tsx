"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  Download,
  Eye,
  MessageCircle,
} from "lucide-react";
import { operatingData } from "@/lib/services/operatingData";
import { settingsService } from "@/lib/services/settingsService";
import { AdminBooking } from "@/types/admin";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { BookingDetailDrawer } from "@/components/admin/bookings/BookingDetailDrawer";
import { bookingHasRequests, bookingRequestPreview } from "@/lib/admin/bookingRequests";
import { toLocalDateInputValue } from "@/lib/admin/dates";

const csvCell = (value: string | number | undefined) =>
  `"${String(value ?? "").replace(/"/g, '""')}"`;

export default function BookingsManagementPage() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [settings, setSettings] = useState(settingsService.getSettings());
  const [selectedBooking, setSelectedBooking] = useState<AdminBooking | null>(null);

  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const today = toLocalDateInputValue(new Date());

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
        const matchesRequest = bookingRequestPreview(b).toLowerCase().includes(q);
        if (!matchesId && !matchesName && !matchesPhone && !matchesEmail && !matchesTour && !matchesRequest) {
          return false;
        }
      }

      // Status
      if (statusFilter !== "all" && b.status !== statusFilter) {
        return false;
      }

      return true;
    });
  }, [bookings, searchQuery, statusFilter]);

  const handleExportCSV = () => {
    const headers = [
      "Booking ID",
      "Date",
      "Time",
      "Lead Traveler",
      "Phone",
      "Email",
      "Nationality",
      "Guest Arrival Note (historical)",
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
      "Additional Information / Special Requests",
    ];

    const rows = filteredBookings.map((b) => [
      b.id,
      b.departureDate,
      b.departureTime,
      b.leadTraveler.fullName,
      b.leadTraveler.phone,
      b.leadTraveler.email,
      b.nationality || "",
      b.pickupLocation || b.pickupLocationNotes || "",
      b.preferredLanguage === "Other" ? b.preferredLanguageOther || "Other" : b.preferredLanguage || "",
      b.emergencyContact?.name || "",
      b.emergencyContact?.phone || "",
      b.tourTitle,
      b.packageTitle,
      b.adults,
      b.children,
      b.totalPrice,
      b.status,
      b.paymentStatus,
      b.specialRequirements.otherRequests || "",
    ]);

    const csvContent = [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
    const csvUrl = URL.createObjectURL(new Blob([`\uFEFF${csvContent}`], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.setAttribute("href", csvUrl);
    link.setAttribute("download", `camp_explorer_bookings_${today}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(csvUrl), 1000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-neutral-500 mt-1">
            Review reservations, guest requests, and booking status.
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

        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
        {/* Search Input Row */}
        <div className="flex flex-col lg:flex-row gap-3">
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

          <div className="w-full lg:w-56">
            <label className="sr-only" htmlFor="booking-status-filter">Filter by booking status</label>
            <select
              id="booking-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full min-h-11 py-2 px-3 text-xs bg-neutral-50 border border-neutral-300 rounded-xl outline-none focus:border-brand-primary font-medium"
            >
              <option value="all">All statuses</option>
              <option value="provisionally_held">Provisional</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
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
              const hasRequests = bookingHasRequests(b);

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

                  {hasRequests && (
                    <div className="pt-0.5">
                      <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-[11px] font-bold ${
                        b.specialReqAcknowledged
                          ? "bg-neutral-100 text-neutral-600 border border-neutral-200"
                          : "bg-amber-50 text-amber-800 border border-amber-200"
                      }`}>
                        <MessageCircle className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>{b.specialReqAcknowledged ? "Reviewed" : "Request"}</span>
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
          <table className="w-full min-w-[1080px] text-left text-xs">
            <thead>
              <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 uppercase tracking-wider font-semibold">
                <th className="py-3.5 px-4">Departure</th>
                <th className="py-3.5 px-4">Lead Traveler</th>
                <th className="py-3.5 px-4">Experience & Package</th>
                <th className="py-3.5 px-4">Party</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Payment</th>
                <th className="py-3.5 px-4">Guest requests</th>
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
                  const hasRequests = bookingHasRequests(b);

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
                        {hasRequests ? (
                          <span
                            className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-[11px] font-bold ${
                              b.specialReqAcknowledged
                                ? "bg-neutral-100 text-neutral-600 border border-neutral-200"
                                : "bg-amber-50 text-amber-800 border border-amber-200"
                            }`}
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>{b.specialReqAcknowledged ? "Reviewed" : "Request"}</span>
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
