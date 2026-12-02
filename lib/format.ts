// Browser-safe helpers and types (no node:fs), shared by server and client components.
export type Verdict = "works" | "works-with-fix" | "broken";

export type TestedOn = { distro: string; version: string; verdict: Verdict };

export type PostMeta = {
  slug: string;
  title: string;
  deck: string;
  date: string;
  format: string;
  topics: string[];
  verdict?: Verdict;
  testedOn: TestedOn[];
  ciUrl?: string;
  image?: string;
  imageAlt?: string;
  reviewerNote?: string;
  draft: boolean;
  readingMinutes: number;
};

export function formatDate(iso: string) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
