"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, LoaderCircle, Save } from "lucide-react";
import { operatingData } from "@/lib/services/operatingData";
import { formatRwf } from "@/lib/currency";
import { toLocalDateInputValue } from "@/lib/admin/dates";
import type { Tour } from "@/types/tour";
import type { BookingStatus, PaymentStatus } from "@/types/admin";

const inputClassName = "min-h-11 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm text-neutral-900 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15";
const labelClassName = "mb-1.5 block text-sm font-medium text-neutral-800";

export default function NewAdminBookingPage() {
  const router = useRouter();
  const [experiences, setExperiences] = useState<Tour[]>([]);
  const [experienceId, setExperienceId] = useState("");
  const [loadingExperiences, setLoadingExperiences] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [createdBookingCode, setCreatedBookingCode] = useState("");

  const [departureDate, setDepartureDate] = useState(() => toLocalDateInputValue(new Date()));
  const [departureTime, setDepartureTime] = useState("09:00");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [nationality, setNationality] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState("English");
  const [preferredLanguageOther, setPreferredLanguageOther] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [status, setStatus] = useState<BookingStatus>("confirmed");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("pending");

  useEffect(() => {
    let active = true;
    operatingData.listExperiences()
      .then((items) => {
        if (!active) return;
        setExperiences(items);
        setExperienceId(items[0]?.id ?? "");
      })
      .catch((loadError: unknown) => {
        console.error("Could not load experiences for manual booking:", loadError);
        if (active) setLoadError("Experiences could not be loaded. Refresh the page and try again.");
      })
      .finally(() => {
        if (active) setLoadingExperiences(false);
      });
    return () => { active = false; };
  }, []);

  const selectedExperience = experiences.find((experience) => experience.id === experienceId);
  const totalGuests = adults + children;
  const totalPrice = useMemo(() => {
    if (!selectedExperience) return 0;
    return selectedExperience.price * adults + Math.round(selectedExperience.price * 0.75) * children;
  }, [selectedExperience, adults, children]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!selectedExperience) {
      setError("Choose an experience before creating the booking.");
      return;
    }
    if (totalGuests < 1 || totalGuests > 30) {
      setError("Enter between 1 and 30 guests.");
      return;
    }
    if (preferredLanguage === "Other" && !preferredLanguageOther.trim()) {
      setError("Specify the guest’s preferred language.");
      return;
    }

    setSaving(true);
    const bookingCode = `CE-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

    try {
      await operatingData.createManualBooking({
        id: bookingCode,
        experienceId: selectedExperience.id,
        packageTitle: "Direct booking",
        departureDate,
        departureTime,
        adults,
        children,
        leadTraveler: { fullName: fullName.trim(), email: email.trim(), phone: phone.trim() },
        nationality: nationality.trim(),
        preferredLanguage,
        preferredLanguageOther: preferredLanguage === "Other" ? preferredLanguageOther.trim() : undefined,
        specialRequests: specialRequests.trim(),
        status,
        paymentStatus,
      });
      window.dispatchEvent(new Event("admin_bookings_updated"));
      setCreatedBookingCode(bookingCode);
    } catch (submitError) {
      console.error("Could not create manual booking:", submitError);
      setError("The booking could not be saved. Check the details and try again.");
    } finally {
      setSaving(false);
    }
  };

  if (createdBookingCode) {
    return (
      <section className="mx-auto w-full max-w-2xl rounded-2xl border border-emerald-200 bg-white p-6 text-center shadow-xs sm:p-8" role="status">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" aria-hidden="true" />
        <h2 className="mt-4 text-xl font-bold tracking-tight text-neutral-950">Booking created</h2>
        <p className="mt-2 text-sm text-neutral-600">The guest has been added to your bookings.</p>
        <p className="mt-4 rounded-lg bg-neutral-50 px-4 py-3 font-mono text-sm font-semibold text-neutral-800">{createdBookingCode}</p>
        <Link href="/admin/bookings" className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-emerald-800 px-5 text-sm font-semibold text-white transition hover:bg-emerald-900">
          View bookings
        </Link>
      </section>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 animate-in fade-in duration-200">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-neutral-600">Create a booking for a guest over the phone, in person, or on their behalf.</p>
        </div>
        <Link href="/admin/bookings" className="inline-flex min-h-10 items-center gap-2 self-start rounded-lg px-2 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900 sm:self-auto">
          <ArrowLeft className="h-4 w-4" />
          Back to bookings
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs sm:p-6">
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800">{error}</p>}
        {loadError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800">{loadError}</p>}

        <section className="space-y-4">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">Experience and schedule</h2>
            <p className="mt-1 text-sm text-neutral-500">Choose the activity and the guest’s visit date.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="manual-experience" className={labelClassName}>Experience <span className="text-red-600">*</span></label>
              <select id="manual-experience" required value={experienceId} onChange={(event) => setExperienceId(event.target.value)} disabled={loadingExperiences || experiences.length === 0} className={inputClassName}>
                {loadingExperiences ? <option value="">Loading experiences…</option> : null}
                {!loadingExperiences && experiences.length === 0 ? <option value="">No experiences available</option> : null}
                {experiences.map((experience) => <option key={experience.id} value={experience.id}>{experience.title} · {formatRwf(experience.price)} per adult</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="manual-date" className={labelClassName}>Visit date <span className="text-red-600">*</span></label>
              <input id="manual-date" type="date" required value={departureDate} onChange={(event) => setDepartureDate(event.target.value)} className={inputClassName} />
            </div>
            <div>
              <label htmlFor="manual-time" className={labelClassName}>Start time</label>
              <input id="manual-time" type="time" value={departureTime} onChange={(event) => setDepartureTime(event.target.value)} className={inputClassName} />
            </div>
          </div>
        </section>

        <section className="space-y-4 border-t border-neutral-100 pt-5">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">Guests</h2>
            <p className="mt-1 text-sm text-neutral-500">Add the number of adults and children in the booking.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="manual-adults" className={labelClassName}>Adults <span className="text-red-600">*</span></label>
              <input id="manual-adults" type="number" min={0} max={30} required value={adults} onChange={(event) => setAdults(Number(event.target.value))} className={inputClassName} />
            </div>
            <div>
              <label htmlFor="manual-children" className={labelClassName}>Children</label>
              <input id="manual-children" type="number" min={0} max={30} value={children} onChange={(event) => setChildren(Number(event.target.value))} className={inputClassName} />
            </div>
            <div className="flex min-h-11 items-center justify-between rounded-lg bg-neutral-50 px-3 text-sm">
              <span className="text-neutral-600">Estimated total</span>
              <strong className="tabular-nums text-neutral-900">{formatRwf(totalPrice)}</strong>
            </div>
          </div>
          <p className="text-xs text-neutral-500">{totalGuests} {totalGuests === 1 ? "guest" : "guests"}. Children are priced at 75% of the adult rate.</p>
        </section>

        <section className="space-y-4 border-t border-neutral-100 pt-5">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">Lead guest</h2>
            <p className="mt-1 text-sm text-neutral-500">Provide the primary guest’s contact details.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="manual-name" className={labelClassName}>Full name <span className="text-red-600">*</span></label>
              <input id="manual-name" autoComplete="name" required value={fullName} onChange={(event) => setFullName(event.target.value)} className={inputClassName} />
            </div>
            <div>
              <label htmlFor="manual-email" className={labelClassName}>Email address <span className="text-neutral-400">(optional)</span></label>
              <input id="manual-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className={inputClassName} />
            </div>
            <div>
              <label htmlFor="manual-phone" className={labelClassName}>Phone / WhatsApp <span className="text-red-600">*</span></label>
              <input id="manual-phone" type="tel" autoComplete="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} className={inputClassName} />
            </div>
            <div>
              <label htmlFor="manual-nationality" className={labelClassName}>Nationality</label>
              <input id="manual-nationality" autoComplete="country-name" value={nationality} onChange={(event) => setNationality(event.target.value)} className={inputClassName} />
            </div>
            <div>
              <label htmlFor="manual-language" className={labelClassName}>Preferred language</label>
              <select id="manual-language" value={preferredLanguage} onChange={(event) => setPreferredLanguage(event.target.value)} className={inputClassName}>
                <option>English</option><option>Spanish</option><option>French</option><option>Other</option>
              </select>
            </div>
            {preferredLanguage === "Other" && (
              <div className="sm:col-span-2">
                <label htmlFor="manual-language-other" className={labelClassName}>Specify language <span className="text-red-600">*</span></label>
                <input id="manual-language-other" required value={preferredLanguageOther} onChange={(event) => setPreferredLanguageOther(event.target.value)} className={inputClassName} />
              </div>
            )}
          </div>
        </section>

        <section className="space-y-4 border-t border-neutral-100 pt-5">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">Booking details</h2>
            <p className="mt-1 text-sm text-neutral-500">Record the reservation status and any relevant notes.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="manual-status" className={labelClassName}>Booking status</label>
              <select id="manual-status" value={status} onChange={(event) => setStatus(event.target.value as BookingStatus)} className={inputClassName}>
                <option value="confirmed">Confirmed</option>
                <option value="provisionally_held">Provisional</option>
              </select>
            </div>
            <div>
              <label htmlFor="manual-payment" className={labelClassName}>Payment status</label>
              <select id="manual-payment" value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value as PaymentStatus)} className={inputClassName}>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="deposit_paid">Deposit paid</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="manual-requests" className={labelClassName}>Additional information / special requests</label>
              <textarea id="manual-requests" rows={3} value={specialRequests} onChange={(event) => setSpecialRequests(event.target.value)} placeholder="Questions, access needs, or other details for the team" className={`${inputClassName} min-h-24 py-2.5`} />
            </div>
          </div>
        </section>

        <div className="flex flex-col-reverse gap-2 border-t border-neutral-100 pt-5 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => router.push("/admin/bookings")} className="min-h-11 rounded-lg px-4 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900">Cancel</button>
          <button type="submit" disabled={saving || loadingExperiences || experiences.length === 0} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-800 px-5 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60">
            {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? "Saving booking…" : "Create booking"}
          </button>
        </div>
      </form>
    </div>
  );
}
