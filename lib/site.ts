export const site = {
  name: "FOSSNOOBS",
  nameInline: "FossNoobs",
  tagline: "Linux, tested this week.",
  description:
    "Linux news, retests and shootouts where every command was run in a clean environment and the logs are public.",
  url: "https://fossnoobs.com",
  reviewer: "Nazrul Islam",
  owner: "StackNothing LLC",
  social: {
    x: "https://x.com/fossnoobs",
    instagram: "https://www.instagram.com/fossnoobs",
    youtube: "https://www.youtube.com/@fossnoobs",
  },
};

/** Pill colour pairs. Text colour is chosen so every pill passes WCAG AA. */
export const pillStyles = {
  yellow: "bg-yellow text-black",
  blue: "bg-blue text-white",
  orange: "bg-orange text-black",
  maroon: "bg-maroon text-white",
  forest: "bg-forest text-white",
  navy: "bg-navy text-white",
  sky: "bg-sky text-black",
  moss: "bg-moss text-black",
  red: "bg-red text-black",
  outline: "border-[1.5px] border-black text-black",
} as const;

export type PillColor = keyof typeof pillStyles;

export type Category = {
  slug: string;
  label: string;
  color: PillColor;
  kind: "format" | "topic";
  blurb: string;
};

export const categories: Category[] = [
  { slug: "release-diff", label: "Release Diff", color: "yellow", kind: "format", blurb: "New releases installed in a clean container, and what actually changed." },
  { slug: "retest", label: "Retest", color: "blue", kind: "format", blurb: "Popular tutorials re-run on current distros: works, works with a fix, or dead." },
  { slug: "shootout", label: "Shootout", color: "orange", kind: "format", blurb: "Tools timed side by side in identical containers." },
  { slug: "what-broke", label: "What Broke", color: "maroon", kind: "format", blurb: "The week's failures and fixes in one roundup." },
  { slug: "still-works", label: "Still Works", color: "forest", kind: "format", blurb: "Popular commands re-checked every week across distros." },
  { slug: "command-line", label: "Command Line", color: "sky", kind: "topic", blurb: "Shell tools and everyday commands." },
  { slug: "homelab", label: "Homelab", color: "navy", kind: "topic", blurb: "Self-hosting, containers and servers at home." },
  { slug: "open-source-apps", label: "Open Source Apps", color: "moss", kind: "topic", blurb: "Open-source apps worth installing, checked on real distros." },
];

export const categoryBySlug = (slug: string) => categories.find((c) => c.slug === slug);
