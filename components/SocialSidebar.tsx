import Link from "next/link";
import social from "@/data/social.json";
import { formatDate } from "@/lib/format";

/*
 * Sidebar for articles and pages: Instagram, X and YouTube widgets.
 * Static on purpose: no third-party embed scripts (fast pages, no tracking, no consent banner).
 * Content comes from data/social.json, which the social poster task updates after each post.
 * Follower counts come from data/social.json (countsUpdated); update them there.
 */

type Video = { id: string; title: string; date?: string };
type Post = { image?: string; alt?: string; text?: string; href: string; date: string };

const fmt = (n: number) => new Intl.NumberFormat("en-GB", { notation: "compact", maximumFractionDigits: 1 }).format(n);

type Platform = "instagram" | "x" | "youtube";

/* Platform logos in their own brand colours (inline SVG: no requests). */
const PLATFORM: Record<Platform, { name: string; button: string; badge: React.ReactNode }> = {
  instagram: {
    name: "Instagram",
    // Solid magenta for the button (white text passes AA); the full gradient is on the logo.
    button: "bg-[#C13584] hover:bg-[#9e2b6c] border-transparent text-white",
    badge: (
      <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden="true">
        <defs>
          <radialGradient id="ig-grad" cx="0.3" cy="1.07" r="1.2">
            <stop offset="0" stopColor="#FDF497" />
            <stop offset="0.08" stopColor="#FDF497" />
            <stop offset="0.45" stopColor="#FD5949" />
            <stop offset="0.6" stopColor="#D6249F" />
            <stop offset="0.9" stopColor="#285AEB" />
          </radialGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill="url(#ig-grad)" />
        <rect x="9" y="9" width="22" height="22" rx="6.5" fill="none" stroke="#fff" strokeWidth="2.6" />
        <circle cx="20" cy="20" r="5.4" fill="none" stroke="#fff" strokeWidth="2.6" />
        <circle cx="26.6" cy="13.4" r="1.6" fill="#fff" />
      </svg>
    ),
  },
  x: {
    name: "X",
    button: "bg-black hover:bg-[#333] border-transparent text-white dark:bg-white dark:text-black dark:hover:bg-[#ddd]",
    badge: (
      <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden="true">
        <rect width="40" height="40" rx="10" fill="#000" />
        <path fill="#fff" d="M26.2 10h3.3l-7.2 8.2 8.5 11.2h-6.6l-5.2-6.8-5.9 6.8H9.8l7.7-8.8L9.4 10h6.8l4.7 6.2zm-1.2 17.4h1.8L15.1 11.9h-2z" />
      </svg>
    ),
  },
  youtube: {
    name: "YouTube",
    // YouTube red darkened slightly so white button text passes AA.
    button: "bg-[#CC0000] hover:bg-[#a30000] border-transparent text-white",
    badge: (
      <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden="true">
        <rect width="40" height="40" rx="10" fill="#FF0000" />
        <path fill="#fff" d="M16 13.5v13l11-6.5z" />
      </svg>
    ),
  },
};

/** Widget header: platform logo, name and handle, then the follower count. */
function Profile({ platform, handle, url, count, countLabel, cta }: { platform: Platform; handle: string; url: string; count: number | null; countLabel: string; cta: string }) {
  const p = PLATFORM[platform];
  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3">
        <a href={url} target="_blank" rel="me noopener" className="shrink-0 rounded-[10px] transition-transform duration-250 ease-out hover:-rotate-6 hover:scale-110" aria-label={`FossNoobs on ${p.name}`}>{p.badge}</a>
        <div className="min-w-0 flex-1">
          <p className="font-semibold leading-tight">{p.name}</p>
          <p className="truncate text-caption text-fg-muted">@{handle}</p>
        </div>
        {count != null && (
          <p className="text-right leading-none">
            {count > 0 ? (
              <>
                <span className="block font-display text-h3 font-semibold text-fg">{fmt(count)}</span>
                <span className="text-caption text-fg-muted">{count === 1 ? countLabel.replace(/s$/, "") : countLabel}</span>
              </>
            ) : (
              <span className="text-caption text-fg-muted">New account</span>
            )}
          </p>
        )}
      </div>
      <a href={url} target="_blank" rel="me noopener" className={`btn btn-sm w-full ${p.button}`} aria-label={`${cta} FossNoobs on ${p.name}`}>
        {count === 0 ? `Be our first ${platform === "youtube" ? "subscriber" : "follower"}` : `${cta} @${handle}`}
      </a>
    </div>
  );
}

/** FossNoobs avatar (the penguin head), used on post previews. */
function Avatar({ size = 24 }: { size?: number }) {
  return (
    <span className="flex shrink-0 items-center justify-center rounded-full bg-coffee" style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon-192.png" alt="" className="h-full w-full rounded-full" />
    </span>
  );
}

function Widget({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="panel p-5">
      {children}
    </section>
  );
}

export function SocialSidebar() {
  const ig = social.instagram;
  const x = social.x;
  const yt = social.youtube;
  const videos = yt.videos as unknown as Video[];
  const igPosts = (ig.posts as Post[]).slice(0, 6);
  const xPosts = (x.posts as Post[]).slice(0, 2);

  return (
    <aside aria-label="FossNoobs on social media" className="grid content-start gap-6">
      <Widget title="Instagram">
        <Profile platform="instagram" handle={ig.handle} url={ig.url} count={ig.followers} countLabel="followers" cta="Follow" />
        {igPosts.length > 0 && (
          <ul className="mt-5 grid grid-cols-3 gap-1.5">
            {igPosts.map((p) => (
              <li key={p.image}>
                <a href={ig.url} target="_blank" rel="noopener" aria-label={`${p.alt ?? "Post"} (on Instagram)`} className="group block aspect-[4/5] overflow-hidden rounded-control bg-surface-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} srcSet={p.image ? `${p.image.replace(/\.jpe?g$/, "-640.webp")} 640w, ${p.image} 2160w` : undefined} sizes="120px" alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </Widget>

      <Widget title="X">
        <Profile platform="x" handle={x.handle} url={x.url} count={x.followers} countLabel="followers" cta="Follow" />
        {xPosts.length > 0 && (
          <ul className="mt-5 grid gap-3">
            {xPosts.map((p) => (
              <li key={p.date + p.href} className="relative rounded-control border border-border p-4 transition-[background-color,transform,box-shadow] duration-250 hover:-translate-y-0.5 hover:bg-surface-2 hover:shadow-md">
                <div className="flex items-center gap-2 text-caption text-fg-muted">
                  <Avatar size={24} />
                  <span className="font-medium text-fg">FossNoobs</span>
                  <span>·</span>
                  <time dateTime={p.date}>{formatDate(p.date)}</time>
                </div>
                <p className="mt-3 whitespace-pre-line text-small">{p.text}</p>
                <Link href={p.href} className="mt-3 inline-block text-small font-semibold text-link after:absolute after:inset-0 hover:text-link-hover">
                  Read the post →
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Widget>

      <Widget title="YouTube">
        <Profile platform="youtube" handle={yt.handle} url={`${yt.url}?sub_confirmation=1`} count={yt.subscribers} countLabel="subscribers" cta="Subscribe" />
        {videos.length > 0 ? (
          <ul className="mt-5 grid gap-3">
            {videos.slice(0, 2).map((v) => (
              <li key={v.id}>
                <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener" className="group block">
                  <span className="relative block aspect-video overflow-hidden rounded-control bg-coffee shadow-md">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                    <span aria-hidden="true" className="absolute inset-0 m-auto flex h-11 w-11 items-center justify-center rounded-full bg-orange text-coffee shadow-glow transition-transform duration-250 group-hover:scale-110">▶</span>
                  </span>
                  <span className="mt-2 block text-small group-hover:text-link">{v.title}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-small text-fg-muted">{yt.blurb}</p>
        )}
      </Widget>
    </aside>
  );
}
