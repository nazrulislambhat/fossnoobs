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

export const ArrowUp = ({ className = "h-4 w-4" }: P) => (
  <svg {...base(className)} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M8 14V3M4 7l4-4 4 4" />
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

export const ChevronDown = ({ className = "h-4 w-4" }: P) => (
  <svg {...base(className)} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M4 6l4 4 4-4" />
  </svg>
);

export const ChevronRight = ({ className = "h-3.5 w-3.5" }: P) => (
  <svg {...base(className)} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M6 4l4 4-4 4" />
  </svg>
);

export const SunIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base(className)} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
    <circle cx="10" cy="10" r="3.5" />
    <path d="M10 1.75v2M10 16.25v2M1.75 10h2M16.25 10h2M4.17 4.17l1.41 1.41M14.42 14.42l1.41 1.41M4.17 15.83l1.41-1.41M14.42 5.58l1.41-1.41" />
  </svg>
);

export const MoonIcon = ({ className = "h-5 w-5" }: P) => (
  <svg {...base(className)} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M16.5 12.2A7 7 0 0 1 7.8 3.5a7 7 0 1 0 8.7 8.7z" />
  </svg>
);

export const CopyIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base(className)} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
    <rect x="5" y="5" width="9" height="9" rx="1.5" />
    <path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5" />
  </svg>
);

export const CheckIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base(className)} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M3 8.5l3 3 7-7" />
  </svg>
);

export const LinkIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base(className)} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M6.5 9.5l3-3M7 4.5l1-1a3 3 0 0 1 4.24 4.24l-1 1M9 11.5l-1 1A3 3 0 0 1 3.76 8.26l1-1" />
  </svg>
);

export const ShareIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base(className)} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M8 2v8M5 5l3-3 3 3M3 9v4h10V9" />
  </svg>
);

export const RssIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base(className)} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M3 3a10 10 0 0 1 10 10M3 7a6 6 0 0 1 6 6" />
    <circle cx="3.75" cy="12.25" r="1.25" fill="currentColor" stroke="none" />
  </svg>
);

export const LinkedInIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base(className)} viewBox="0 0 24 24" fill="currentColor">
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.06c.53-1 1.83-2 3.77-2 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.1c0-1.22-.02-2.79-1.7-2.79-1.7 0-1.96 1.33-1.96 2.7V21h-4z" />
  </svg>
);

export const RedditIcon = ({ className = "h-4 w-4" }: P) => (
  <svg {...base(className)} viewBox="0 0 24 24" fill="currentColor">
    <path d="M22 12.1a2.2 2.2 0 0 0-3.73-1.58 10.7 10.7 0 0 0-5.6-1.77l.95-4.48 3.12.66a1.56 1.56 0 1 0 .16-.78l-3.48-.74a.4.4 0 0 0-.47.3l-1.06 5a10.7 10.7 0 0 0-5.67 1.77A2.2 2.2 0 1 0 3.8 14.1a4.3 4.3 0 0 0-.05.66c0 3.36 3.9 6.08 8.73 6.08s8.73-2.72 8.73-6.08a4.3 4.3 0 0 0-.05-.65A2.2 2.2 0 0 0 22 12.1zM7.5 13.6a1.56 1.56 0 1 1 3.12 0 1.56 1.56 0 0 1-3.12 0zm8.7 4.13c-1.06 1.06-3.1 1.14-3.7 1.14s-2.64-.08-3.7-1.14a.4.4 0 0 1 .57-.57c.67.67 2.1.9 3.13.9s2.46-.23 3.13-.9a.4.4 0 0 1 .57.57zm-.3-2.57a1.56 1.56 0 1 1 0-3.12 1.56 1.56 0 0 1 0 3.12z" />
  </svg>
);

export const socialLinks = [
  { key: "youtube", label: "YouTube", Icon: YouTubeIcon },
  { key: "x", label: "X", Icon: XIcon },
  { key: "instagram", label: "Instagram", Icon: InstagramIcon },
] as const;
