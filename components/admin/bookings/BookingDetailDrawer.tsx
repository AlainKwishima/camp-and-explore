"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { AdminBooking, BookingStatus, PaymentStatus, CheckInStatus } from "@/types/admin";
import { operatingData } from "@/lib/services/operatingData";
import { settingsService } from "@/lib/services/settingsService";
import { operationsService } from "@/lib/services/operationsService";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { bookingHasRequests, getBookingRequestSummary } from "@/lib/admin/bookingRequests";
import {
  X,
  Phone,
  Mail,
  MessageCircle,
  Calendar,
  Clock,
  Users,
  MapPin,
  Printer,
  UserCheck,
} from "lucide-react";

interface BookingDetailDrawerProps {
  booking: AdminBooking | null;
  isOpen: boolean;
  onClose: () => void;
  onBookingUpdated?: (updated: AdminBooking) => void;
}

export function BookingDetailDrawer({
  booking,
  isOpen,
  onClose,
  onBookingUpdated,
}: BookingDetailDrawerProps) {
  const [activeBooking, setActiveBooking] = useState<AdminBooking | null>(booking);
  const [settings, setSettings] = useState(settingsService.getSettings());
  const guides = operationsService.getAllGuides();
  const activeStaff = settingsService.getActiveStaff();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setActiveBooking(booking);
  }, [booking]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    const handleSettings = () => setSettings(settingsService.getSettings());
    window.addEventListener("admin_settings_updated", handleSettings);
    return () => window.removeEventListener("admin_settings_updated", handleSettings);
  }, []);

  if (!isOpen || !activeBooking || !mounted) return null;

  const handleStatusChange = async (newStatus: BookingStatus) => {
    try {
      const updated = await operatingData.updateBooking(activeBooking.id, { status: newStatus });
      setActiveBooking(updated);
      onBookingUpdated?.(updated);
    } catch (error) {
      console.error("Could not update booking status:", error);
    }
  };

  const handlePaymentChange = async (newPayment: PaymentStatus) => {
    try {
      const updated = await operatingData.updateBooking(activeBooking.id, { paymentStatus: newPayment });
      setActiveBooking(updated);
      onBookingUpdated?.(updated);
    } catch (error) {
      console.error("Could not update payment status:", error);
    }
  };

  const handleCheckInChange = async (newCheckIn: CheckInStatus) => {
    try {
      const updated = await operatingData.updateBooking(activeBooking.id, { checkInStatus: newCheckIn });
      setActiveBooking(updated);
      onBookingUpdated?.(updated);
    } catch (error) {
      console.error("Could not update guest check-in:", error);
    }
  };

  const handleGuideAssign = (guideId: string) => {
    const found = guides.find((g) => g.id === guideId);
    const guideName = found ? found.name : "";
    void operatingData.updateBooking(activeBooking.id, { assignedGuideId: guideId, assignedGuideName: guideName })
      .then((updated) => {
      setActiveBooking(updated);
      onBookingUpdated?.(updated);
      }).catch((error) => console.error("Could not assign guide:", error));
  };

  const handleAcknowledgeSpecialReq = async () => {
    try {
      const updated = await operatingData.updateBooking(activeBooking.id, {
        specialReqAcknowledged: true,
        specialReqAcknowledgedAt: new Date().toISOString(),
        specialReqAcknowledgedBy: activeStaff.name,
      });
      setActiveBooking(updated);
      onBookingUpdated?.(updated);
    } catch (error) {
      console.error("Could not acknowledge guest request:", error);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // WhatsApp Deeplink Generator
  const cleanPhone = activeBooking.leadTraveler.phone.replace(/[^0-9]/g, "");
  const waMessage = encodeURIComponent(
    `Muraho ${activeBooking.leadTraveler.fullName}! This is ${activeStaff.name} from Camp & Explore Kigali (Mount Jali). Regarding your booking [${activeBooking.id}] for "${activeBooking.tourTitle}" on ${activeBooking.departureDate} at ${activeBooking.departureTime}: we look forward to welcoming you at our location. Please let us know if you need directions.`
  );
  const waUrl = `https://wa.me/${cleanPhone}?text=${waMessage}`;

  const requestSummary = getBookingRequestSummary(activeBooking);
  const hasGuestRequests = bookingHasRequests(activeBooking);

  const drawerContent = (
    <div
      className="admin-overlay fixed inset-0 z-[100] overflow-hidden bg-neutral-900/60 backdrop-blur-sm flex justify-end animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="booking-dossier-print-root w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col overflow-y-auto overscroll-contain animate-in slide-in-from-right duration-300"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-neutral-200 bg-neutral-50/60 flex items-start justify-between sticky top-0 z-10 backdrop-blur-sm">
          <div>
            <div className="flex items-center space-x-2.5">
              <span className="font-mono text-xs font-bold text-brand-dark bg-brand-light px-2.5 py-1 rounded-md border border-brand-primary/20">
                {activeBooking.id}
              </span>
              <StatusBadge status={activeBooking.status} type="booking" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-neutral-900 mt-2 tracking-tight">
              Booking Dossier
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Created on {new Date(activeBooking.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-200/60 rounded-xl transition-colors"
            aria-label="Close drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-6 flex-1 text-sm text-neutral-800">
          {/* Quick Operational Controls Bar */}
          <div className="booking-dossier-controls grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-neutral-100/70 rounded-xl border border-neutral-200/70">
            <div>
              <label className="text-[11px] font-bold text-neutral-600 uppercase tracking-wider block mb-1">
                Booking Status
              </label>
              <select
                value={activeBooking.status}
                onChange={(e) => handleStatusChange(e.target.value as BookingStatus)}
                className="w-full text-xs font-semibold bg-white border border-neutral-300 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary/20 outline-none"
              >
                <option value="provisionally_held">Provisional Hold</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-neutral-600 uppercase tracking-wider block mb-1">
                Payment Status
              </label>
              <select
                value={activeBooking.paymentStatus}
                onChange={(e) => handlePaymentChange(e.target.value as PaymentStatus)}
                className="w-full text-xs font-semibold bg-white border border-neutral-300 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary/20 outline-none"
              >
                <option value="pending">Pending</option>
                <option value="deposit_paid">Deposit Paid</option>
                <option value="paid">Fully Paid</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-neutral-600 uppercase tracking-wider block mb-1">
                Guest Check-In
              </label>
              <select
                value={activeBooking.checkInStatus}
                onChange={(e) => handleCheckInChange(e.target.value as CheckInStatus)}
                className="w-full text-xs font-semibold bg-white border border-neutral-300 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary/20 outline-none"
              >
                <option value="not_arrived">Not Arrived</option>
                <option value="checked_in">Checked In</option>
                <option value="on_trail">On Trail</option>
                <option value="completed">Completed</option>
                <option value="no_show">No-Show</option>
              </select>
            </div>
          </div>

          {/* Lead Traveler Card */}
          <div className="border border-neutral-200 rounded-xl p-4 sm:p-5 space-y-3 bg-white shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                Lead Traveler
              </span>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#25D366] text-white hover:bg-[#20ba59] transition-colors shadow-xs"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>

            <div className="pt-1">
              <h3 className="text-base font-extrabold text-neutral-900">
                {activeBooking.leadTraveler.fullName}
              </h3>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-neutral-600">
                <a
                  href={`tel:${activeBooking.leadTraveler.phone}`}
                  className="inline-flex items-center space-x-1.5 hover:text-brand-primary font-mono"
                >
                  <Phone className="w-3.5 h-3.5 text-neutral-400" />
                  <span>{activeBooking.leadTraveler.phone}</span>
                </a>
                <a
                  href={`mailto:${activeBooking.leadTraveler.email}`}
                  className="inline-flex items-center space-x-1.5 hover:text-brand-primary"
                >
                  <Mail className="w-3.5 h-3.5 text-neutral-400" />
                  <span>{activeBooking.leadTraveler.email}</span>
                </a>
              </div>
            </div>

            {activeBooking.pickupLocationNotes && (
              <div className="mt-3 p-3 bg-neutral-50 border border-neutral-200/80 rounded-lg text-xs flex items-start space-x-2 text-neutral-700">
                <MapPin className="w-4 h-4 text-brand-primary flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">Guest arrival note:</span>
                  <span>{activeBooking.pickupLocationNotes}</span>
                </div>
              </div>
            )}

            {(activeBooking.nationality || activeBooking.preferredLanguage || activeBooking.pickupLocation || activeBooking.emergencyContact) && (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-xs">
                {activeBooking.nationality && (
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-wide text-neutral-500">Nationality</span>
                    <span className="font-medium text-neutral-800">{activeBooking.nationality}</span>
                  </div>
                )}
                {activeBooking.preferredLanguage && (
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-wide text-neutral-500">Preferred Language</span>
                    <span className="font-medium text-neutral-800">
                      {activeBooking.preferredLanguage === "Other"
                        ? activeBooking.preferredLanguageOther || "Other"
                        : activeBooking.preferredLanguage}
                    </span>
                  </div>
                )}
                {activeBooking.pickupLocation && (
                  <div className="sm:col-span-2">
                    <span className="block text-[10px] font-semibold uppercase tracking-wide text-neutral-500">Guest arrival note</span>
                    <span className="font-medium text-neutral-800">{activeBooking.pickupLocation}</span>
                  </div>
                )}
                {activeBooking.emergencyContact && (
                  <div className="sm:col-span-2">
                    <span className="block text-[10px] font-semibold uppercase tracking-wide text-neutral-500">Emergency Contact</span>
                    <a
                      href={`tel:${activeBooking.emergencyContact.phone}`}
                      className="font-medium text-neutral-800 hover:text-brand-primary"
                    >
                      {activeBooking.emergencyContact.name} · {activeBooking.emergencyContact.phone}
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Experience & Schedule Card */}
          <div className="border border-neutral-200 rounded-xl p-4 sm:p-5 space-y-3 bg-white shadow-xs">
            <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider block">
              Experience Details
            </span>
            <div>
              <h4 className="font-bold text-neutral-900 text-sm">
                {activeBooking.tourTitle}
              </h4>
              <p className="text-xs text-brand-primary font-semibold mt-0.5">
                {activeBooking.packageTitle}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
              <div className="bg-neutral-50 p-2.5 rounded-lg border border-neutral-100">
                <span className="text-neutral-500 text-[11px] block">Date</span>
                <span className="font-bold text-neutral-800 flex items-center space-x-1 mt-0.5">
                  <Calendar className="w-3.5 h-3.5 text-brand-primary" />
                  <span>{activeBooking.departureDate}</span>
                </span>
              </div>

              <div className="bg-neutral-50 p-2.5 rounded-lg border border-neutral-100">
                <span className="text-neutral-500 text-[11px] block">Time</span>
                <span className="font-bold text-neutral-800 flex items-center space-x-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-brand-primary" />
                  <span>{activeBooking.departureTime}</span>
                </span>
              </div>

              <div className="bg-neutral-50 p-2.5 rounded-lg border border-neutral-100">
                <span className="text-neutral-500 text-[11px] block">Travelers</span>
                <span className="font-bold text-neutral-800 flex items-center space-x-1 mt-0.5">
                  <Users className="w-3.5 h-3.5 text-brand-primary" />
                  <span>
                    {activeBooking.adults} Adults
                    {activeBooking.children > 0 && `, ${activeBooking.children} Kids`}
                  </span>
                </span>
              </div>

              <div className="bg-neutral-50 p-2.5 rounded-lg border border-neutral-100">
                <span className="text-neutral-500 text-[11px] block">Total Amount</span>
                <span className="font-extrabold text-neutral-900 block mt-0.5">
                  {settingsService.formatMoney(activeBooking.totalPrice, settings)}
                </span>
              </div>
            </div>

            {/* Guide Assignment */}
            <div className="pt-3 border-t border-neutral-100 flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center space-x-2">
                <UserCheck className="w-4 h-4 text-neutral-500" />
                <span className="text-xs font-semibold text-neutral-700">Assigned Guide:</span>
              </div>
              <select
                value={activeBooking.assignedGuideId || ""}
                onChange={(e) => handleGuideAssign(e.target.value)}
                className="w-full sm:w-auto max-w-full min-w-0 text-xs font-medium border border-neutral-300 rounded-lg p-1.5 bg-white focus:border-brand-primary outline-none"
              >
                <option value="">-- Unassigned --</option>
                {guides.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.specialties[0]})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <section aria-labelledby="guest-requests-heading" className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id="guest-requests-heading" className="text-sm font-bold text-neutral-900">
                  Guest requests & notes
                </h3>
                <p className="mt-0.5 text-xs text-neutral-500">Information shared for this booking</p>
              </div>
              {hasGuestRequests && !activeBooking.specialReqAcknowledged && (
                <button
                  type="button"
                  onClick={handleAcknowledgeSpecialReq}
                  className="shrink-0 rounded-lg bg-neutral-900 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-neutral-800"
                >
                  Mark reviewed
                </button>
              )}
            </div>

            {!hasGuestRequests ? (
              <p className="border-t border-neutral-200 py-3 text-sm text-neutral-500">
                No additional information or special requests were provided.
              </p>
            ) : (
              <div className="space-y-3 border-t border-neutral-200 py-3">
                {requestSummary.additionalInformation && (
                  <div>
                    <p className="text-xs font-semibold text-neutral-700">Additional information / special requests</p>
                    <p className="mt-0.5 whitespace-pre-wrap text-sm leading-6 text-neutral-700">
                      {requestSummary.additionalInformation}
                    </p>
                  </div>
                )}
              </div>
            )}

            {hasGuestRequests && activeBooking.specialReqAcknowledged && (
              <p className="text-xs text-emerald-700">
                Reviewed{activeBooking.specialReqAcknowledgedBy ? ` by ${activeBooking.specialReqAcknowledgedBy}` : ""}
              </p>
            )}
          </section>
        </div>

        {/* Footer Actions */}
        <div className="booking-dossier-actions p-4 sm:p-5 border-t border-neutral-200 bg-neutral-50 flex flex-wrap items-center justify-between gap-3 sticky bottom-0">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-bold border border-neutral-300 bg-white hover:bg-neutral-100 text-neutral-700 transition-colors shadow-xs whitespace-nowrap flex-shrink-0"
          >
            <Printer className="w-4 h-4 text-neutral-500" />
            <span>Print Voucher</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-colors whitespace-nowrap flex-shrink-0 ml-auto sm:ml-0"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(drawerContent, document.body);
}
