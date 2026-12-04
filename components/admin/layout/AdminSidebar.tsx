"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarCheck,
  Compass,
  Layers,
  Users,
  Star,
  BarChart3,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  X,
} from "lucide-react";
import { settingsService } from "@/lib/services/settingsService";
import { staffUsersList } from "@/data/staffUsers";

interface AdminSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onCloseMobile?: () => void;
}

export function AdminSidebar({
  collapsed,
  onToggleCollapse,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const [activeStaff, setActiveStaff] = useState(staffUsersList[0]);

  useEffect(() => {
    const syncActiveStaff = () => setActiveStaff(settingsService.getActiveStaff());
    syncActiveStaff();
    window.addEventListener("active_staff_changed", syncActiveStaff);
    window.addEventListener("admin_staff_updated", syncActiveStaff);
    return () => {
      window.removeEventListener("active_staff_changed", syncActiveStaff);
      window.removeEventListener("admin_staff_updated", syncActiveStaff);
    };
  }, []);

  const navItems = [
    {
      label: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
    },
    {
      label: "Bookings",
      href: "/admin/bookings",
      icon: CalendarCheck,
    },
    {
      label: "Daily Departures",
      href: "/admin/departures",
      icon: Compass,
    },
    {
      label: "Experience Catalog",
      href: "/admin/tours",
      icon: Layers,
    },
    {
      label: "Guests",
      href: "/admin/customers",
      icon: Users,
    },
    {
      label: "Reviews",
      href: "/admin/reviews",
      icon: Star,
    },
    {
      label: "Analytics",
      href: "/admin/analytics",
      icon: BarChart3,
    },
    {
      label: "Staff",
      href: "/admin/staff",
      icon: ShieldCheck,
    },
  ];

  return (
    <aside
      className={`bg-white border-r border-neutral-200/80 flex flex-col transition-all duration-200 h-[100dvh] sticky top-0 z-30 select-none max-w-full ${
        collapsed ? "w-[4.5rem]" : onCloseMobile ? "w-72 max-w-[90vw]" : "w-64"
      }`}
    >
      {/* Brand Header */}
      <div className={`p-3.5 border-b border-neutral-100 flex items-center h-16 ${
        collapsed ? "justify-center" : "justify-between"
      }`}>
        <Link
          href="/admin"
          onClick={onCloseMobile}
          className="flex items-center space-x-2.5 overflow-hidden group"
          title="Camp & Explore Kigali Admin"
        >
          <div className="relative w-8 h-8 flex-shrink-0 rounded-lg overflow-hidden border border-neutral-200 shadow-xs bg-white">
            <Image
              src="/images/logo.jpg"
              alt="Camp & Explore Kigali"
              fill
              sizes="32px"
              className="object-contain p-0.5"
            />
          </div>
          {!collapsed && (
            <div className="flex flex-col truncate">
              <span className="font-extrabold text-xs sm:text-sm tracking-tight text-neutral-900 leading-tight truncate">
                Camp & Explore Kigali
              </span>
              <span className="text-[10px] font-bold text-brand-dark uppercase tracking-wider">
                Admin Console
              </span>
            </div>
          )}
        </Link>

        {/* Mobile Close Button */}
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden min-h-11 min-w-11 p-2.5 text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors flex-shrink-0"
            title="Close sidebar"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Desktop Collapse Button */}
        {!collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:flex p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors flex-shrink-0"
            title="Collapse sidebar"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* When collapsed, show expand button below header */}
      {collapsed && (
        <div className="hidden lg:flex justify-center py-2 border-b border-neutral-100">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
            title="Expand sidebar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation List */}
      <nav className="flex-1 p-2.5 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href) ||
                (item.href === "/admin/staff" && pathname.startsWith("/admin/settings"));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              title={collapsed ? item.label : undefined}
              className={`flex min-h-11 lg:min-h-10 items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all group ${
                isActive
                  ? "bg-brand-primary text-white shadow-xs"
                  : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
              }`}
            >
              <div className={`flex items-center ${collapsed ? "justify-center w-full" : "space-x-3"}`}>
                <Icon
                  className={`w-4 h-4 flex-shrink-0 ${
                    isActive
                      ? "text-white"
                      : "text-neutral-400 group-hover:text-neutral-700"
                  }`}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Footer & Staff Info */}
      <div className="p-3 border-t border-neutral-100 space-y-2">
        <Link
          href="/"
          target="_blank"
          className={`flex items-center text-xs font-medium text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100 rounded-lg transition-colors truncate ${
            collapsed ? "justify-center p-2" : "space-x-2 px-2.5 py-1.5"
          }`}
          title="Open Public Website"
        >
          <ExternalLink className="w-3.5 h-3.5 flex-shrink-0 text-neutral-400" />
          {!collapsed && <span>Live Website</span>}
        </Link>

        {/* Current Active User Profile */}
        <div className={`pt-2 border-t border-neutral-100 flex items-center ${
          collapsed ? "justify-center" : "space-x-2.5 px-1"
        }`}>
          <div className="w-7 h-7 rounded-full bg-brand-light text-brand-dark flex items-center justify-center font-bold text-xs flex-shrink-0 border border-brand-primary/20">
            {activeStaff.name.charAt(0)}
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0 truncate">
              <span className="text-xs font-bold text-neutral-800 truncate">
                {activeStaff.name}
              </span>
              <span className="text-[10px] text-neutral-500 truncate">
                {activeStaff.roleTitle}
              </span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
