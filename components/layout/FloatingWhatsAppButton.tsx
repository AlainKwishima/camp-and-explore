const whatsappUrl = `https://wa.me/250788621474?text=${encodeURIComponent(
  "Hello Camp & Explore Kigali, I have a question about your activities."
)}`;

export function FloatingWhatsAppButton() {
  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Message Camp & Explore Kigali on WhatsApp"
      title="Message us on WhatsApp"
      className="group fixed bottom-24 right-4 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#128c55] text-white shadow-[0_6px_18px_rgba(0,84,49,0.22)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#0a7545] hover:shadow-[0_10px_24px_rgba(0,84,49,0.26)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#128c55]/25 sm:bottom-7 sm:right-7"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 32 32"
        className="h-[26px] w-[26px] fill-current"
      >
        <path d="M16.03 3.2c-7.03 0-12.75 5.7-12.75 12.72 0 2.25.6 4.44 1.74 6.36L3.17 28.8l6.68-1.75a12.8 12.8 0 0 0 6.18 1.58h.01c7.02 0 12.74-5.71 12.74-12.73a12.66 12.66 0 0 0-3.74-9.02 12.66 12.66 0 0 0-9.01-3.68Zm0 23.27h-.01a10.6 10.6 0 0 1-5.4-1.48l-.39-.23-3.96 1.04 1.06-3.86-.25-.4a10.55 10.55 0 0 1-1.63-5.62c0-5.83 4.75-10.57 10.59-10.57 2.82 0 5.47 1.1 7.46 3.1a10.5 10.5 0 0 1 3.1 7.47c0 5.84-4.75 10.59-10.57 10.59Zm5.81-7.92c-.32-.16-1.87-.92-2.16-1.03-.29-.1-.5-.16-.72.16-.21.32-.82 1.03-1 1.24-.19.22-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.6-.95-.84-1.59-1.88-1.77-2.2-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.55.16-.19.21-.32.32-.54.1-.21.05-.4-.03-.55-.08-.16-.72-1.72-.98-2.35-.26-.62-.53-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.1-1.12 2.67s1.15 3.1 1.31 3.31c.16.22 2.26 3.45 5.47 4.83.76.33 1.36.53 1.83.67.77.24 1.46.2 2.02.12.62-.1 1.87-.76 2.13-1.5.27-.73.27-1.36.19-1.5-.08-.13-.29-.21-.61-.37Z" />
      </svg>
      <span className="pointer-events-none absolute right-[calc(100%+10px)] whitespace-nowrap rounded-md bg-neutral-900 px-2.5 py-1.5 text-xs font-semibold text-white opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        Message us
      </span>
    </a>
  );
}
