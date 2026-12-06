import Link from "next/link";
import social from "@/data/social.json";
import { formatDate } from "@/lib/format";

/*
 * Sidebar for articles and pages: Instagram, X and YouTube widgets.
 * Static on purpose: no third-party embed scripts (fast pages, no tracking, no consent banner).
 * Content comes from data/social.json, which the social poster task updates after each post.
 * Follower counts show only when set in that file.
 */

type Video = { id: string; title: string; date?: string };
type Post = { image?: string; alt?: string; text?: string; href: string; date: string };

const fmt = (n: number) => new Intl.NumberFormat("en-GB", { notation: "compact", maximumFractionDigits: 1 }).format(n);

function Avatar({ size = 44 }: { size?: number }) {
  return (
    <span className="flex shrink-0 items-center justify-center rounded-control border border-border bg-accent-soft" style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-symbol.svg" alt="" className="h-[60%] w-auto" />
    </span>
  );
}

function Profile({ platform, handle, url, count, countLabel, cta }: { platform: string; handle: string; url: string; count: number | null; countLabel: string; cta: string }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar />
      <div className="min-w-0 flex-1">
        <p className="font-medium leading-tight">FossNoobs</p>
        <p className="truncate text-caption text-fg-muted">
          @{handle}
          {count != null && <> · <span className="text-fg">{fmt(count)}</span> {countLabel}</>}
        </p>
      </div>
      <a href={url} target="_blank" rel="me noopener" className="btn-primary btn-sm shrink-0" aria-label={`${cta} FossNoobs on ${platform}`}>
        {cta}
      </a>
    </div>
  );
}

function Widget({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="rounded-card border border-border bg-surface p-5">
      <h2 className="label text-fg-muted">{title}</h2>
      <div className="mt-5">{children}</div>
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
        <Profile platform="Instagram" handle={ig.handle} url={ig.url} count={ig.followers} countLabel="followers" cta="Follow" />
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
        <Profile platform="X" handle={x.handle} url={x.url} count={x.followers} countLabel="followers" cta="Follow" />
        {xPosts.length > 0 && (
          <ul className="mt-5 grid gap-3">
            {xPosts.map((p) => (
              <li key={p.date + p.href} className="relative rounded-control border border-border p-4 transition-colors duration-150 hover:bg-surface-2">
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
        <Profile platform="YouTube" handle={yt.handle} url={`${yt.url}?sub_confirmation=1`} count={yt.subscribers} countLabel="subscribers" cta="Subscribe" />
        {videos.length > 0 ? (
          <ul className="mt-5 grid gap-3">
            {videos.slice(0, 2).map((v) => (
              <li key={v.id}>
                <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener" className="group block">
                  <span className="relative block aspect-video overflow-hidden rounded-control bg-coffee">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                    <span aria-hidden="true" className="absolute inset-0 m-auto flex h-11 w-11 items-center justify-center rounded-full bg-orange text-coffee">▶</span>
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
