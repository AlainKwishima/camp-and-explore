"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  Menu,
  Bell,
  ChevronDown,
  MessageCircle,
  CheckCircle2,
  LogOut,
} from "lucide-react";
import { settingsService } from "@/lib/services/settingsService";
import { operatingData } from "@/lib/services/operatingData";
import { AdminBooking } from "@/types/admin";
import { bookingHasRequests, bookingRequestPreview } from "@/lib/admin/bookingRequests";
import { staffUsersList } from "@/data/staffUsers";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface AdminHeaderProps {
  onOpenMobileSidebar: () => void;
  onOpenBookingDrawer?: (booking: AdminBooking) => void;
}

export function AdminHeader({
  onOpenMobileSidebar,
  onOpenBookingDrawer,
}: AdminHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [activeStaff, setActiveStaff] = useState(staffUsersList[0]);
  const [staffMenuOpen, setStaffMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [urgentBookings, setUrgentBookings] = useState<AdminBooking[]>([]);
  const [allStaff, setAllStaff] = useState(staffUsersList);

  const notificationsRef = useRef<HTMLDivElement>(null);
  const staffMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleUpdate = () => {
      setActiveStaff(settingsService.getActiveStaff());
      setAllStaff(settingsService.getAllStaff());

      void operatingData.listBookings().then((all) => {
        const urgent = all.filter(
          (b) => b.status !== "cancelled" && !b.specialReqAcknowledged && bookingHasRequests(b)
        );
        setUrgentBookings(urgent);
      }).catch((error) => {
        console.error("Could not load booking notifications:", error);
        setUrgentBookings([]);
      });
    };

    handleUpdate();
    window.addEventListener("admin_settings_updated", handleUpdate);
    window.addEventListener("admin_staff_updated", handleUpdate);
    window.addEventListener("active_staff_changed", handleUpdate);
    window.addEventListener("admin_bookings_updated", handleUpdate);
    return () => {
      window.removeEventListener("admin_settings_updated", handleUpdate);
      window.removeEventListener("admin_staff_updated", handleUpdate);
      window.removeEventListener("active_staff_changed", handleUpdate);
      window.removeEventListener("admin_bookings_updated", handleUpdate);
    };
  }, []);

  // Dismiss dropdowns on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (staffMenuRef.current && !staffMenuRef.current.contains(e.target as Node)) {
        setStaffMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setNotificationsOpen(false);
        setStaffMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSelectStaff = (staffId: string) => {
    settingsService.setActiveStaff(staffId);
    setStaffMenuOpen(false);
  };

  const handleSignOut = async () => {
    await createClient().auth.signOut();
    router.replace("/login");
    router.refresh();
  };

  const getPageTitle = () => {
    if (pathname === "/admin") return "Operations Dashboard";
    if (pathname.startsWith("/admin/bookings")) return "Bookings & Guest Dossier";
    if (pathname.startsWith("/admin/departures")) return "Daily Departures";
    if (pathname.startsWith("/admin/tours")) return "Experience Catalog";
    if (pathname.startsWith("/admin/customers")) return "Guests Directory";
    if (pathname.startsWith("/admin/reviews")) return "Traveler Reviews";
    if (pathname.startsWith("/admin/analytics")) return "Analytics";
    if (pathname.startsWith("/admin/staff") || pathname.startsWith("/admin/settings")) return "Staff Management";
    return "Admin Workspace";
  };

  const getShortTitle = () => {
    if (pathname === "/admin") return "Dashboard";
    if (pathname.startsWith("/admin/bookings")) return "Bookings";
    if (pathname.startsWith("/admin/departures")) return "Departures";
    if (pathname.startsWith("/admin/tours")) return "Catalog";
    if (pathname.startsWith("/admin/customers")) return "Guests";
    if (pathname.startsWith("/admin/reviews")) return "Reviews";
    if (pathname.startsWith("/admin/analytics")) return "Analytics";
    if (pathname.startsWith("/admin/staff") || pathname.startsWith("/admin/settings")) return "Staff";
    return "Admin";
  };

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-neutral-200/80 px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
      {/* Left: Mobile Toggle & Page Title */}
      <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="lg:hidden min-h-11 min-w-11 p-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg flex-shrink-0"
          aria-label="Open mobile menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <h1 className="text-sm sm:text-base md:text-lg font-bold text-neutral-900 tracking-tight truncate">
            <span className="lg:hidden">{getShortTitle()}</span>
            <span className="hidden lg:inline">{getPageTitle()}</span>
          </h1>
        </div>
      </div>

      {/* Right Controls: Urgent Alerts, Staff Switcher */}
      <div className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0">
        {/* Notifications & Urgent Alerts Bell */}
        <div className="relative" ref={notificationsRef}>
          <button
            type="button"
            onClick={() => {
              setNotificationsOpen(!notificationsOpen);
              setStaffMenuOpen(false);
            }}
            className="relative min-h-11 min-w-11 p-2 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
            aria-label="View urgent notifications"
          >
            <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
            {urgentBookings.length > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-amber-600 text-white text-[10px] font-bold flex items-center justify-center">
                {urgentBookings.length}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Popover */}
          {notificationsOpen && (
            <div className="fixed sm:absolute right-2 sm:right-0 top-16 sm:top-full mt-1 sm:mt-2 w-[calc(100vw-1rem)] sm:w-96 max-w-sm max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain bg-white border border-neutral-200 rounded-2xl shadow-xl z-50 p-4 text-xs animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100 mb-3">
                <span className="font-bold text-neutral-900 text-sm flex items-center space-x-1.5">
                  <MessageCircle className="w-4 h-4 text-brand-primary" />
                  <span>Guest requests</span>
                </span>
                <span className="text-[11px] font-semibold text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded-full">
                  {urgentBookings.length} Pending
                </span>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {urgentBookings.length === 0 ? (
                  <div className="py-6 text-center text-neutral-400 space-y-1">
                    <CheckCircle2 className="w-7 h-7 text-emerald-500 mx-auto" />
                    <p className="font-medium text-neutral-700">Nothing to review</p>
                    <p className="text-[11px]">New guest notes will appear here.</p>
                  </div>
                ) : (
                  urgentBookings.map((b) => (
                    <div
                      key={b.id}
                      onClick={() => {
                        setNotificationsOpen(false);
                        onOpenBookingDrawer?.(b);
                      }}
                      className="p-3 bg-white hover:bg-neutral-50 border border-neutral-200 rounded-xl cursor-pointer transition-colors space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-red-900">{b.id}</span>
                        <span className="text-[10px] text-neutral-500">{b.departureDate}</span>
                      </div>
                      <p className="font-semibold text-neutral-900 truncate">{b.leadTraveler.fullName}</p>
                      <div className="flex items-start space-x-1 text-neutral-600 font-medium">
                        <MessageCircle className="w-3.5 h-3.5 flex-shrink-0 text-amber-600" />
                        <span className="line-clamp-2">{bookingRequestPreview(b)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Staff Role Switcher Dropdown */}
        <div className="relative" ref={staffMenuRef}>
          <button
            type="button"
            onClick={() => {
              setStaffMenuOpen(!staffMenuOpen);
              setNotificationsOpen(false);
            }}
            className="flex min-h-11 items-center space-x-2 p-1.5 pl-2 sm:pl-2.5 pr-2 rounded-xl border border-neutral-200 hover:border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-800 transition-colors shadow-xs whitespace-nowrap flex-shrink-0"
          >
            <div className="w-6 h-6 rounded-full bg-brand-light text-brand-dark flex items-center justify-center font-bold text-[11px] border border-brand-primary/20">
              {activeStaff.name.charAt(0)}
            </div>
            <div className="hidden lg:flex flex-col text-left">
              <span className="leading-tight text-neutral-900 font-bold truncate max-w-[110px]">
                {activeStaff.name.split(" ")[0]}
              </span>
              <span className="text-[10px] text-neutral-500 font-normal truncate max-w-[110px]">
                {activeStaff.roleTitle}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
          </button>

          {/* Role Switcher Popover */}
          {staffMenuOpen && (
            <div className="fixed sm:absolute right-2 sm:right-0 top-16 sm:top-full mt-1 sm:mt-2 w-[calc(100vw-1rem)] sm:w-80 max-w-sm max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain bg-white border border-neutral-200 rounded-2xl shadow-xl z-50 p-3 text-xs animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3 py-2 border-b border-neutral-100 mb-2">
                <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block">
                  Acting operator
                </span>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  Choose who is recorded as handling booking updates on this device.
                </p>
              </div>

              <div className="space-y-1">
                {allStaff.map((staff) => (
                  <button
                    key={staff.id}
                    type="button"
                    onClick={() => handleSelectStaff(staff.id)}
                    className={`w-full min-h-11 text-left p-2.5 rounded-xl transition-all flex items-center space-x-3 ${
                      activeStaff.id === staff.id
                        ? "bg-brand-light text-brand-dark font-bold border border-brand-primary/20"
                        : "hover:bg-neutral-100 text-neutral-700 font-medium"
                    }`}
                  >
                    <div className="w-7 h-7 rounded-full bg-neutral-200 text-neutral-800 flex items-center justify-center font-bold text-xs flex-shrink-0">
                      {staff.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0 truncate">
                      <p className="font-bold text-xs text-neutral-900 truncate">{staff.name}</p>
                      <p className="text-[10px] text-neutral-500 truncate">{staff.roleTitle}</p>
                    </div>
                    {activeStaff.id === staff.id && (
                      <CheckCircle2 className="w-4 h-4 text-brand-primary flex-shrink-0" />
                    )}
                  </button>
                ))}
              </div>
              <div className="mt-3 border-t border-neutral-100 pt-3">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left font-semibold text-neutral-700 hover:bg-neutral-100"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
