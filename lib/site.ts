export const site = {
  name: "FOSSNOOBS",
  nameInline: "FossNoobs",
  tagline: "Linux, tested this week.",
  description:
    "Linux news, retests and shootouts where every command was run in a clean environment and the logs are public.",
  url: "https://fossnoobs.com",
  reviewer: "the StackNothing team",
  owner: "StackNothing",
  ownerUrl: "https://stacknothing.com",
  country: "India",
  email: "hello@fossnoobs.com",
  social: {
    x: "https://x.com/fossnoobs",
    instagram: "https://www.instagram.com/fossnoobs",
    youtube: "https://www.youtube.com/@fossnoobs",
  },
};

export type Category = {
  slug: string;
  label: string;
  kind: "format" | "topic";
  blurb: string;
};

export const categories: Category[] = [
  { slug: "release-diff", label: "Release Diff", kind: "format", blurb: "New releases installed in a clean container, and what actually changed." },
  { slug: "retest", label: "Retest", kind: "format", blurb: "Popular tutorials re-run on current distros: works, works with a fix, or broken." },
  { slug: "shootout", label: "Shootout", kind: "format", blurb: "Tools timed side by side in identical containers." },
  { slug: "what-broke", label: "What Broke", kind: "format", blurb: "The week's failures and fixes in one roundup." },
  { slug: "still-works", label: "Still Works", kind: "format", blurb: "Popular commands re-checked every week across distros." },
  { slug: "command-line", label: "Command Line", kind: "topic", blurb: "Shell tools and everyday commands." },
  { slug: "homelab", label: "Homelab", kind: "topic", blurb: "Self-hosting, containers and servers at home." },
  { slug: "open-source-apps", label: "Open Source Apps", kind: "topic", blurb: "Open-source apps worth installing, checked on real distros." },
];

export const categoryBySlug = (slug: string) => categories.find((c) => c.slug === slug);
