"use client";

import React from "react";
import { BookingStatus, PaymentStatus, CheckInStatus } from "@/types/admin";
import { CheckCircle2, Clock, XCircle, AlertCircle } from "lucide-react";

interface StatusBadgeProps {
  status: BookingStatus | PaymentStatus | CheckInStatus | string;
  type?: "booking" | "payment" | "checkin";
  className?: string;
}

export function StatusBadge({ status, type = "booking", className = "" }: StatusBadgeProps) {
  if (type === "booking") {
    switch (status) {
      case "confirmed":
        return (
          <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80 whitespace-nowrap flex-shrink-0 ${className}`}>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
            <span>Confirmed</span>
          </span>
        );
      case "provisionally_held":
        return (
          <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/80 whitespace-nowrap flex-shrink-0 ${className}`}>
            <Clock className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
            <span>Provisional Hold</span>
          </span>
        );
      case "completed":
        return (
          <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200/80 whitespace-nowrap flex-shrink-0 ${className}`}>
            <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 flex-shrink-0" />
            <span>Completed</span>
          </span>
        );
      case "cancelled":
        return (
          <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/80 whitespace-nowrap flex-shrink-0 ${className}`}>
            <XCircle className="w-3.5 h-3.5 text-rose-600 flex-shrink-0" />
            <span>Cancelled</span>
          </span>
        );
      default:
        return (
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-neutral-100 text-neutral-700 border border-neutral-200 whitespace-nowrap flex-shrink-0 ${className}`}>
            {status}
          </span>
        );
    }
  }

  if (type === "payment") {
    switch (status) {
      case "paid":
        return (
          <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200 whitespace-nowrap flex-shrink-0 ${className}`}>
            Paid
          </span>
        );
      case "deposit_paid":
        return (
          <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-200 whitespace-nowrap flex-shrink-0 ${className}`}>
            Deposit Paid
          </span>
        );
      case "pending":
        return (
          <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200 whitespace-nowrap flex-shrink-0 ${className}`}>
            Pending
          </span>
        );
      case "refunded":
        return (
          <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-rose-100 text-rose-800 border border-rose-200 whitespace-nowrap flex-shrink-0 ${className}`}>
            Refunded
          </span>
        );
      default:
        return <span className="text-xs text-neutral-500 whitespace-nowrap flex-shrink-0">{status}</span>;
    }
  }

  if (type === "checkin") {
    switch (status) {
      case "checked_in":
        return (
          <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap flex-shrink-0 ${className}`}>
            Checked-in
          </span>
        );
      case "on_trail":
        return (
          <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200 whitespace-nowrap flex-shrink-0 ${className}`}>
            On Trail
          </span>
        );
      case "completed":
        return (
          <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-xs font-medium bg-sky-50 text-sky-700 border border-sky-200 whitespace-nowrap flex-shrink-0 ${className}`}>
            Completed
          </span>
        );
      case "not_arrived":
        return (
          <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-xs font-medium bg-neutral-100 text-neutral-600 border border-neutral-200 whitespace-nowrap flex-shrink-0 ${className}`}>
            Not Arrived
          </span>
        );
      case "no_show":
        return (
          <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700 border border-red-200 whitespace-nowrap flex-shrink-0 ${className}`}>
            No-Show
          </span>
        );
      default:
        return <span className="text-xs text-neutral-500 whitespace-nowrap flex-shrink-0">{status}</span>;
    }
  }

  return <span>{status}</span>;
}
