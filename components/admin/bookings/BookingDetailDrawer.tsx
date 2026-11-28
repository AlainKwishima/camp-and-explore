"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { AdminBooking, BookingStatus, PaymentStatus, CheckInStatus } from "@/types/admin";
import { bookingService } from "@/lib/services/bookingService";
import { settingsService } from "@/lib/services/settingsService";
import { operationsService } from "@/lib/services/operationsService";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { SpecialReqBadge } from "@/components/admin/ui/SpecialReqBadge";
import {
  X,
  Phone,
  Mail,
  MessageCircle,
  Calendar,
  Clock,
  Users,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  Printer,
  ShieldCheck,
  UserCheck,
  CreditCard,
  FileText,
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

  const handleStatusChange = (newStatus: BookingStatus) => {
    const updated = bookingService.updateBookingStatus(activeBooking.id, newStatus);
    if (updated) {
      setActiveBooking(updated);
      onBookingUpdated?.(updated);
    }
  };

  const handlePaymentChange = (newPayment: PaymentStatus) => {
    const updated = bookingService.updatePaymentStatus(activeBooking.id, newPayment);
    if (updated) {
      setActiveBooking(updated);
      onBookingUpdated?.(updated);
    }
  };

  const handleCheckInChange = (newCheckIn: CheckInStatus) => {
    const updated = bookingService.updateCheckInStatus(activeBooking.id, newCheckIn);
    if (updated) {
      setActiveBooking(updated);
      onBookingUpdated?.(updated);
    }
  };

  const handleGuideAssign = (guideId: string) => {
    const found = guides.find((g) => g.id === guideId);
    const guideName = found ? found.name : "";
    const updated = bookingService.assignGuide(activeBooking.id, guideId, guideName);
    if (updated) {
      setActiveBooking(updated);
      onBookingUpdated?.(updated);
    }
  };

  const handleAcknowledgeSpecialReq = () => {
    const updated = bookingService.acknowledgeSpecialReq(
      activeBooking.id,
      activeStaff.name
    );
    if (updated) {
      setActiveBooking(updated);
      onBookingUpdated?.(updated);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // WhatsApp Deeplink Generator
  const cleanPhone = activeBooking.leadTraveler.phone.replace(/[^0-9]/g, "");
  const waMessage = encodeURIComponent(
    `Muraho ${activeBooking.leadTraveler.fullName}! This is ${activeStaff.name} from Camp & Explore Kigali (Mount Jali). Regarding your booking [${activeBooking.id}] for "${activeBooking.tourTitle}" on ${activeBooking.departureDate} at ${activeBooking.departureTime}: we are preparing for your arrival. Please let us know if you have any questions or require hotel transfer.`
  );
  const waUrl = `https://wa.me/${cleanPhone}?text=${waMessage}`;

  const hasSpecialDietary =
    activeBooking.specialRequirements.dietaryRestrictions.some((d) => d !== "No Dietary Restrictions") ||
    Boolean(activeBooking.specialRequirements.otherDietaryOrAllergies);

  const hasSpecialAccessibility =
    activeBooking.specialRequirements.accessibilityNeeds.some((a) => a !== "No Special Needs") ||
    Boolean(activeBooking.specialRequirements.otherSpecialNeeds);

  const hasPreparation =
    activeBooking.specialRequirements.itemsToBringOrPrepare.some((p) => p !== "All Standard Gear (Nothing Special)") ||
    Boolean(activeBooking.specialRequirements.equipmentOrLuggageNotes);

  const hasSevereAllergy =
    activeBooking.specialRequirements.dietaryRestrictions.some(
      (d) => d.toLowerCase().includes("peanut") || d.toLowerCase().includes("allergy")
    ) || Boolean(activeBooking.specialRequirements.otherDietaryOrAllergies?.toLowerCase().includes("allergy"));

  const drawerContent = (
    <div
      className="fixed inset-0 z-[100] overflow-hidden bg-neutral-900/60 backdrop-blur-sm flex justify-end animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col overflow-y-auto animate-in slide-in-from-right duration-300"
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
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-neutral-100/70 rounded-xl border border-neutral-200/70">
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
                  <span className="font-semibold block">Pickup / Access Note:</span>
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
                    <span className="block text-[10px] font-semibold uppercase tracking-wide text-neutral-500">Pickup Location</span>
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
                className="text-xs font-medium border border-neutral-300 rounded-lg p-1.5 bg-white focus:border-brand-primary outline-none"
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

          {/* CRITICAL SAFETY DOSSIER: Special Requirements */}
          <div className={`rounded-xl border p-4 sm:p-5 space-y-4 ${
            hasSevereAllergy
              ? "bg-red-50/50 border-red-200"
              : hasSpecialDietary || hasSpecialAccessibility
              ? "bg-amber-50/30 border-amber-300"
              : "bg-white border-neutral-200"
          }`}>
            <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-neutral-200/60">
              <div className="flex items-center space-x-2">
                {hasSevereAllergy ? (
                  <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
                ) : (
                  <ShieldCheck className="w-4 h-4 text-brand-primary" />
                )}
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-800">
                  Special Requirements Dossier
                </span>
              </div>

              {activeBooking.specialReqAcknowledged ? (
                <span className="inline-flex items-center space-x-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Acknowledged ({activeBooking.specialReqAcknowledgedBy})</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleAcknowledgeSpecialReq}
                  className="px-3 py-1 bg-brand-primary hover:bg-brand-hover text-white rounded-lg text-xs font-bold shadow-xs transition-colors whitespace-nowrap flex-shrink-0"
                >
                  Acknowledge Requirements
                </button>
              )}
            </div>

            {/* Food Allergies & Dietary */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-neutral-700 block">
                Dietary Restrictions & Allergies
              </span>
              <div className="flex flex-wrap gap-1.5">
                {activeBooking.specialRequirements.dietaryRestrictions.map((item) => (
                  <SpecialReqBadge key={item} label={item} category="dietary" isCritical={hasSevereAllergy} />
                ))}
              </div>
              {activeBooking.specialRequirements.otherDietaryOrAllergies && (
                <div className="p-2.5 bg-red-100/70 border border-red-200 rounded-lg text-xs text-red-800 font-medium mt-1">
                  <strong>Critical Food Allergy Note:</strong> {activeBooking.specialRequirements.otherDietaryOrAllergies}
                </div>
              )}
            </div>

            {/* Accessibility */}
            <div className="space-y-1.5 pt-2 border-t border-neutral-200/50">
              <span className="text-xs font-bold text-neutral-700 block">
                Accessibility Accommodations
              </span>
              <div className="flex flex-wrap gap-1.5">
                {activeBooking.specialRequirements.accessibilityNeeds.map((item) => (
                  <SpecialReqBadge key={item} label={item} category="accessibility" />
                ))}
              </div>
              {activeBooking.specialRequirements.otherSpecialNeeds && (
                <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800 font-medium mt-1">
                  <strong>Special Needs Note:</strong> {activeBooking.specialRequirements.otherSpecialNeeds}
                </div>
              )}
            </div>

            {/* Items to Bring / Luggage */}
            {hasPreparation && (
              <div className="space-y-1.5 pt-2 border-t border-neutral-200/50">
                <span className="text-xs font-bold text-neutral-700 block">
                  Gear & Preparation
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {activeBooking.specialRequirements.itemsToBringOrPrepare.map((item) => (
                    <SpecialReqBadge key={item} label={item} category="preparation" />
                  ))}
                </div>
                {activeBooking.specialRequirements.equipmentOrLuggageNotes && (
                  <p className="text-xs text-neutral-600 bg-neutral-100 p-2 rounded-lg">
                    {activeBooking.specialRequirements.equipmentOrLuggageNotes}
                  </p>
                )}
              </div>
            )}

            {/* Other Requests */}
            {activeBooking.specialRequirements.otherRequests && (
              <div className="pt-2 border-t border-neutral-200/50">
                <span className="text-xs font-bold text-neutral-700 block mb-1">
                  Special Notes
                </span>
                <p className="text-xs text-neutral-700 bg-neutral-50 p-2.5 rounded-lg border border-neutral-200/60 italic">
                  &ldquo;{activeBooking.specialRequirements.otherRequests}&rdquo;
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-neutral-200 bg-neutral-50 flex flex-wrap items-center justify-between gap-3 sticky bottom-0">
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
