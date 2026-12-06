/* Small inline icons (no icon font, no external requests). All decorative: pair them with visible text or an aria-label. */

type P = { className?: string };
const base = (className = "h-4 w-4") => ({ className, "aria-hidden": true as const, focusable: "false" as const });

export const CalendarIcon = ({ className = "h-3.5 w-3.5" }: P) => (
  <svg {...base(className)} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
    <rect x="2" y="3" width="12" height="11" />
    <path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3" />
  </svg>
);

export const ClockIcon = ({ className = "h-3.5 w-3.5" }: P) => (
  <svg {...base(className)} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
    <circle cx="8" cy="8" r="6" />
    <path d="M8 4.5V8l2.5 1.5" />
  </svg>
);

export const ArrowRight = ({ className = "h-4 w-4" }: P) => (
  <svg {...base(className)} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M2 8h11M9 4l4 4-4 4" />
  </svg>
);

export const ArrowLeft = ({ className = "h-4 w-4" }: P) => (
  <svg {...base(className)} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M14 8H3M7 4L3 8l4 4" />
  </svg>
);

export const ArrowUpRight = ({ className = "h-3.5 w-3.5" }: P) => (
  <svg {...base(className)} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
  </svg>
);

export const SearchIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base(className)} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="7" cy="7" r="5.25" />
    <path d="M11 11l3.5 3.5" />
  </svg>
);

export const MenuIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base(className)} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M3 6h14M3 10h14M3 14h14" />
  </svg>
);

export const CloseIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base(className)} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M5 5l10 10M15 5L5 15" />
  </svg>
);

export const XIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base(className)} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2z" />
  </svg>
);

export const InstagramIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base(className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
  </svg>
);

export const YouTubeIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base(className)} viewBox="0 0 24 24" fill="currentColor">
    <path d="M22.5 7.2a2.8 2.8 0 0 0-2-2C18.8 4.7 12 4.7 12 4.7s-6.8 0-8.5.5a2.8 2.8 0 0 0-2 2C1 8.9 1 12 1 12s0 3.1.5 4.8a2.8 2.8 0 0 0 2 2c1.7.5 8.5.5 8.5.5s6.8 0 8.5-.5a2.8 2.8 0 0 0 2-2c.5-1.7.5-4.8.5-4.8s0-3.1-.5-4.8zM9.8 15.1V8.9l5.7 3.1-5.7 3.1z" />
  </svg>
);

export const socialLinks = [
  { key: "youtube", label: "YouTube", Icon: YouTubeIcon },
  { key: "x", label: "X", Icon: XIcon },
  { key: "instagram", label: "Instagram", Icon: InstagramIcon },
] as const;
