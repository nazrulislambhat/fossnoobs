import Link from "next/link";
import { ArticleCard } from "@/components/ui/ArticleCard";
import { Cover } from "@/components/ui/Cover";
import { SectionHeader } from "@/components/ui/Navigation";
import { Newsletter } from "@/components/ui/Newsletter";
import { PicksList, pickPosts } from "@/components/ui/Picks";
import { ArrowRight } from "@/components/Icons";
import { PartnerLabel, PartnerTab } from "@/components/ui/PartnerTab";
import { getAllPosts } from "@/lib/posts";
import { withImages } from "@/lib/images";
import { recentReleases } from "@/lib/releases";
import { categories, categoryBySlug } from "@/lib/site";
import { formatDate, levels, type Level, type PostMeta } from "@/lib/format";

/*
 * Home page, "Bold" layout (Dec 2026): white, black, orange and lime, 2px black rules,
 * a Swiss poster grid. Reads top to bottom:
 *   lead grid → latest row → shipped recently → from the lab
 *   → read at your level → start here → every section → more articles + picks → subscribe
 * Each block takes posts earlier blocks haven't used; the level and section blocks are indexes.
 */

const LEVELS: Level[] = ["beginner", "intermediate", "advanced"];
const LEVEL_BG: Record<Level, string> = { beginner: "bg-bg", intermediate: "bg-lime text-ink", advanced: "bg-accent text-ink" };

const shortDate = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}.${m}.${y.slice(2)}`;
};

function Kicker({ post, className = "" }: { post: PostMeta; className?: string }) {
  const cat = categoryBySlug(post.section);
  return (
    <p className={`label ${className}`}>
      {cat?.label}
      {post.level && <> / {levels[post.level].label}</>}
    </p>
  );
}

function DistroChips({ post, dark = false }: { post: PostMeta; dark?: boolean }) {
  if (!post.testedOn.length) return null;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Tested on">
      {post.testedOn.map((t) => (
        <li
          key={t.distro}
          className={`px-2 py-1 font-mono text-label uppercase ${
            t.verdict === "works" ? (dark ? "bg-white text-ink" : "bg-ink text-white") : t.verdict === "works-with-fix" ? "bg-lime text-ink" : "bg-orange text-ink"
          }`}
        >
          {t.verdict === "works" ? "✓" : t.verdict === "works-with-fix" ? "~" : "✕"} {t.distro}
        </li>
      ))}
    </ul>
  );
}

/** Headline link whose ::after covers the whole cell. */
function CellLink({ post, className = "" }: { post: PostMeta; className?: string }) {
  return (
    <Link
      href={`/posts/${post.slug}/`}
      className={`decoration-2 underline-offset-[6px] hover:underline after:absolute after:inset-0 after:content-[''] ${className}`}
    >
      {post.title}
    </Link>
  );
}

function LeadGrid({ lead, side }: { lead: PostMeta; side: PostMeta[] }) {
  // Side cells: cover, text, black text, cover (as many as there are posts).
  const styles = ["cover", "text", "dark", "cover"] as const;
  return (
    <section aria-label="Lead stories" className="grid grid-cols-1 p-px md:grid-cols-2 lg:grid-cols-4">
      <article className="cell flex min-h-[28rem] flex-col justify-between gap-10 bg-accent p-6 text-ink md:col-span-2 md:p-8 lg:row-span-2 lg:min-h-[40rem]">
        <div className="flex justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <PartnerLabel post={lead} />
            <Kicker post={lead} />
          </div>
          <time dateTime={lead.date} className="label">{shortDate(lead.date)}</time>
        </div>
        <div className="grid gap-5">
          <h2 className={`heading text-balance ${lead.title.length > 60 ? "text-h1" : "text-display"}`}>
            <CellLink post={lead} />
          </h2>
          {lead.deck && <p className="max-w-[34rem] text-lead font-medium">{lead.deck}</p>}
          <DistroChips post={lead} />
        </div>
      </article>
      {side.map((p, i) => {
        const style = styles[i];
        if (style === "cover") {
          return (
            <article key={p.slug} className="cell group flex flex-col bg-bg">
              <div className="relative aspect-[16/10] overflow-hidden border-b-2 border-fg">
                <Cover src={p.image} srcSet={p.imageSet} sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw" />
                <PartnerTab post={p} />
              </div>
              <div className="grid flex-1 content-between gap-4 p-5">
                <Kicker post={p} className="text-fg-muted" />
                <h3 className="heading text-balance text-h3"><CellLink post={p} /></h3>
              </div>
            </article>
          );
        }
        return (
          <article key={p.slug} className={`cell flex min-h-64 flex-col justify-between gap-8 p-6 ${style === "dark" ? "bg-inverse text-inverse-fg" : "bg-bg"}`}>
            <div className="flex flex-wrap items-center gap-3">
              <PartnerLabel post={p} className={style === "dark" ? "outline-2 outline-white" : ""} />
              <Kicker post={p} className={style === "dark" ? "text-white/70" : "text-fg-muted"} />
            </div>
            <div className="grid gap-3">
              <h3 className="heading text-balance text-h2"><CellLink post={p} /></h3>
              <p className="label opacity-70">{formatDate(p.date)}</p>
            </div>
          </article>
        );
      })}
    </section>
  );
}

export default async function Home() {
  const full = await getAllPosts();
  const posts = withImages(full.map(({ body: _b, ...p }) => p));
  const used = new Set<string>();
  const take = (list: PostMeta[], n: number) => {
    const out = list.filter((p) => !used.has(p.slug)).slice(0, n);
    out.forEach((p) => used.add(p.slug));
    return out;
  };

  const [lead] = take(posts, 1);
  const side = take(posts, 4);
  const row = take(posts, 3);
  const releases = recentReleases(full, 8);
  const tested = posts.filter((p) => p.testedOn.length > 0).slice(0, 4);
  const starters = posts.filter((p) => p.section === "start-here" || (p.level === "beginner" && p.section !== "news")).slice(0, 3);
  const byLevel = LEVELS.map((l) => ({ level: l, posts: posts.filter((p) => p.level === l).slice(0, 4) })).filter((c) => c.posts.length);
  const sections = categories.map((c) => ({ ...c, posts: posts.filter((p) => p.section === c.slug) })).filter((c) => c.posts.length > 0);
  const more = take(posts, 6);
  const picks = pickPosts(posts);

  return (
    <>
      <h1 className="sr-only">FossNoobs: Linux news, tested guides and deep dives for every level</h1>

      {lead && (
        <div className="site-frame pt-8 md:pt-12">
          <LeadGrid lead={lead} side={side} />
        </div>
      )}

      {/* Latest row */}
      {row.length > 0 && (
        <section aria-labelledby="latest-title" className="site-frame mt-16 md:mt-24">
          <SectionHeader id="latest-title" title="Latest" path="new this week" href="/articles/" action="All articles" />
          <div className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {row.map((p) => (
              <ArticleCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}

      {/* Shipped recently */}
      {releases.length > 0 && (
        <section aria-labelledby="desk-title" className="site-frame mt-16 grid gap-8 md:mt-24 lg:grid-cols-12 lg:gap-10">
          <div className="grid content-start gap-4 lg:col-span-4">
            <p className="label text-fg-muted">Linux this week</p>
            <h2 id="desk-title" className="heading text-display text-balance">Shipped recently.</h2>
            <p className="text-body text-fg-muted">Notable releases, each with a one-line verdict from our Friday roundup.</p>
            <Link href={releases[0].href} className="label inline-flex min-h-11 items-center gap-1.5 justify-self-start underline decoration-2 underline-offset-4 hover:text-accent">
              Read this week&rsquo;s roundup <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ul className="border-t-2 border-fg lg:col-span-8">
            {releases.map((r) => (
              <li key={r.name + r.date} className="relative grid gap-2 border-b-2 border-fg py-5 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_6rem] md:gap-6">
                <h3 className="heading-sans text-h3">
                  <Link href={r.href} className="decoration-2 underline-offset-4 hover:underline after:absolute after:inset-0 after:content-['']">{r.name}</Link>
                </h3>
                <p className="text-body">{r.read.replace(/^\w/, (ch) => ch.toUpperCase())}</p>
                <p className="label text-fg-muted md:text-right">{shortDate(r.date)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* From the lab */}
      {tested.length > 0 && (
        <section aria-labelledby="lab-title" className="mt-16 bg-inverse text-inverse-fg md:mt-24">
          <div className="site-frame py-16 md:py-24">
            <div className="flex flex-wrap items-end justify-between gap-6 border-b-2 border-white pb-5">
              <div className="grid gap-3">
                <p className="label text-lime">From the lab</p>
                <h2 id="lab-title" className="heading max-w-[14ch] text-display">Run on four distros first.</h2>
                <p className="max-w-[60ch] text-body text-white/75">
                  Guides whose commands we ran in clean Fedora, Ubuntu, Debian and Arch systems before publishing, with the results in the post.
                </p>
              </div>
              <Link href="/how-we-test/" className="label inline-flex min-h-11 items-center gap-1.5 text-white underline decoration-2 underline-offset-4 hover:text-orange">
                How we test <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <ul className="mt-10 grid p-px md:grid-cols-2">
              {tested.map((p) => (
                <li key={p.slug} className="relative -m-px grid content-between gap-8 border-2 border-white p-6 transition-colors duration-150 hover:bg-white/5 md:p-8">
                  <div className="flex flex-wrap justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <PartnerLabel post={p} className="outline-2 outline-white" />
                      <Kicker post={p} className="text-white/70" />
                    </div>
                    <time dateTime={p.date} className="label text-white/70">{shortDate(p.date)}</time>
                  </div>
                  <div className="grid gap-5">
                    <h3 className="heading text-balance text-h2"><CellLink post={p} /></h3>
                    <DistroChips post={p} dark />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Read at your level */}
      {byLevel.length > 0 && (
        <section aria-labelledby="levels-title" className="site-frame mt-16 md:mt-24">
          <SectionHeader id="levels-title" title="Read at your level" path="every post says who it's for" href="/articles/" action="All articles" />
          <div className="mt-8 grid p-px md:grid-cols-3">
            {byLevel.map((c) => (
              <section key={c.level} aria-labelledby={`lvl-${c.level}`} className={`cell grid min-w-0 content-start gap-6 p-6 md:p-8 ${LEVEL_BG[c.level]}`}>
                <div className="grid gap-4">
                  <span aria-hidden="true" className="font-mono text-h3 tracking-[0.2em]">
                    {"●".repeat(levels[c.level].dots)}{"○".repeat(3 - levels[c.level].dots)}
                  </span>
                  <h3 id={`lvl-${c.level}`} className="heading text-h1 [overflow-wrap:anywhere]">{levels[c.level].label}</h3>
                  <p className="text-body font-medium">{levels[c.level].blurb}</p>
                </div>
                <ul className="grid border-t-2 border-current">
                  {c.posts.map((p) => (
                    <li key={p.slug} className="relative border-b-2 border-current py-3">
                      <PartnerLabel post={p} size="sm" className="mb-1.5" />
                      <h4 className="heading-sans text-h4 text-balance"><CellLink post={p} /></h4>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>
      )}

      {/* Start here */}
      {starters.length > 0 && (
        <section aria-labelledby="start-title" className="site-frame mt-16 md:mt-24">
          <div className="grid gap-10 border-2 border-fg bg-lime p-6 text-ink md:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-14">
            <div className="grid content-start gap-5">
              <p className="label">Start here</p>
              <h2 id="start-title" className="heading text-display text-balance">New to Linux?</h2>
              <p className="text-lead font-medium">Plain-English guides that assume nothing: how to try Linux safely, what the words mean, and which distro to pick first.</p>
              <Link href="/category/start-here/" className="btn justify-self-start border-2 border-ink bg-ink text-white hover:bg-white hover:text-ink">
                Browse Start Here <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <ul className="grid gap-px bg-ink p-px sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {starters.map((p) => (
                <li key={p.slug} className="relative grid content-start gap-4 bg-white p-5">
                  <div className="relative aspect-[16/10] overflow-hidden border-2 border-ink">
                    <Cover src={p.image} srcSet={p.imageSet} sizes="(min-width: 1280px) 20vw, (min-width: 640px) 33vw, 100vw" />
                    <PartnerTab post={p} />
                  </div>
                  <h3 className="heading text-balance text-h3"><CellLink post={p} /></h3>
                  <p className="label text-fg-muted">{p.readingMinutes} min read</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Every section */}
      <section aria-labelledby="sections-title" className="site-frame mt-16 md:mt-24">
        <SectionHeader id="sections-title" title="Every section" path="browse" />
        <div className="mt-8 grid p-px sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((c, i) => (
            <section key={c.slug} aria-labelledby={`sec-${c.slug}`} className={`cell grid content-start gap-5 p-6 md:p-8 ${i % 3 === 1 ? "bg-surface-2" : "bg-bg"}`}>
              <div className="flex items-baseline justify-between gap-4">
                <h3 id={`sec-${c.slug}`} className="heading text-h1">
                  <Link href={`/category/${c.slug}/`} className="decoration-2 underline-offset-[6px] hover:underline">{c.label}</Link>
                </h3>
                <span className="label text-fg-muted">{String(c.posts.length).padStart(2, "0")}</span>
              </div>
              <p className="text-small text-fg-muted">{c.blurb}</p>
              <ul className="grid border-t-2 border-fg">
                {c.posts.slice(0, 4).map((p) => (
                  <li key={p.slug} className="relative border-b border-hairline py-3">
                    <PartnerLabel post={p} size="sm" className="mb-1.5" />
                      <h4 className="heading-sans text-h4 text-balance"><CellLink post={p} /></h4>
                  </li>
                ))}
              </ul>
              <Link href={`/category/${c.slug}/`} className="label inline-flex min-h-11 items-center gap-1.5 justify-self-start underline decoration-2 underline-offset-4 hover:text-accent">
                All {c.label} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </section>
          ))}
        </div>
      </section>

      {/* More articles + picks */}
      <div className="site-frame mt-16 md:mt-24">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] xl:gap-16">
          <section aria-labelledby="more-title">
            <SectionHeader id="more-title" title="More articles" path="archive" href="/articles/" action="All articles" />
            {more.length ? (
              <div className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2">
                {more.map((p) => (
                  <ArticleCard key={p.slug} post={p} />
                ))}
              </div>
            ) : (
              <p className="mt-8 text-fg-muted">That&rsquo;s everything for now. <Link href="/articles/" className="text-link underline">See all articles</Link>.</p>
            )}
          </section>
          <aside aria-label="Sidebar" className="grid content-start gap-8 lg:sticky lg:top-28 lg:self-start">
            <PicksList posts={picks} />
          </aside>
        </div>
      </div>

      <div className="site-frame mt-16 md:mt-24">
        <Newsletter />
      </div>
    </>
  );
}
