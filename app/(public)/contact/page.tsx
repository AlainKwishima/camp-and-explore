import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

const mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
  "Camp & Explore Kigali Base Pavilion, Mount Jali Road, Jali Sector, Gasabo District, Kigali, Rwanda"
)}&output=embed`;

export const metadata = {
  title: "Contact Us | Camp & Explore Kigali",
  description: "Contact Camp & Explore Kigali about bookings, group visits, and partnerships.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-sm font-bold uppercase tracking-wider text-brand-primary">Camp & Explore Kigali</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">Contact us</h1>
        <p className="mt-4 text-base leading-7 text-neutral-600">
          Have a question about an experience, planning a group visit, or interested in a partnership? Get in touch with our team.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <a href="tel:+250788621474" className="rounded-xl border border-neutral-200 p-5 transition-colors hover:border-brand-primary/50 hover:bg-neutral-50">
          <Phone className="h-5 w-5 text-brand-primary" aria-hidden="true" />
          <h2 className="mt-3 font-bold text-neutral-900">Call or WhatsApp</h2>
          <p className="mt-1 text-sm text-neutral-600">+250 788 621 474</p>
        </a>
        <a href="mailto:campexp18@gmail.com?subject=Group%20and%20partnership%20inquiry" className="rounded-xl border border-neutral-200 p-5 transition-colors hover:border-brand-primary/50 hover:bg-neutral-50">
          <Mail className="h-5 w-5 text-brand-primary" aria-hidden="true" />
          <h2 className="mt-3 font-bold text-neutral-900">Email our team</h2>
          <p className="mt-1 break-words text-sm text-neutral-600">campexp18@gmail.com</p>
        </a>
      </div>

      <section className="mt-10 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm" aria-labelledby="contact-location-heading">
        <div className="flex items-start gap-3 p-5">
          <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" aria-hidden="true" />
          <div>
            <h2 id="contact-location-heading" className="font-bold text-neutral-900">Visit us</h2>
            <p className="mt-1 text-sm text-neutral-600">Mount Jali Road, Jali Sector, Gasabo District, Kigali, Rwanda</p>
          </div>
        </div>
        <iframe
          title="Map showing Camp & Explore Kigali"
          src={mapUrl}
          className="h-64 w-full border-0 sm:h-80"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </section>

      <Link href="/" className="mt-8 inline-flex text-sm font-semibold text-brand-primary hover:text-brand-hover">
        Back to experiences
      </Link>
    </div>
  );
}
