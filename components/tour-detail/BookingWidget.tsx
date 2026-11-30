"use client";

import React, { useState, useId, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { PackageOption, CustomerBooking, SpecialRequirements } from "@/types/tour";
import {
  Calendar as CalendarIcon,
  Users,
  ShieldCheck,
  CheckCircle2,
  ChevronDown,
  X,
  CreditCard,
  AlertCircle,
  Printer,
  ChevronRight,
} from "lucide-react";
import { formatRwf } from "@/lib/currency";

interface BookingWidgetProps {
  packageOption: PackageOption;
  tourTitle: string;
  returnHref: string;
}

function formatDateForInput(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDateOffset(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return formatDateForInput(date);
}

export function BookingWidget({ packageOption, tourTitle, returnHref }: BookingWidgetProps) {
  const datePickerId = useId();
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [adults, setAdults] = useState<number>(2);
  const [children, setChildren] = useState<number>(0);

  // Popover toggles in the booking form
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [showTravelerPicker, setShowTravelerPicker] = useState<boolean>(false);

  const [bookingStep, setBookingStep] = useState<"form" | "confirmed">("form");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [confirmationState, setConfirmationState] = useState<"open" | "closing" | "closed">("closed");
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const continueButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);

  const closeConfirmation = useCallback(() => {
    setConfirmationState("closing");
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setConfirmationState("closed"), 200);
  }, []);

  useEffect(() => {
    if (confirmationState !== "open") return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeConfirmation();
      if (event.key === "Tab") {
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [confirmationState, closeConfirmation]);

  useEffect(() => () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
  }, []);

  useEffect(() => {
    setSelectedDate(getDateOffset(1));
  }, []);

  // Form Fields - Contact
  const [fullName, setFullName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [nationality, setNationality] = useState<string>("");
  const [pickupLocation, setPickupLocation] = useState<string>("");
  const [preferredLanguage, setPreferredLanguage] = useState<string>("");
  const [preferredLanguageOther, setPreferredLanguageOther] = useState<string>("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [otherRequests, setOtherRequests] = useState<string>("");

  // Last confirmed booking record
  const [lastBooking, setLastBooking] = useState<CustomerBooking | null>(null);

  const activeOption = packageOption;

  // Dynamic price calculation
  const totalTravelers = adults + children;
  const adultTotal = adults * activeOption.price;
  const childPrice = Math.round(activeOption.price * 0.75); // 25% discount for children
  const childTotal = children * childPrice;
  const totalPrice = adultTotal + childTotal;

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!selectedDate) {
      newErrors.date = "Please choose a departure date.";
    }

    if (totalTravelers < 1) {
      newErrors.travelers = "Please select at least one guest.";
    }

    if (!fullName.trim()) {
      newErrors.fullName = "Please enter your full name.";
    }

    if (!email.trim()) {
      newErrors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!phone.trim()) {
      newErrors.phone = "Please enter a contact phone number.";
    } else if (phone.trim().length < 6) {
      newErrors.phone = "Please enter a valid phone number.";
    }

    if (!nationality.trim()) {
      newErrors.nationality = "Please enter your nationality.";
    }

    if (!pickupLocation.trim()) {
      newErrors.pickupLocation = "Please enter your pickup location.";
    }

    if (!preferredLanguage) {
      newErrors.preferredLanguage = "Please choose your preferred language.";
    } else if (preferredLanguage === "Other" && !preferredLanguageOther.trim()) {
      newErrors.preferredLanguageOther = "Please specify your preferred language.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");

    if (!validateForm()) {
      setIsSubmitting(false);
      const formEl = document.getElementById("booking-form-fields");
      formEl?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setIsSubmitting(true);

    // Build unique booking reference code
    const bookingCode = `CE-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const specialReq: SpecialRequirements = {
      dietaryRestrictions: [],
      accessibilityNeeds: [],
      itemsToBringOrPrepare: [],
      otherRequests: otherRequests.trim() || undefined,
    };

    const newBooking: CustomerBooking = {
      id: bookingCode,
      tourTitle,
      packageId: activeOption.id,
      packageTitle: activeOption.title,
      departureDate: selectedDate,
      departureTime: activeOption.startTime,
      adults,
      children,
      totalTravelers,
      totalPrice,
      currency: "RWF",
      nationality: nationality.trim(),
      pickupLocation: pickupLocation.trim(),
      preferredLanguage,
      preferredLanguageOther: preferredLanguage === "Other" ? preferredLanguageOther.trim() : undefined,
      leadTraveler: {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
      },
      specialRequirements: specialReq,
      status: "provisionally_held",
      createdAt: new Date().toISOString(),
    };

    // Confirm the request only after it has been written successfully.
    try {
      const existing = localStorage.getItem("camp_explorer_bookings");
      const bookingsList: CustomerBooking[] = existing ? JSON.parse(existing) : [];
      if (!Array.isArray(bookingsList)) throw new Error("Stored bookings are not a list.");
      bookingsList.unshift(newBooking);
      localStorage.setItem("camp_explorer_bookings", JSON.stringify(bookingsList));
    } catch {
      setIsSubmitting(false);
      setSubmitError("We couldn’t save your booking request. Your details are still here—please try again.");
      return;
    }

    setLastBooking(newBooking);
    setBookingStep("confirmed");
    setConfirmationState("open");
  };

  return (
    <div
      id="booking-section"
      className="space-y-6 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6"
    >
      {bookingStep === "form" ? (
        <>
      {/* Price Header */}
      <div className="pb-4 border-b border-neutral-200">
        <div>
          <span className="text-xs text-neutral-500 block leading-tight font-medium">Price per adult</span>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight font-sans tabular-nums">
              {formatRwf(activeOption.price)}
            </span>
          </div>
        </div>
      </div>

      {/* Select Date & Travelers Row */}
      <div className="space-y-1">
        <h3 className="text-sm font-bold text-neutral-900">Date and group size</h3>
        <p className="text-xs text-neutral-500">Choose when you would like to visit and how many guests are coming.</p>
      </div>
      <div className="space-y-3">
        {/* Date Selector Box */}
        <div className="relative">
          <label htmlFor={datePickerId} className="text-xs font-bold text-neutral-700 block mb-1">
            Select Date <span className="text-red-500">*</span>
          </label>
          <button
            id={datePickerId}
            type="button"
            onClick={() => {
              setShowDatePicker(!showDatePicker);
              setShowTravelerPicker(false);
            }}
            className="w-full flex items-center justify-between p-3 border border-neutral-300 hover:border-neutral-400 rounded-xl text-xs font-semibold text-neutral-800 bg-white shadow-sm transition-colors text-left"
          >
            <div className="flex items-center space-x-2 truncate pr-2">
              <CalendarIcon className="w-4 h-4 text-brand-primary flex-shrink-0" />
              <span className="truncate">
                {selectedDate ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                }) : "Choose a date"}
              </span>
            </div>
            <ChevronDown className="w-4 h-4 text-neutral-400 flex-shrink-0" />
          </button>
          {errors.date && (
            <p className="mt-1 text-[11px] text-red-600">{errors.date}</p>
          )}

          {/* Date Picker Dropdown Popover */}
          {showDatePicker && (
            <div className="absolute top-full left-0 right-0 mt-2 z-30 bg-white border border-neutral-200 rounded-xl p-4 shadow-modal">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-neutral-100">
                <span className="text-xs font-bold text-neutral-900">Choose Departure Date</span>
                <button
                  type="button"
                  onClick={() => setShowDatePicker(false)}
                  className="text-neutral-400 hover:text-neutral-700 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Preset Dates */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                {Array.from({ length: 4 }, (_, index) => {
                  const offset = index + 1;
                  const preset = {
                    label: offset === 1 ? "Tomorrow" : `In ${offset} days`,
                    date: getDateOffset(offset),
                  };

                  return (
                    <button
                      key={preset.date}
                      type="button"
                      onClick={() => {
                        setSelectedDate(preset.date);
                        setErrors((prev) => ({ ...prev, date: "" }));
                        setShowDatePicker(false);
                      }}
                      className={`py-2 px-2.5 rounded-lg border text-left transition-colors ${
                        selectedDate === preset.date
                          ? "border-brand-primary bg-brand-light text-brand-dark font-bold"
                          : "border-neutral-200 hover:bg-neutral-50 text-neutral-800"
                      }`}
                    >
                      <span className="block font-semibold">{preset.label}</span>
                      <span className="text-[10px] text-neutral-500">{preset.date}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 pt-3 border-t border-neutral-100">
                <label className="text-[11px] font-medium text-neutral-500 block mb-1">
                  Or pick a specific date:
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  min={getDateOffset(0)}
                  onChange={(e) => {
                    if (e.target.value) {
                      setSelectedDate(e.target.value);
                      setErrors((prev) => ({ ...prev, date: "" }));
                      setShowDatePicker(false);
                    }
                  }}
                  className="w-full text-xs p-2 border border-neutral-300 rounded-lg outline-none focus:ring-1 focus:ring-brand-primary"
                />
              </div>
            </div>
          )}
        </div>

        {/* Travelers Selector Box */}
        <div className="relative">
          <label className="text-xs font-bold text-neutral-700 block mb-1">
            Number of guests <span className="text-red-500">*</span>
          </label>
          <button
            type="button"
            onClick={() => {
              setShowTravelerPicker(!showTravelerPicker);
              setShowDatePicker(false);
            }}
            className="w-full flex items-center justify-between p-3 border border-neutral-300 hover:border-neutral-400 rounded-xl text-xs font-semibold text-neutral-800 bg-white shadow-sm transition-colors text-left"
          >
            <div className="flex items-center space-x-2 truncate pr-2">
              <Users className="w-4 h-4 text-brand-primary flex-shrink-0" />
              <span className="truncate">
                {adults} {adults === 1 ? "Adult" : "Adults"}
                {children > 0 && `, ${children} ${children === 1 ? "Child" : "Children"}`}
              </span>
            </div>
            <ChevronDown className="w-4 h-4 text-neutral-400 flex-shrink-0" />
          </button>

          {/* Travelers Popover */}
          {showTravelerPicker && (
            <div className="absolute top-full left-0 right-0 mt-2 z-30 bg-white border border-neutral-200 rounded-xl p-4 shadow-modal space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                <span className="text-xs font-bold text-neutral-900">Select Guests</span>
                <button
                  type="button"
                  onClick={() => setShowTravelerPicker(false)}
                  className="text-neutral-400 hover:text-neutral-700 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Adults Counter */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-neutral-900 block">Adults</span>
                  <span className="text-[11px] text-neutral-500">Age 18+</span>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    disabled={adults <= 1}
                    onClick={() => setAdults((a) => Math.max(1, a - 1))}
                    className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center font-bold text-sm text-neutral-700 disabled:opacity-30 hover:border-neutral-400 transition-colors"
                  >
                    -
                  </button>
                  <span className="w-4 text-center font-bold text-xs">{adults}</span>
                  <button
                    type="button"
                    onClick={() => setAdults((a) => Math.min(15, a + 1))}
                    className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center font-bold text-sm text-neutral-700 hover:border-neutral-400 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Children Counter */}
              <div className="flex items-center justify-between pt-2 border-t border-neutral-100">
                <div>
                  <span className="text-xs font-bold text-neutral-900 block">Children</span>
                  <span className="text-[11px] text-neutral-500">Age 4-17 (25% off)</span>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    disabled={children <= 0}
                    onClick={() => setChildren((c) => Math.max(0, c - 1))}
                    className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center font-bold text-sm text-neutral-700 disabled:opacity-30 hover:border-neutral-400 transition-colors"
                  >
                    -
                  </button>
                  <span className="w-4 text-center font-bold text-xs">{children}</span>
                  <button
                    type="button"
                    onClick={() => setChildren((c) => Math.min(10, c + 1))}
                    className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center font-bold text-sm text-neutral-700 hover:border-neutral-400 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowTravelerPicker(false)}
                className="w-full py-2 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold rounded-lg transition-colors"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Total Price Summary Box */}
      <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4 space-y-2 text-xs">
        <div className="flex justify-between text-neutral-600">
          <span>
            {adults} {adults === 1 ? "Adult" : "Adults"} × {formatRwf(activeOption.price)}
          </span>
          <span className="font-medium text-neutral-900">{formatRwf(adultTotal)}</span>
        </div>

        {children > 0 && (
          <div className="flex justify-between text-neutral-600">
            <span>
              {children} {children === 1 ? "Child" : "Children"} × {formatRwf(childPrice)}
            </span>
            <span className="font-medium text-neutral-900">{formatRwf(childTotal)}</span>
          </div>
        )}

        <div className="pt-2 border-t border-neutral-200 flex items-baseline justify-between font-bold text-neutral-900">
          <span className="text-sm">Total Price</span>
          <span className="text-xl text-brand-dark font-extrabold font-sans tabular-nums">
            {formatRwf(totalPrice)}
          </span>
        </div>
        <p className="text-[10px] text-neutral-500 text-right">Taxes and all booking fees included</p>
      </div>

      {/* Risk-Free Assurance Badges */}
      <div className="space-y-2 text-xs text-neutral-600 pt-2 border-t border-neutral-100">
        <div className="flex items-center space-x-2 text-brand-dark">
          <ShieldCheck className="w-4 h-4 text-brand-primary flex-shrink-0" />
          <span className="font-semibold">Free cancellation up to 24 hours before tour</span>
        </div>
        <div className="flex items-center space-x-2 text-neutral-600">
          <CreditCard className="w-4 h-4 text-neutral-400 flex-shrink-0" />
          <span>Pay nothing today. Lock in your spot now.</span>
        </div>
      </div>

        <form onSubmit={handleSubmitBooking} className="mt-6 space-y-6">
          {submitError && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800">
              {submitError}
            </p>
          )}
          <div id="booking-form-fields" className="space-y-6 scroll-mt-24">
                  {/* SECTION 1: Lead Guest Contact Information */}
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 pb-1 border-b border-neutral-200">
                      <Users className="w-4 h-4 text-brand-primary" />
                      <h4 className="text-sm font-bold text-neutral-900">Lead Traveler Information</h4>
                      <span className="text-[11px] text-neutral-500 ml-auto">Required</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {/* Full Name */}
                      <div className="sm:col-span-2">
                        <label className="font-semibold text-neutral-700 block mb-1">
                          Full Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (errors.fullName) {
                              setErrors((prev) => ({ ...prev, fullName: "" }));
                            }
                          }}
                          placeholder="e.g. Marie Laurent"
                          className={`w-full p-2.5 rounded-lg border outline-none transition-colors ${
                            errors.fullName
                              ? "border-red-400 bg-red-50/30 focus:border-red-500"
                              : "border-neutral-300 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                          }`}
                        />
                        {errors.fullName && (
                          <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3 flex-shrink-0" />
                            <span>{errors.fullName}</span>
                          </p>
                        )}
                      </div>

                      {/* Email */}
                      <div>
                        <label className="font-semibold text-neutral-700 block mb-1">
                          Email Address <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email) {
                              setErrors((prev) => ({ ...prev, email: "" }));
                            }
                          }}
                          placeholder="e.g. marie.laurent@example.com"
                          className={`w-full p-2.5 rounded-lg border outline-none transition-colors ${
                            errors.email
                              ? "border-red-400 bg-red-50/30 focus:border-red-500"
                              : "border-neutral-300 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                          }`}
                        />
                        {errors.email ? (
                          <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3 flex-shrink-0" />
                            <span>{errors.email}</span>
                          </p>
                        ) : (
                          <p className="text-[10px] text-neutral-400 mt-1">
                            Booking voucher and ticket barcodes are sent here.
                          </p>
                        )}
                      </div>

                      {/* Phone */}
                      <div>
                        <label className="font-semibold text-neutral-700 block mb-1">
                          Phone Number (WhatsApp preferred) <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            if (errors.phone) {
                              setErrors((prev) => ({ ...prev, phone: "" }));
                            }
                          }}
                          placeholder="e.g. +33 6 12 34 56 78"
                          className={`w-full p-2.5 rounded-lg border outline-none transition-colors ${
                            errors.phone
                              ? "border-red-400 bg-red-50/30 focus:border-red-500"
                              : "border-neutral-300 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                          }`}
                        />
                        {errors.phone ? (
                          <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3 flex-shrink-0" />
                            <span>{errors.phone}</span>
                          </p>
                        ) : (
                          <p className="text-[10px] text-neutral-400 mt-1">
                            For guide coordination and morning updates.
                          </p>
                        )}
                      </div>

                      {/* Nationality */}
                      <div>
                        <label className="font-semibold text-neutral-700 block mb-1">
                          Nationality <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          autoComplete="country-name"
                          value={nationality}
                          onChange={(e) => {
                            setNationality(e.target.value);
                            if (errors.nationality) {
                              setErrors((prev) => ({ ...prev, nationality: "" }));
                            }
                          }}
                          placeholder="e.g. Rwandan"
                          className={`w-full p-2.5 rounded-lg border outline-none transition-colors ${
                            errors.nationality
                              ? "border-red-400 bg-red-50/30 focus:border-red-500"
                              : "border-neutral-300 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                          }`}
                        />
                        {errors.nationality && (
                          <p className="text-[11px] text-red-600 mt-1">{errors.nationality}</p>
                        )}
                      </div>

                      {/* Pickup Location */}
                      <div>
                        <label className="font-semibold text-neutral-700 block mb-1">
                          Pickup Location <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          autoComplete="street-address"
                          value={pickupLocation}
                          onChange={(e) => {
                            setPickupLocation(e.target.value);
                            if (errors.pickupLocation) {
                              setErrors((prev) => ({ ...prev, pickupLocation: "" }));
                            }
                          }}
                          placeholder="Hotel, accommodation, or Camp & Explorer"
                          className={`w-full p-2.5 rounded-lg border outline-none transition-colors ${
                            errors.pickupLocation
                              ? "border-red-400 bg-red-50/30 focus:border-red-500"
                              : "border-neutral-300 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                          }`}
                        />
                        {errors.pickupLocation && (
                          <p className="text-[11px] text-red-600 mt-1">{errors.pickupLocation}</p>
                        )}
                      </div>

                      {/* Preferred Language */}
                      <div className={preferredLanguage === "Other" ? "sm:col-span-2" : ""}>
                        <label className="font-semibold text-neutral-700 block mb-1">
                          Preferred Language <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={preferredLanguage}
                          onChange={(e) => {
                            setPreferredLanguage(e.target.value);
                            if (e.target.value !== "Other") setPreferredLanguageOther("");
                            setErrors((prev) => ({
                              ...prev,
                              preferredLanguage: "",
                              preferredLanguageOther: "",
                            }));
                          }}
                          className={`w-full p-2.5 rounded-lg border bg-white outline-none transition-colors ${
                            errors.preferredLanguage
                              ? "border-red-400 bg-red-50/30 focus:border-red-500"
                              : "border-neutral-300 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                          }`}
                        >
                          <option value="">Choose a language</option>
                          <option value="English">English</option>
                          <option value="Spanish">Spanish</option>
                          <option value="French">French</option>
                          <option value="Other">Other</option>
                        </select>
                        {errors.preferredLanguage && (
                          <p className="text-[11px] text-red-600 mt-1">{errors.preferredLanguage}</p>
                        )}
                      </div>

                      {preferredLanguage === "Other" && (
                        <div className="sm:col-span-2">
                          <label className="font-semibold text-neutral-700 block mb-1">
                            Specify your preferred language <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={preferredLanguageOther}
                            onChange={(e) => {
                              setPreferredLanguageOther(e.target.value);
                              if (errors.preferredLanguageOther) {
                                setErrors((prev) => ({ ...prev, preferredLanguageOther: "" }));
                              }
                            }}
                            placeholder="Enter your preferred language"
                            className={`w-full p-2.5 rounded-lg border outline-none transition-colors ${
                              errors.preferredLanguageOther
                                ? "border-red-400 bg-red-50/30 focus:border-red-500"
                                : "border-neutral-300 focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                            }`}
                          />
                          {errors.preferredLanguageOther && (
                            <p className="text-[11px] text-red-600 mt-1">{errors.preferredLanguageOther}</p>
                          )}
                        </div>
                      )}
                    </div>

                  </div>

                  {/* Optional booking notes */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <label
                        htmlFor="booking-additional-information"
                        className="text-sm font-semibold text-neutral-800"
                      >
                        Additional information / special requests
                      </label>
                      <span className="shrink-0 text-xs text-neutral-500">Optional</span>
                    </div>
                    <textarea
                      id="booking-additional-information"
                      rows={3}
                      maxLength={1500}
                      value={otherRequests}
                      onChange={(e) => setOtherRequests(e.target.value)}
                      placeholder="Share a question, request, or any details that may help us prepare for your visit."
                      className="w-full min-h-24 resize-y rounded-lg border border-neutral-300 bg-white px-3 py-3 text-sm leading-6 text-neutral-900 outline-none transition-colors placeholder:text-neutral-500 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15"
                    />
                  </div>
                </div>

                <div className="border-t border-neutral-200 pt-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                    className="inline-flex w-full items-center justify-center space-x-2 rounded-xl bg-brand-primary px-5 py-3 text-sm font-extrabold text-white shadow-md transition-all hover:bg-brand-hover active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isSubmitting ? "Saving your request…" : "Reserve Now & Pay Later"}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
        </form>
        </>
      ) : (
        <div className="space-y-5 animate-fadeIn">
                  <div className="text-center space-y-2 py-2">
                    <div className="w-14 h-14 rounded-full bg-brand-light text-brand-primary flex items-center justify-center mx-auto shadow-sm">
                      <CheckCircle2 className="w-9 h-9" />
                    </div>
                    <h3 className="text-xl font-extrabold text-neutral-900 font-sans">
                      Booking Request Received
                    </h3>
                    <p className="text-xs text-neutral-500 max-w-md mx-auto">
                      Thank you, <span className="font-bold text-neutral-800">{lastBooking?.leadTraveler.fullName}</span>!
                      Your request is saved. Our team will contact you shortly to confirm the details.
                    </p>
                  </div>

                  {/* Confirmed Details Breakdown */}
                  <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4 sm:p-5 text-xs space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
                      <div>
                        <span className="text-[10px] text-neutral-400 uppercase font-bold tracking-wider">
                          Booking Reference
                        </span>
                        <span className="block text-sm font-extrabold text-neutral-900 font-mono">
                          {lastBooking?.id}
                        </span>
                      </div>
                      <span className="px-2.5 py-1 bg-green-100 text-green-800 rounded-full text-[11px] font-bold">
                        Booking received
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-neutral-700">
                      <div>
                        <span className="text-[10px] text-neutral-400 block">Experience</span>
                        <span className="font-bold text-neutral-900">{lastBooking?.tourTitle}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-neutral-400 block">Date & Time</span>
                        <span className="font-bold text-neutral-900">
                          {lastBooking?.departureDate} at {lastBooking?.departureTime}
                        </span>
                        <span className="block text-neutral-500 text-[11px]">
                          {lastBooking?.totalTravelers} {lastBooking?.totalTravelers === 1 ? "Traveler" : "Travelers"}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-neutral-400 block">Lead Guest Contact</span>
                        <span className="font-bold text-neutral-900">{lastBooking?.leadTraveler.fullName}</span>
                        <span className="block text-neutral-500 text-[11px]">
                          {lastBooking?.leadTraveler.email} • {lastBooking?.leadTraveler.phone}
                        </span>
                        <span className="block text-neutral-500 text-[11px]">
                          Nationality: {lastBooking?.nationality}
                        </span>
                        <span className="block text-neutral-500 text-[11px]">
                          Language: {lastBooking?.preferredLanguage === "Other"
                            ? lastBooking.preferredLanguageOther
                            : lastBooking?.preferredLanguage}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-neutral-400 block">Pickup Location</span>
                        <span className="font-bold text-neutral-900">{lastBooking?.pickupLocation}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-neutral-400 block">Total amount</span>
                        <span className="font-bold text-neutral-900 font-sans tabular-nums text-sm">
                          {lastBooking ? formatRwf(lastBooking.totalPrice) : "—"}
                        </span>
                        <span className="block text-brand-dark font-medium text-[11px]">
                          Pay FRw 0 today (reserve now, pay later)
                        </span>
                      </div>
                    </div>

                    {lastBooking?.specialRequirements.otherRequests && (
                      <div className="pt-3 border-t border-neutral-200">
                        <span className="text-[11px] font-bold text-neutral-900 block">
                          Additional information or special requests
                        </span>
                        <p className="mt-1 whitespace-pre-wrap text-neutral-600">
                          {lastBooking.specialRequirements.otherRequests}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Pre-Tour What to Prepare */}
                  <div className="bg-amber-50/60 border border-amber-200/60 rounded-xl p-3.5 text-xs text-amber-900 space-y-1">
                    <span className="font-bold block">What to prepare before attending:</span>
                    <ul className="list-disc list-inside space-y-0.5 text-neutral-700 text-[11px]">
                      <li>Bring government-issued photo ID (or passport) for each traveler.</li>
                      <li>Arrive at the meeting point 15 minutes before departure.</li>
                      <li>Check your email inbox ({lastBooking?.leadTraveler.email}) for your digital voucher.</li>
                    </ul>
                  </div>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-neutral-200 pt-4">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-neutral-300 hover:bg-neutral-50 text-xs font-semibold text-neutral-700 flex items-center justify-center space-x-1.5 transition-colors"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Summary</span>
                  </button>

                  <Link
                    href={returnHref}
                    className="inline-flex w-full items-center justify-center px-6 py-2.5 bg-brand-primary hover:bg-brand-hover text-white text-xs font-bold rounded-xl transition-colors shadow-sm sm:w-auto"
                  >
                    Done & Return to Tour
                  </Link>
                </div>
        </div>
      )}

      {confirmationState !== "closed" && (
        <div
          className={`booking-confirmation-backdrop fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-neutral-950/55 p-4 backdrop-blur-[3px] sm:p-6 ${
            confirmationState === "closing" ? "booking-confirmation-backdrop-exit" : "booking-confirmation-backdrop-enter"
          }`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeConfirmation();
          }}
        >
          <section
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-confirmation-title"
            aria-describedby="booking-confirmation-message"
            className={`booking-confirmation-panel relative my-auto w-full max-w-md overflow-hidden rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xl sm:rounded-3xl sm:p-8 ${
              confirmationState === "closing" ? "booking-confirmation-panel-exit" : "booking-confirmation-panel-enter"
            }`}
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeConfirmation}
              aria-label="Close confirmation"
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-primary/20"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="pr-10">
              <div className="booking-success-icon mb-5 inline-flex h-16 w-16 items-center justify-center rounded-full bg-brand-light text-brand-primary">
                <CheckCircle2 className="h-10 w-10" strokeWidth={2.25} aria-hidden="true" />
              </div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-brand-dark">
                Booking received
              </p>
              <h2 id="booking-confirmation-title" className="text-2xl font-extrabold leading-tight tracking-tight text-neutral-950 sm:text-[1.75rem]">
                You’re on our guest list
              </h2>
              <p id="booking-confirmation-message" className="mt-3 text-sm leading-6 text-neutral-600">
                Your booking has been received successfully! Our team will be in touch with you shortly.
              </p>
            </div>

            <div className="mt-6 space-y-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm">
              <div className="flex items-start justify-between gap-4">
                <span className="text-neutral-500">Experience</span>
                <span className="max-w-[65%] text-right font-semibold text-neutral-900">{tourTitle}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-neutral-500">Booking reference</span>
                <span className="font-mono font-bold text-neutral-900">{lastBooking?.id}</span>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-neutral-200 pt-3">
                <span className="font-semibold text-neutral-700">Total amount</span>
                <span className="text-base font-extrabold tabular-nums text-brand-dark">
                  {lastBooking ? formatRwf(lastBooking.totalPrice) : "—"}
                </span>
              </div>
            </div>

            <button
              ref={continueButtonRef}
              type="button"
              onClick={closeConfirmation}
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand-primary px-5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-primary/25"
            >
              View booking details
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
