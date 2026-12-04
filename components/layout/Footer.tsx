import React from "react";
import Link from "next/link";
import { toursList } from "@/data/tours";

export function Footer() {
  return (
    <footer className="bg-neutral-900 text-neutral-300 mt-auto border-t border-neutral-800">
      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Camp & Explore Kigali</h3>
            <p className="text-xs text-neutral-400 leading-relaxed mb-3">
              Outdoor, creative, and evening experiences on Mount Jali, overlooking Kigali.
            </p>
            <div className="text-xs text-neutral-400 space-y-1">
              <p className="text-white font-medium">Mount Jali, Jali–Gasabo</p>
              <p>Kigali, Rwanda</p>
            </div>
          </div>

          <div>
            <h3 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Our Experiences</h3>
            <ul className="space-y-2.5 text-xs text-neutral-400">
              {toursList.map((tour) => (
                <li key={tour.slug}>
                  <Link href={`/tours/${tour.slug}`} className="hover:text-white transition-colors">
                    {tour.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Contact & Inquiries</h3>
            <ul className="space-y-2.5 text-xs text-neutral-400">
              <li>
                <span className="text-neutral-500 block text-[11px]">WhatsApp & Phone</span>
                <a href="tel:+250788621474" className="hover:text-white transition-colors font-mono">+250 788 621 474</a>
              </li>
              <li>
                <span className="text-neutral-500 block text-[11px]">Alternative Line</span>
                <a href="tel:+250728421419" className="hover:text-white transition-colors font-mono">+250 728 421 419</a>
              </li>
              <li>
                <span className="text-neutral-500 block text-[11px]">Email Inquiries</span>
                <a href="mailto:campexp18@gmail.com" className="hover:text-white transition-colors">campexp18@gmail.com</a>
              </li>
              <li>
                <span className="text-neutral-500 block text-[11px]">Official Website</span>
                <a href="https://www.campandexplorekigali.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">www.campandexplorekigali.com</a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Hotels & Partnerships</h3>
            <p className="text-xs text-neutral-400 leading-relaxed mb-3">
              For group visits, school outings, or partnership inquiries, contact our team directly.
            </p>
            <a
              href="mailto:campexp18@gmail.com?subject=Group%20and%20partnership%20inquiry"
              className="text-xs font-semibold text-white underline decoration-neutral-600 underline-offset-4 hover:decoration-white transition-colors"
            >
              Contact our team
            </a>
          </div>
        </div>

        {/* Bottom Disclaimer */}
        <div className="mt-12 pt-8 border-t border-neutral-800 text-xs text-neutral-500 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <p>© 2026 Camp & Explore Kigali. All rights reserved. Jali–Gasabo, Kigali, Rwanda.</p>
          <div className="flex items-center space-x-4">
            <p>Culture & Nature Experience Platform • Built with Next.js & React</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
