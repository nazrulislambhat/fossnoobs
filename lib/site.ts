export const site = {
  name: "FOSSNOOBS",
  nameInline: "FossNoobs",
  tagline: "From Noob to Root.",
  description:
    "Linux news, guides, distro reviews and open-source apps for every level, from your first install to the kernel.",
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
  blurb: string;
};

/** The six sections of the blog. Every post belongs to one. */
export const categories: Category[] = [
  { slug: "start-here", label: "Start Here", blurb: "New to Linux? Switching from Windows or macOS, choosing a first distro, and the terminal without fear." },
  { slug: "news", label: "News", blurb: "Distro releases, kernel and desktop updates: what changed and whether to upgrade." },
  { slug: "guides", label: "Guides", blurb: "How-tos for every level, each marked Beginner, Intermediate or Advanced. Guides with commands are tested." },
  { slug: "distros", label: "Distros", blurb: "Distribution reviews and comparisons to help you pick, and switch." },
  { slug: "apps", label: "Apps", blurb: "Open-source apps worth installing, and alternatives to the software you use now." },
  { slug: "deep-dives", label: "Deep Dives", blurb: "How Linux actually works: the boot process, systemd, filesystems and more." },
];

export const categoryBySlug = (slug: string) => categories.find((c) => c.slug === slug);
