"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Users,
  Search,
  Phone,
  Mail,
  MessageCircle,
  Utensils,
  Accessibility,
  Calendar,
  Sparkles,
  ShieldAlert,
} from "lucide-react";
import { bookingService } from "@/lib/services/bookingService";
import { settingsService } from "@/lib/services/settingsService";
import { CustomerProfile } from "@/types/admin";

export default function GuestsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "repeat" | "special_req">("all");
  const [settings, setSettings] = useState(settingsService.getSettings());
  const [customerProfiles, setCustomerProfiles] = useState<CustomerProfile[]>([]);

  useEffect(() => {
    setSettings(settingsService.getSettings());
    const bookings = bookingService.getAllBookings();

    // Group bookings by lead traveler email
    const profileMap = new Map<string, CustomerProfile>();

    for (const b of bookings) {
      const email = b.leadTraveler.email.toLowerCase();
      if (!profileMap.has(email)) {
        profileMap.set(email, {
          id: `gst-${profileMap.size + 1}`,
          name: b.leadTraveler.fullName,
          email: b.leadTraveler.email,
          phone: b.leadTraveler.phone,
          totalBookings: 1,
          totalSpend: b.totalPrice,
          firstBookedAt: b.createdAt,
          lastBookedAt: b.departureDate,
          dietaryFlags: b.specialRequirements.dietaryRestrictions.filter(
            (d) => d !== "No Dietary Restrictions"
          ),
          accessibilityFlags: b.specialRequirements.accessibilityNeeds.filter(
            (a) => a !== "No Special Needs"
          ),
        });
      } else {
        const p = profileMap.get(email)!;
        p.totalBookings += 1;
        p.totalSpend += b.totalPrice;
        if (b.departureDate > p.lastBookedAt) p.lastBookedAt = b.departureDate;
        b.specialRequirements.dietaryRestrictions.forEach((d) => {
          if (d !== "No Dietary Restrictions" && !p.dietaryFlags.includes(d)) {
            p.dietaryFlags.push(d);
          }
        });
        b.specialRequirements.accessibilityNeeds.forEach((a) => {
          if (a !== "No Special Needs" && !p.accessibilityFlags.includes(a)) {
            p.accessibilityFlags.push(a);
          }
        });
      }
    }

    setCustomerProfiles(Array.from(profileMap.values()));
  }, []);

  // Filtered guest list
  const filteredGuests = useMemo(() => {
    return customerProfiles.filter((g) => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = g.name.toLowerCase().includes(q);
        const matchesEmail = g.email.toLowerCase().includes(q);
        const matchesPhone = g.phone.toLowerCase().includes(q);
        const matchesId = g.id.toLowerCase().includes(q);
        if (!matchesName && !matchesEmail && !matchesPhone && !matchesId) return false;
      }

      // Filter pills
      if (filterType === "repeat" && g.totalBookings < 2) return false;
      if (filterType === "special_req" && g.dietaryFlags.length === 0 && g.accessibilityFlags.length === 0) {
        return false;
      }

      return true;
    });
  }, [customerProfiles, searchQuery, filterType]);

  const repeatGuests = customerProfiles.filter((g) => g.totalBookings > 1).length;
  const flaggedGuestsCount = customerProfiles.filter(
    (g) => g.dietaryFlags.length > 0 || g.accessibilityFlags.length > 0
  ).length;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900 tracking-tight flex items-center space-x-2.5">
            <Users className="w-6 h-6 text-brand-primary" />
            <span>Guests Directory</span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Manage traveler contact history, bookings, and special requirements.
          </p>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, phone, email, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-neutral-50 hover:bg-neutral-100/60 focus:bg-white border border-neutral-300 focus:border-brand-primary rounded-xl outline-none transition-all placeholder:text-neutral-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pb-1 sm:pb-0">
            <button
              type="button"
              onClick={() => setFilterType("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap flex-shrink-0 transition-all ${
                filterType === "all"
                  ? "bg-neutral-900 text-white shadow-xs"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              All ({customerProfiles.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType("repeat")}
              className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap flex-shrink-0 transition-all ${
                filterType === "repeat"
                  ? "bg-brand-primary text-white shadow-xs"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Repeat ({repeatGuests})</span>
            </button>
            <button
              type="button"
              onClick={() => setFilterType("special_req")}
              className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap flex-shrink-0 transition-all ${
                filterType === "special_req"
                  ? "bg-amber-600 text-white shadow-xs"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Flagged ({flaggedGuestsCount})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Guests Table Container */}
      <div className="bg-white border border-neutral-200/90 rounded-2xl shadow-xs overflow-hidden">
        {/* Mobile Guest Cards View (< md) */}
        <div className="block md:hidden divide-y divide-neutral-100 p-3 sm:p-4 space-y-3">
          {filteredGuests.length === 0 ? (
            <div className="py-12 text-center text-neutral-400">
              <Users className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-neutral-700">No guests found</p>
              <p className="text-xs text-neutral-400 mt-1">Try adjusting your search or active filter.</p>
            </div>
          ) : (
            filteredGuests.map((g) => {
              const cleanPhone = g.phone.replace(/[^0-9]/g, "");
              const hasFlags = g.dietaryFlags.length > 0 || g.accessibilityFlags.length > 0;

              return (
                <div key={g.id} className="pt-3 first:pt-0 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-extrabold text-neutral-900 text-sm leading-tight">{g.name}</h4>
                      <p className="text-[11px] text-neutral-400 font-mono mt-0.5">{g.id}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="font-extrabold text-sm text-neutral-900 tabular-nums block">
                        {settingsService.formatMoney(g.totalSpend, settings)}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block mt-0.5 ${
                        g.totalBookings > 1
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-neutral-100 text-neutral-600"
                      }`}>
                        {g.totalBookings} tour{g.totalBookings > 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs space-y-1 text-neutral-600 bg-neutral-50 p-2.5 rounded-xl border border-neutral-100">
                    <a href={`tel:${g.phone}`} className="flex items-center space-x-1.5 font-mono text-neutral-800 hover:text-brand-primary">
                      <Phone className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
                      <span>{g.phone}</span>
                    </a>
                    <a href={`mailto:${g.email}`} className="flex items-center space-x-1.5 text-[11px] text-neutral-500 hover:text-brand-primary truncate">
                      <Mail className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
                      <span className="truncate">{g.email}</span>
                    </a>
                  </div>

                  {hasFlags && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {g.dietaryFlags.map((d) => (
                        <span
                          key={d}
                          className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200"
                        >
                          <Utensils className="w-2.5 h-2.5 flex-shrink-0" />
                          <span>{d}</span>
                        </span>
                      ))}
                      {g.accessibilityFlags.map((a) => (
                        <span
                          key={a}
                          className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200"
                        >
                          <Accessibility className="w-2.5 h-2.5 flex-shrink-0" />
                          <span>{a}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-neutral-100 text-xs">
                    <span className="text-[11px] text-neutral-400 flex items-center space-x-1">
                      <Calendar className="w-3 h-3 text-neutral-400" />
                      <span>Last: <strong className="text-neutral-700">{g.lastBookedAt}</strong></span>
                    </span>

                    <a
                      href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Muraho ${g.name}! This is Camp & Explore Kigali at Mount Jali.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#25D366] text-white hover:bg-[#20ba59] transition-colors whitespace-nowrap flex-shrink-0"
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

        {/* Desktop Master Table View (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-neutral-50/80 border-b border-neutral-200 text-neutral-500 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Guest</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Tours</th>
                <th className="py-3 px-4">Total Spend</th>
                <th className="py-3 px-4">Last Booking</th>
                <th className="py-3 px-4">Special Notes</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-medium text-neutral-800">
              {filteredGuests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-neutral-400">
                    <Users className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-neutral-700">No guests found</p>
                    <p className="text-xs text-neutral-400 mt-1">Try adjusting your search query or filter.</p>
                  </td>
                </tr>
              ) : (
                filteredGuests.map((g) => {
                  const cleanPhone = g.phone.replace(/[^0-9]/g, "");
                  const hasFlags = g.dietaryFlags.length > 0 || g.accessibilityFlags.length > 0;

                  return (
                    <tr key={g.id} className="hover:bg-neutral-50/80 transition-colors">
                      {/* Guest Name & ID */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-extrabold text-neutral-900 text-sm">{g.name}</div>
                        <div className="text-[11px] text-neutral-400 font-mono mt-0.5">{g.id}</div>
                      </td>

                      {/* Contact Details */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <a
                          href={`tel:${g.phone}`}
                          className="font-mono text-neutral-800 hover:text-brand-primary flex items-center space-x-1.5"
                        >
                          <Phone className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
                          <span>{g.phone}</span>
                        </a>
                        <a
                          href={`mailto:${g.email}`}
                          className="text-[11px] text-neutral-500 hover:text-brand-primary flex items-center space-x-1.5 mt-0.5"
                        >
                          <Mail className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
                          <span>{g.email}</span>
                        </a>
                      </td>

                      {/* Tours Count */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold ${
                            g.totalBookings > 1
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              : "bg-neutral-100 text-neutral-700"
                          }`}
                        >
                          {g.totalBookings} tour{g.totalBookings > 1 ? "s" : ""}
                        </span>
                      </td>

                      {/* Lifetime Spend */}
                      <td className="py-3.5 px-4 whitespace-nowrap font-extrabold text-neutral-900 tabular-nums">
                        {settingsService.formatMoney(g.totalSpend, settings)}
                      </td>

                      {/* Last Activity */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-neutral-600">
                        <div className="flex items-center space-x-1 text-xs">
                          <Calendar className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
                          <span>{g.lastBookedAt}</span>
                        </div>
                      </td>

                      {/* Dietary / Accessibility Flags */}
                      <td className="py-3.5 px-4 max-w-[240px]">
                        {hasFlags ? (
                          <div className="flex flex-wrap gap-1">
                            {g.dietaryFlags.map((d) => (
                              <span
                                key={d}
                                className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200"
                              >
                                <Utensils className="w-2.5 h-2.5 flex-shrink-0" />
                                <span>{d}</span>
                              </span>
                            ))}
                            {g.accessibilityFlags.map((a) => (
                              <span
                                key={a}
                                className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200"
                              >
                                <Accessibility className="w-2.5 h-2.5 flex-shrink-0" />
                                <span>{a}</span>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-neutral-400 text-[11px]">None</span>
                        )}
                      </td>

                      {/* Quick Contact Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <a
                          href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Muraho ${g.name}! This is Camp & Explore Kigali at Mount Jali.`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#25D366] text-white hover:bg-[#20ba59] transition-colors shadow-xs whitespace-nowrap flex-shrink-0"
                          title="Message on WhatsApp"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
