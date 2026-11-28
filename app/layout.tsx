import type { Metadata } from "next";
import localFont from "next/font/local";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const aeonik = localFont({
  src: [
    {
      path: "../public/fonts/AeonikV-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/AeonikV-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../public/fonts/AeonikV-Bold.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "../public/fonts/AeonikV-Black.woff2",
      weight: "900",
      style: "normal",
    },
  ],
  variable: "--font-aeonik",
  display: "swap",
  fallback: ["-apple-system", "BlinkMacSystemFont", "Helvetica Neue", "Arial", "sans-serif"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.campandexplorekigali.com"),
  title: "Camp & Explore Kigali | Mount Jali Outdoor Adventures & Cultural Experiences in Rwanda",
  description:
    "Discover authentic Rwandan cultural experiences, agro-tourism workshops, and guided Mount Jali outdoor adventures in Kigali, Rwanda. Book flexible tours with free cancellation.",
  keywords: [
    "Camp & Explore Kigali",
    "Mount Jali hiking",
    "Kigali tours",
    "Rwanda cultural experiences",
    "Kigali outdoor adventures",
    "agro-tourism Rwanda",
    "traditional Rwandan cuisine",
    "banana beer brewing",
  ],
  authors: [{ name: "Camp & Explore Kigali" }],
  icons: {
    icon: [
      { url: "/images/logo.jpg" },
      { url: "/images/logo.jpg", sizes: "32x32", type: "image/jpeg" },
      { url: "/images/logo.jpg", sizes: "192x192", type: "image/jpeg" },
    ],
    shortcut: "/images/logo.jpg",
    apple: "/images/logo.jpg",
  },
  openGraph: {
    title: "Camp & Explore Kigali | Culture & Nature in Rwanda",
    description:
      "Guided mountain hikes, traditional cuisine, agro-tourism, and outdoor camping at Mount Jali, Kigali, Rwanda.",
    url: "https://www.campandexplorekigali.com",
    siteName: "Camp & Explore Kigali",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={aeonik.variable}>
      <body className={`${plusJakartaSans.variable} antialiased font-sans text-neutral-900 bg-white selection:bg-brand-light selection:text-brand-dark min-h-screen`}>
        {children}
      </body>
    </html>
  );
}
