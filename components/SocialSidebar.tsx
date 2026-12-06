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
    <span className="flex shrink-0 items-center justify-center rounded-full border border-line bg-paper" style={{ width: size, height: size }}>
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
        <p className="truncate text-small text-ink-muted">
          @{handle}
          {count != null && <> · <span className="text-ink">{fmt(count)}</span> {countLabel}</>}
        </p>
      </div>
      <a href={url} target="_blank" rel="me noopener" className="btn-primary shrink-0 px-3 py-2 text-label-sm" aria-label={`${cta} FossNoobs on ${platform}`}>
        {cta}
      </a>
    </div>
  );
}

function Widget({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="border-b border-line px-5 py-8 last:border-b-0 md:px-8">
      <h2 className="label text-label-sm text-ink-muted">{title}</h2>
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
    <aside aria-label="FossNoobs on social media" className="border-t border-line lg:border-l lg:border-t-0">
      <Widget title="Instagram">
        <Profile platform="Instagram" handle={ig.handle} url={ig.url} count={ig.followers} countLabel="followers" cta="Follow" />
        {igPosts.length > 0 && (
          <ul className="mt-5 grid grid-cols-3 gap-1.5">
            {igPosts.map((p) => (
              <li key={p.image}>
                <a href={ig.url} target="_blank" rel="noopener" aria-label={`${p.alt ?? "Post"} (on Instagram)`} className="group block aspect-[4/5] overflow-hidden border border-line bg-paper">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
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
              <li key={p.date + p.href} className="card p-4">
                <div className="flex items-center gap-2 text-small text-ink-muted">
                  <Avatar size={24} />
                  <span className="font-medium text-ink">FossNoobs</span>
                  <span>·</span>
                  <time dateTime={p.date}>{formatDate(p.date)}</time>
                </div>
                <p className="mt-3 whitespace-pre-line text-small">{p.text}</p>
                <Link href={p.href} className="title-link mt-3 inline-block text-small after:absolute after:inset-0">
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
                  <span className="relative block aspect-video overflow-hidden border border-line bg-coffee">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                    <span aria-hidden="true" className="absolute inset-0 m-auto flex h-11 w-11 items-center justify-center rounded-full bg-orange text-coffee">▶</span>
                  </span>
                  <span className="mt-2 block text-small group-hover:text-orange-deep">{v.title}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-small text-ink-muted">{yt.blurb}</p>
        )}
      </Widget>
    </aside>
  );
}
