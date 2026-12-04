"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { AdminSidebar } from "./AdminSidebar";
import { AdminHeader } from "./AdminHeader";
import { BookingDetailDrawer } from "../bookings/BookingDetailDrawer";
import { AdminBooking } from "@/types/admin";

interface AdminShellProps {
  children: React.ReactNode;
}

export function AdminShell({ children }: AdminShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDrawerBooking, setActiveDrawerBooking] = useState<AdminBooking | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <div className="admin-shell min-h-screen bg-neutral-50 flex flex-col lg:flex-row font-sans text-neutral-900 antialiased">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <AdminSidebar
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed(!collapsed)}
        />
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && mounted && createPortal(
        <div className="admin-overlay fixed inset-0 z-[100] lg:hidden flex animate-in fade-in duration-200">
          <div
            className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative flex flex-col w-72 max-w-[90vw] bg-white z-10 shadow-2xl overflow-hidden animate-in slide-in-from-left duration-250">
            <AdminSidebar
              collapsed={false}
              onToggleCollapse={() => {}}
              onCloseMobile={() => setMobileOpen(false)}
            />
          </div>
        </div>,
        document.body
      )}

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen overflow-x-hidden">
        <AdminHeader
          onOpenMobileSidebar={() => setMobileOpen(true)}
          onOpenBookingDrawer={(booking) => setActiveDrawerBooking(booking)}
        />

        <main className="flex-1 min-w-0 p-3 sm:p-5 xl:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>

      {/* Global Booking Detail Drawer (can be triggered from header alerts) */}
      <BookingDetailDrawer
        booking={activeDrawerBooking}
        isOpen={Boolean(activeDrawerBooking)}
        onClose={() => setActiveDrawerBooking(null)}
        onBookingUpdated={(updated) => setActiveDrawerBooking(updated)}
      />
    </div>
  );
}
