# Camp & Explorer

> **Culture & Nature Experience Platform**  
> Mount Jali, Jali Sector, Gasabo District, Kigali, Rwanda

A high-performance, modern travel and tours discovery platform built with **Next.js 15+ (App Router)**, **TypeScript**, **React 19**, and **Tailwind CSS**.

---

## Features

- **Mount Jali Experiences Catalog (`/`)**:
  - Live header search with real-time client-side activity filtering.
  - Responsive image-led activity cards for the current public catalog.

- **Protected Admin Panel (`/admin`)**:
  - Supabase email/password sign-in with a server-side admin email allowlist.
  - Bookings, departures, and guests tables on desktop with compact card layouts on smaller screens.

- **Interactive Experience Detail Page (`/tours/mount-jali-hiking`)**:
  - **Photo Gallery & Lightbox**: 5-photo responsive mosaic with full-screen lightbox modal carousel supporting keyboard shortcuts (`←`, `→`, `Esc`) and thumbnail strip.
  - **Sticky Navigation Tabs**: Top scroll-spy navigation smoothly anchoring across *Overview*, *What's Included*, *Itinerary*, *Location*, *Reviews*, and *FAQs*.
  - **Interactive Booking Widget & Special Requests Flow**:
    - Preset calendar date picker.
    - Guest incrementer (Adults & Children with automatic 25% discount).
    - Optional **Additional Information / Special Requests** field for guest questions and booking details.
    - Real-time dynamic total price calculation and persistent booking registration (`localStorage`).
  - **Itinerary Timeline**: Sequential accordion stops with admission indicators and expandable details.
  - **Traveler Reviews & Breakdown**: Score cards, 5-star distribution histograms, keyword search, and verified traveler filters.
  - **Mobile Sticky Bottom Bar**: Pinned booking CTA with safe-area insets.

- **Design System & Typography**:
  - **Aeonik** brand typeface integrated across all weights (Regular 400, Medium 500, Bold 700, Black 900) with geometric neo-grotesque sans-serif fallbacks.
  - Authentic color palette, shadows, badges, and layout tokens.

---

## Tech Stack

- **Framework**: [Next.js 15 (App Router)](https://nextjs.org/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **UI & Styling**: [React 19](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Fonts**: Local Aeonik (`.woff2`) via `next/font/local` and `@font-face`

---

## Getting Started

### 1. Clone & Install
```bash
git clone https://github.com/AlainKwishima/camp-and-explore.git
cd camp-and-explore
npm install
```

### Configure Admin Sign-in

Copy `.env.example` to `.env.local` and set the Supabase project URL, publishable key, and comma-separated `ADMIN_ALLOWED_EMAILS`. Invite each reachable team email from Supabase Dashboard → Authentication → Users. The invitee sets their own password through Supabase’s email flow; this app does not expose public sign-up.

### Supabase Operating Data

The committed migrations in `supabase/migrations` create the shared experience catalog, booking records, admin email allowlist, RLS rules, and public experience image storage. They have been applied to the connected Supabase project. For a new project, apply the migrations in filename order with the Supabase CLI or SQL editor.

After the first admin email is chosen, add it to the project allowlist from the Supabase SQL editor:

```sql
insert into public.admin_allowlist (email) values (lower('admin@example.com'))
on conflict (email) do update set active = true;
```

The same email must be in `ADMIN_ALLOWED_EMAILS` for the deployed app. Public booking submissions are stored in Supabase and the database calculates their RWF amount from the current activity price. Admin booking, guest, departure, analytics, and catalog screens read the shared database; experience photos use the `experience-images` Storage bucket. Demo bookings are not imported as real guest records.

### 2. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (or port 3001 if port 3000 is occupied) in your browser.

### 3. Production Build
```bash
npm run build
npm start
```

---

## License

MIT © [Alain Kwishima](https://github.com/AlainKwishima)
