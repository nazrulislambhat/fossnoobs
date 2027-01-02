// Browser-safe helpers and types (no node:fs), shared by server and client components.
export type Level = "beginner" | "intermediate" | "advanced";

export const levels: Record<Level, { label: string; dots: number; blurb: string }> = {
  beginner: { label: "Beginner", dots: 1, blurb: "No Linux experience needed." },
  intermediate: { label: "Intermediate", dots: 2, blurb: "You're comfortable with the terminal and installing packages." },
  advanced: { label: "Advanced", dots: 3, blurb: "You know your way around system configuration." },
};
export type Verdict = "works" | "works-with-fix" | "broken";

export type TestedOn = { distro: string; version: string; verdict: Verdict };

export type PostMeta = {
  slug: string;
  title: string;
  deck: string;
  date: string;
  section: string; // one of the six sections in lib/site.ts
  level?: Level;
  tags: string[];
  verdict?: Verdict;
  testedOn: TestedOn[];
  ciUrl?: string;
  image?: string;
  /** Original cover for og:image and social (the site may show a blog-only version in `image`). */
  social?: string;
  imageAlt?: string;
  /** Portrait (4:5) version of the cover, when one exists (the Instagram render). */
  portrait?: string;
  /** srcset strings for responsive images (set at build time by lib/images.ts). */
  imageSet?: string;
  portraitSet?: string;
  reviewerNote?: string;
  /** Sponsored or guest post; absent for regular posts. */
  partnership?: Partnership;
  draft: boolean;
  readingMinutes: number;
};

/** A sponsored post (paid for by `name`) or a guest post (written by `name`). */
export type Partnership = {
  type: "sponsored" | "guest";
  name: string;
  url?: string;
  /** Sponsored: custom disclosure wording. Guest: a short bio. */
  note?: string;
};

export const PARTNER_LABEL: Record<Partnership["type"], string> = { sponsored: "Sponsored", guest: "Guest post" };

export function formatDate(iso: string) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
