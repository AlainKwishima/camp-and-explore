"use client";

import React, { useState, useEffect } from "react";
import {
  Compass,
  UserCheck,
  Printer,
  AlertTriangle,
  MessageCircle,
  Utensils,
  Accessibility,
} from "lucide-react";
import { operationsService } from "@/lib/services/operationsService";
import { bookingService } from "@/lib/services/bookingService";
import { DailyDepartureSlot, AdminBooking, CheckInStatus } from "@/types/admin";
import { BookingDetailDrawer } from "@/components/admin/bookings/BookingDetailDrawer";

export default function DeparturesManagementPage() {
  const [selectedDate, setSelectedDate] = useState("2026-11-21");
  const [slots, setSlots] = useState<DailyDepartureSlot[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<AdminBooking | null>(null);
  const guides = operationsService.getAllGuides();

  const loadSlots = () => {
    setSlots(operationsService.getDailyDepartureSlots(selectedDate));
  };

  useEffect(() => {
    loadSlots();
    window.addEventListener("admin_bookings_updated", loadSlots);
    return () => window.removeEventListener("admin_bookings_updated", loadSlots);
  }, [selectedDate]);

  const handleGuideAssign = (slot: DailyDepartureSlot, guideId: string) => {
    const found = guides.find((g) => g.id === guideId);
    const guideName = found ? found.name : "";
    for (const b of slot.bookings) {
      bookingService.assignGuide(b.id, guideId, guideName);
    }
    loadSlots();
  };

  const handleCheckInToggle = (bookingId: string, newStatus: CheckInStatus) => {
    bookingService.updateCheckInStatus(bookingId, newStatus);
    loadSlots();
  };

  const totalDepartures = slots.length;
  const totalGuests = slots.reduce((sum, s) => sum + s.totalTravelers, 0);
  const unassignedSlots = slots.filter((s) => !s.assignedGuideId).length;
  const flaggedSlots = slots.filter((s) => s.specialFlagsCount > 0).length;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Page Header & Date Presets */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900 tracking-tight flex items-center space-x-2">
            <Compass className="w-6 h-6 text-brand-primary" />
            <span>Daily Departures & Guide Dispatch</span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Dispatch guides, track guest arrivals, and review safety notes.
          </p>
        </div>

        {/* Date Selector */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto max-w-full pb-1 sm:pb-0">
          {[
            { label: "Today (Nov 21)", date: "2026-11-21" },
            { label: "Tomorrow (Nov 22)", date: "2026-11-22" },
            { label: "Nov 25", date: "2026-11-25" },
            { label: "Nov 27", date: "2026-11-27" },
          ].map((preset) => (
            <button
              key={preset.date}
              type="button"
              onClick={() => setSelectedDate(preset.date)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex-shrink-0 ${
                selectedDate === preset.date
                  ? "bg-brand-primary text-white shadow-xs"
                  : "bg-white border border-neutral-300 text-neutral-700 hover:bg-neutral-50"
              }`}
            >
              {preset.label}
            </button>
          ))}

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-2.5 py-1.5 bg-white border border-neutral-300 rounded-xl text-xs font-semibold text-neutral-800 outline-none focus:border-brand-primary whitespace-nowrap flex-shrink-0"
          />

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-neutral-900 hover:bg-neutral-800 text-white transition-colors shadow-xs whitespace-nowrap flex-shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Manifest</span>
          </button>
        </div>
      </div>

      {/* Date Operational Summary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 shadow-xs">
          <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider block">
            Scheduled Departures
          </span>
          <span className="text-xl sm:text-2xl font-extrabold text-neutral-900 tabular-nums mt-1 block">
            {totalDepartures} Tours
          </span>
          <span className="text-xs text-neutral-400 mt-0.5 block">{selectedDate}</span>
        </div>

        <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 shadow-xs">
          <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider block">
            Total Travelers
          </span>
          <span className="text-xl sm:text-2xl font-extrabold text-neutral-900 tabular-nums mt-1 block">
            {totalGuests} Guests
          </span>
          <span className="text-xs text-brand-primary font-semibold mt-0.5 block">All departures</span>
        </div>

        <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 shadow-xs">
          <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider block">
            Guide Allocation
          </span>
          <span className="text-xl sm:text-2xl font-extrabold text-neutral-900 tabular-nums mt-1 block">
            {totalDepartures - unassignedSlots}/{totalDepartures}
          </span>
          <span className={`text-xs font-semibold mt-0.5 block ${unassignedSlots > 0 ? "text-amber-600" : "text-emerald-600"}`}>
            {unassignedSlots > 0 ? `${unassignedSlots} unassigned` : "All assigned"}
          </span>
        </div>

        <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 shadow-xs">
          <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider block">
            Safety / Dietary Flags
          </span>
          <span className="text-xl sm:text-2xl font-extrabold text-neutral-900 tabular-nums mt-1 block">
            {flaggedSlots}
          </span>
          <span className="text-xs text-neutral-400 mt-0.5 block">Requires briefing</span>
        </div>
      </div>

      {/* Slots Manifest Listing */}
      {slots.length === 0 ? (
        <div className="bg-white border border-neutral-200/90 rounded-2xl p-12 text-center text-neutral-400 space-y-2">
          <Compass className="w-10 h-10 text-neutral-300 mx-auto" />
          <h3 className="text-base font-bold text-neutral-700">No Departures on {selectedDate}</h3>
          <p className="text-xs text-neutral-500 max-w-sm mx-auto">
            There are no confirmed tours or provisional holds scheduled for this day. You can select another date from the tabs above.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {slots.map((slot) => {
            return (
              <div
                key={slot.id}
                className="bg-white border border-neutral-200/90 rounded-2xl shadow-xs overflow-hidden"
              >
                {/* Slot Header Bar */}
                <div className="p-4 sm:p-5 bg-neutral-50/80 border-b border-neutral-200 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
                  <div className="flex items-start sm:items-center space-x-3.5">
                    <div className="px-3 py-2 bg-brand-primary text-white rounded-xl font-mono text-sm font-extrabold shadow-xs flex-shrink-0">
                      {slot.time}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <h3 className="font-extrabold text-sm sm:text-base text-neutral-900 leading-snug">
                          {slot.tourTitle}
                        </h3>
                        {slot.specialFlagsCount > 0 && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800 border border-red-200 flex-shrink-0 whitespace-nowrap">
                            <AlertTriangle className="w-3 h-3 flex-shrink-0" />
                            <span>{slot.specialFlagsCount} Safety Flag{slot.specialFlagsCount > 1 ? "s" : ""}</span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        <span className="font-semibold text-neutral-800">{slot.packageTitle}</span> • {slot.totalTravelers} Guests ({slot.bookings.length} {slot.bookings.length === 1 ? "Booking" : "Bookings"})
                      </p>
                    </div>
                  </div>

                  {/* Guide Assignment Control */}
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full md:w-auto">
                    <div className="flex items-center space-x-1.5 flex-shrink-0">
                      <UserCheck className="w-4 h-4 text-neutral-500" />
                      <span className="text-xs font-bold text-neutral-700">Lead Guide:</span>
                    </div>
                    <select
                      value={slot.assignedGuideId || ""}
                      onChange={(e) => handleGuideAssign(slot, e.target.value)}
                      className={`text-xs font-semibold py-1.5 px-3 rounded-xl border outline-none w-full sm:w-auto min-w-0 max-w-full truncate ${
                        slot.assignedGuideId
                          ? "bg-white border-neutral-300 text-neutral-900"
                          : "bg-amber-50 border-amber-300 text-amber-800 font-bold"
                      }`}
                    >
                      <option value="">-- Assign Guide --</option>
                      {guides.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} ({g.specialties[0]})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Mobile Guest Cards (< md) */}
                <div className="block md:hidden divide-y divide-neutral-100 p-3 sm:p-4 space-y-3">
                  {slot.bookings.map((b) => {
                    const cleanPhone = b.leadTraveler.phone.replace(/[^0-9]/g, "");
                    const hasDiet =
                      b.specialRequirements.dietaryRestrictions.some((d) => d !== "No Dietary Restrictions") ||
                      Boolean(b.specialRequirements.otherDietaryOrAllergies);
                    const hasAccess =
                      b.specialRequirements.accessibilityNeeds.some((a) => a !== "No Special Needs") ||
                      Boolean(b.specialRequirements.otherSpecialNeeds);

                    return (
                      <div key={b.id} className="pt-3 first:pt-0 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-brand-dark text-xs">{b.id}</span>
                          <span className="text-[11px] font-semibold text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded">
                            {b.totalTravelers} Pax ({b.adults}A{b.children > 0 ? `, ${b.children}C` : ""})
                          </span>
                        </div>

                        <div>
                          <p className="font-bold text-xs text-neutral-900">{b.leadTraveler.fullName}</p>
                          <a href={`tel:${b.leadTraveler.phone}`} className="text-[11px] text-neutral-500 font-mono hover:text-brand-primary">
                            {b.leadTraveler.phone}
                          </a>
                        </div>

                        {b.pickupLocationNotes && (
                          <p className="text-[11px] text-neutral-600 bg-neutral-50 p-1.5 rounded border border-neutral-100">
                            <strong>Pickup:</strong> {b.pickupLocationNotes}
                          </p>
                        )}

                        {(hasDiet || hasAccess) && (
                          <div className="space-y-1">
                            {hasDiet && (
                              <div className="text-[10px] font-bold text-red-700 flex items-center space-x-1">
                                <Utensils className="w-3 h-3 text-red-600 flex-shrink-0" />
                                <span className="truncate">{b.specialRequirements.dietaryRestrictions.join(", ") || b.specialRequirements.otherDietaryOrAllergies}</span>
                              </div>
                            )}
                            {hasAccess && (
                              <div className="text-[10px] font-semibold text-blue-700 flex items-center space-x-1">
                                <Accessibility className="w-3 h-3 text-blue-600 flex-shrink-0" />
                                <span className="truncate">{b.specialRequirements.accessibilityNeeds.join(", ")}</span>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <select
                            value={b.checkInStatus}
                            onChange={(e) => handleCheckInToggle(b.id, e.target.value as CheckInStatus)}
                            className={`text-[11px] font-bold py-1 px-2 rounded-lg border outline-none flex-1 truncate ${
                              b.checkInStatus === "checked_in"
                                ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                                : b.checkInStatus === "on_trail"
                                ? "bg-indigo-50 text-indigo-800 border-indigo-300"
                                : b.checkInStatus === "completed"
                                ? "bg-sky-50 text-sky-800 border-sky-300"
                                : "bg-neutral-50 text-neutral-700 border-neutral-300"
                            }`}
                          >
                            <option value="not_arrived">Not Arrived</option>
                            <option value="checked_in">Checked In</option>
                            <option value="on_trail">On Trail</option>
                            <option value="completed">Completed</option>
                            <option value="no_show">No-Show</option>
                          </select>

                          <div className="flex items-center space-x-1 flex-shrink-0">
                            <button
                              type="button"
                              onClick={() => setSelectedBooking(b)}
                              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-neutral-100 hover:bg-neutral-200 text-neutral-800 whitespace-nowrap flex-shrink-0"
                            >
                              Dossier
                            </button>
                            <a
                              href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Muraho ${b.leadTraveler.fullName}! This is your guide at Camp & Explore Kigali for departure at ${b.departureTime}.`)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1 rounded-lg text-emerald-600 hover:bg-emerald-50 border border-emerald-200 flex-shrink-0"
                              title="WhatsApp guest"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Guest Manifest Roster Table (>= md) */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-neutral-100 text-neutral-400 uppercase tracking-wider font-semibold">
                        <th className="py-2.5 px-4">Ref ID</th>
                        <th className="py-2.5 px-4">Lead Traveler & Contact</th>
                        <th className="py-2.5 px-4">Party</th>
                        <th className="py-2.5 px-4">Pickup / Arrival Notes</th>
                        <th className="py-2.5 px-4">Safety & Dietary Flags</th>
                        <th className="py-2.5 px-4">Check-In Status</th>
                        <th className="py-2.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 font-medium text-neutral-800">
                      {slot.bookings.map((b) => {
                        const cleanPhone = b.leadTraveler.phone.replace(/[^0-9]/g, "");
                        const hasDiet =
                          b.specialRequirements.dietaryRestrictions.some((d) => d !== "No Dietary Restrictions") ||
                          Boolean(b.specialRequirements.otherDietaryOrAllergies);
                        const hasAccess =
                          b.specialRequirements.accessibilityNeeds.some((a) => a !== "No Special Needs") ||
                          Boolean(b.specialRequirements.otherSpecialNeeds);

                        return (
                          <tr key={b.id} className="hover:bg-neutral-50/60 transition-colors">
                            <td className="py-3 px-4 font-mono font-bold text-brand-dark">
                              {b.id}
                            </td>

                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="font-bold text-neutral-900">{b.leadTraveler.fullName}</div>
                              <div className="text-[11px] text-neutral-400 font-mono">{b.leadTraveler.phone}</div>
                            </td>

                            <td className="py-3 px-4 whitespace-nowrap">
                              <span className="font-bold text-neutral-900">{b.totalTravelers}</span>
                              <span className="text-[11px] text-neutral-400 ml-1">
                                ({b.adults} Adults{b.children > 0 ? `, ${b.children} Kids` : ""})
                              </span>
                            </td>

                            <td className="py-3 px-4 max-w-[200px] truncate text-neutral-600">
                              {b.pickupLocationNotes || (
                                <span className="text-neutral-400 italic">Direct arrival</span>
                              )}
                            </td>

                            <td className="py-3 px-4 max-w-[220px]">
                              {hasDiet || hasAccess ? (
                                <div className="space-y-1">
                                  {hasDiet && (
                                    <div className="text-[11px] font-bold text-red-700 flex items-center space-x-1.5 truncate">
                                      <Utensils className="w-3 h-3 text-red-600 flex-shrink-0" />
                                      <span className="truncate">{b.specialRequirements.dietaryRestrictions.join(", ") || b.specialRequirements.otherDietaryOrAllergies}</span>
                                    </div>
                                  )}
                                  {hasAccess && (
                                    <div className="text-[11px] font-semibold text-blue-700 flex items-center space-x-1.5 truncate">
                                      <Accessibility className="w-3 h-3 text-blue-600 flex-shrink-0" />
                                      <span className="truncate">{b.specialRequirements.accessibilityNeeds.join(", ")}</span>
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <span className="text-neutral-400 text-[11px]">None</span>
                              )}
                            </td>

                            <td className="py-3 px-4 whitespace-nowrap">
                              <select
                                value={b.checkInStatus}
                                onChange={(e) => handleCheckInToggle(b.id, e.target.value as CheckInStatus)}
                                className={`text-[11px] font-bold py-1 px-2 rounded-lg border outline-none ${
                                  b.checkInStatus === "checked_in"
                                    ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                                    : b.checkInStatus === "on_trail"
                                    ? "bg-indigo-50 text-indigo-800 border-indigo-300"
                                    : b.checkInStatus === "completed"
                                    ? "bg-sky-50 text-sky-800 border-sky-300"
                                    : "bg-neutral-50 text-neutral-700 border-neutral-300"
                                }`}
                              >
                                <option value="not_arrived">Not Arrived</option>
                                <option value="checked_in">Checked In</option>
                                <option value="on_trail">On Trail</option>
                                <option value="completed">Completed</option>
                                <option value="no_show">No-Show</option>
                              </select>
                            </td>

                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end space-x-1.5 flex-shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setSelectedBooking(b)}
                                  className="px-2.5 py-1 rounded-lg text-xs font-bold bg-neutral-100 hover:bg-neutral-200 text-neutral-800 transition-colors whitespace-nowrap flex-shrink-0"
                                >
                                  Dossier
                                </button>
                                <a
                                  href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Muraho ${b.leadTraveler.fullName}! This is your guide at Camp & Explore Kigali for departure at ${b.departureTime}.`)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1 rounded-lg text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 flex-shrink-0"
                                  title="WhatsApp guest"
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
            );
          })}
        </div>
      )}

      {/* Booking Detail Drawer */}
      <BookingDetailDrawer
        booking={selectedBooking}
        isOpen={Boolean(selectedBooking)}
        onClose={() => setSelectedBooking(null)}
        onBookingUpdated={() => loadSlots()}
      />
    </div>
  );
}
