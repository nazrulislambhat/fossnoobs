import Link from "next/link";
import { ArticleCard } from "@/components/ui/ArticleCard";
import { LevelBadge } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/Navigation";
import { Newsletter } from "@/components/ui/Newsletter";
import { PicksList, pickPosts } from "@/components/ui/Picks";
import { ArrowRight } from "@/components/Icons";
import { getAllPosts } from "@/lib/posts";
import { withImages } from "@/lib/images";
import { recentReleases } from "@/lib/releases";
import { categories, site } from "@/lib/site";
import { formatDate, levels, type Level, type PostMeta } from "@/lib/format";

/*
 * Home page, "front page" layout: a broadsheet that reads top to bottom.
 *   dateline → lead story + numbered latest → three more → release desk → from the lab
 *   → start here → read at your level → every section → more articles + picks → newsletter
 * Each block takes posts that earlier blocks haven't used, so nothing repeats until the
 * per-level and per-section blocks, which are indexes by design.
 */

const LEVELS: Level[] = ["beginner", "intermediate", "advanced"];

function DistroChips({ post }: { post: PostMeta }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Tested on">
      {post.testedOn.map((t) => (
        <li
          key={t.distro}
          className={`rounded-badge px-2 py-0.5 font-mono text-label-sm ${t.verdict === "works" ? "bg-lime text-ink" : t.verdict === "works-with-fix" ? "bg-peach text-ink" : "bg-orange text-coffee"}`}
        >
          {t.verdict === "works" ? "✓" : t.verdict === "works-with-fix" ? "~" : "✕"} {t.distro} {t.version !== "rolling" ? t.version : ""}
        </li>
      ))}
    </ul>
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
  const latest = take(posts, 5);
  const row = take(posts, 3);
  const releases = recentReleases(full, 8);
  const tested = posts.filter((p) => p.testedOn.length > 0).slice(0, 4);
  const starters = posts.filter((p) => p.section === "start-here" || (p.level === "beginner" && p.section !== "news")).slice(0, 3);
  const byLevel = LEVELS.map((l) => ({ level: l, posts: posts.filter((p) => p.level === l).slice(0, 4) })).filter((c) => c.posts.length);
  const sections = categories.map((c) => ({ ...c, posts: posts.filter((p) => p.section === c.slug) })).filter((c) => c.posts.length > 0);
  const more = take(posts, 6);
  const picks = pickPosts(posts);
  const updated = posts[0]?.date;

  return (
    <>
      <h1 className="sr-only">FossNoobs: Linux news, tested guides and deep dives for every level</h1>

      {/* Dateline */}
      <div className="site-frame pt-6">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b-2 border-fg pb-3 font-mono text-label text-fg-muted">
          {updated && <span>Updated <time dateTime={updated}>{formatDate(updated)}</time></span>}
          <span className="hidden text-fg sm:inline">{site.tagline}</span>
          <span>New posts Mon · Wed · Fri</span>
        </div>
      </div>

      {/* Lead story + latest */}
      {lead && (
        <section aria-label="Lead story" className="site-frame pt-8 md:pt-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-12">
            <ArticleCard post={lead} variant="feature" priority headingLevel="h2" />
            {latest.length > 0 && (
              <div className="lg:border-l lg:border-border lg:pl-8 xl:pl-12">
                <p className="label text-fg-muted"><span className="text-accent">~/</span>latest</p>
                <ol className="mt-4 grid">
                  {latest.map((p, i) => (
                    <li key={p.slug} className={i ? "mt-5 border-t border-border pt-5" : ""}>
                      <ArticleCard post={p} variant="compact" index={i + 1} />
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Three more */}
      {row.length > 0 && (
        <section aria-label="More new posts" className="site-frame mt-14 md:mt-20">
          <div className="grid gap-x-8 gap-y-12 border-t border-border pt-10 sm:grid-cols-2 lg:grid-cols-3">
            {row.map((p) => (
              <ArticleCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}

      {/* Release desk */}
      {releases.length > 0 && (
        <section aria-labelledby="desk-title" className="site-frame section-y">
          <SectionHeader
            id="desk-title"
            title="Shipped recently"
            path="release-desk"
            description="Notable Linux releases, each with a one-line verdict from our weekly roundup."
            href={releases[0].href}
            action="This week's roundup"
          />
          <div className="mt-6 overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border font-mono text-label text-fg-muted">
                  <th scope="col" className="py-3 pr-6 font-normal">Release</th>
                  <th scope="col" className="py-3 pr-6 font-normal">Our read</th>
                  <th scope="col" className="hidden py-3 font-normal md:table-cell">Week of</th>
                </tr>
              </thead>
              <tbody>
                {releases.map((r) => (
                  <tr key={r.name + r.date} className="border-b border-border">
                    <th scope="row" className="w-[34%] py-4 pr-4 align-top font-mono text-small font-medium text-fg md:w-auto md:pr-6">
                      <Link href={r.href} className="title-link">{r.name}</Link>
                    </th>
                    <td className="py-4 pr-6 align-top text-small text-fg-muted">{r.read.replace(/^\w/, (ch) => ch.toUpperCase())}</td>
                    <td className="hidden py-4 align-top font-mono text-label text-fg-muted md:table-cell">{formatDate(r.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* From the lab */}
      {tested.length > 0 && (
        <section aria-labelledby="lab-title" className="bg-coffee text-paper">
          <div className="site-frame py-16 md:py-20">
            <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/15 pb-5">
              <div className="grid gap-2">
                <p className="label text-peach"><span className="text-orange">$</span> ls ~/lab</p>
                <h2 id="lab-title" className="heading text-h2 text-paper">From the lab</h2>
                <p className="max-w-[60ch] text-small text-white/70">
                  Guides whose commands we ran in clean Fedora, Ubuntu, Debian and Arch systems before publishing, with the results in the post.
                </p>
              </div>
              <Link href="/how-we-test/" className="group inline-flex min-h-11 items-center gap-1.5 text-small font-semibold text-peach hover:text-white">
                How we test <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
              </Link>
            </div>
            <ul className="mt-8 grid gap-6 md:grid-cols-2">
              {tested.map((p) => (
                <li key={p.slug} className="relative grid content-start gap-4 rounded-card border border-white/15 p-6 transition-colors duration-150 hover:border-peach">
                  <div className="flex flex-wrap items-center gap-3 font-mono text-label text-white/60">
                    <span>{categories.find((c) => c.slug === p.section)?.label}</span>
                    {p.level && <span>· {levels[p.level].label}</span>}
                    <span>· {formatDate(p.date)}</span>
                  </div>
                  <h3 className="heading text-h3 text-balance">
                    <Link href={`/posts/${p.slug}/`} className="text-paper hover:text-peach after:absolute after:inset-0 after:content-['']">{p.title}</Link>
                  </h3>
                  <DistroChips post={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Start here */}
      {starters.length > 0 && (
        <section aria-labelledby="start-title" className="site-frame section-y">
          <div className="grid gap-10 rounded-card border border-border bg-surface p-6 md:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-14">
            <div className="grid content-start gap-4">
              <p className="label text-fg-muted"><span className="text-accent">~/</span>start-here</p>
              <h2 id="start-title" className="heading text-h1 text-balance">New to Linux? Start here.</h2>
              <p className="text-lead text-fg-muted">Plain-English guides that assume nothing: how to try Linux safely, what the words mean, and which distro to pick first.</p>
              <Link href="/category/start-here/" className="mt-2 inline-flex min-h-11 items-center justify-self-start rounded-control bg-accent px-5 text-small font-semibold text-accent-fg transition-colors duration-150 hover:bg-orange-deep hover:text-white">
                Browse Start Here
              </Link>
            </div>
            <ul className="grid gap-6 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {starters.map((p) => (
                <li key={p.slug}><ArticleCard post={p} excerpt={false} /></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Read at your level */}
      {byLevel.length > 0 && (
        <section aria-labelledby="levels-title" className="site-frame pb-16 md:pb-24">
          <SectionHeader id="levels-title" title="Read at your level" path="levels" description="Every post says who it's for. Pick yours." href="/articles/" action="All articles" />
          <div className="mt-8 grid gap-x-10 gap-y-12 md:grid-cols-3">
            {byLevel.map((c) => (
              <section key={c.level} aria-labelledby={`lvl-${c.level}`} className="grid content-start gap-4">
                <div className="grid gap-2 border-t-2 border-fg pt-3">
                  <h3 id={`lvl-${c.level}`} className="sr-only">{levels[c.level].label}</h3>
                  <LevelBadge level={c.level} className="justify-self-start" />
                  <p className="text-small text-fg-muted">{levels[c.level].blurb}</p>
                </div>
                <ArticleCard post={c.posts[0]} excerpt={false} />
                {c.posts.length > 1 && (
                  <ul className="grid gap-4 border-t border-border pt-4">
                    {c.posts.slice(1).map((p) => (
                      <li key={p.slug}><ArticleCard post={p} variant="minimal" /></li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </section>
      )}

      {/* Every section */}
      <section aria-labelledby="sections-title" className="border-y border-border bg-surface-2/60">
        <div className="site-frame py-16 md:py-24">
          <SectionHeader id="sections-title" title="Every section" path="sections" description="From your first install to how the kernel boots: browse by section." />
          <div className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {sections.map((c) => (
              <section key={c.slug} aria-labelledby={`sec-${c.slug}`} className="grid content-start gap-4">
                <div className="flex items-baseline justify-between gap-4 border-t-2 border-fg pt-3">
                  <h3 id={`sec-${c.slug}`} className="heading text-h3">
                    <Link href={`/category/${c.slug}/`} className="title-link">{c.label}</Link>
                  </h3>
                  <span className="font-mono text-label text-fg-muted">{c.posts.length} post{c.posts.length === 1 ? "" : "s"}</span>
                </div>
                <p className="text-small text-fg-muted">{c.blurb}</p>
                {c.posts[0] ? (
                  <>
                    <ArticleCard post={c.posts[0]} variant="horizontal" />
                    {c.posts.length > 1 && (
                      <ul className="grid gap-4 border-t border-border pt-4">
                        {c.posts.slice(1, 4).map((p) => (
                          <li key={p.slug}><ArticleCard post={p} variant="minimal" /></li>
                        ))}
                      </ul>
                    )}
                  </>
                ) : (
                  <p className="text-small text-fg-muted">The first posts in this section are on the way.</p>
                )}
                <Link href={`/category/${c.slug}/`} className="group inline-flex min-h-11 items-center gap-1.5 text-small font-semibold text-link hover:text-link-hover">
                  All {c.label} <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </Link>
              </section>
            ))}
          </div>
        </div>
      </section>

      {/* More articles + picks */}
      <div className="site-frame section-y">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] xl:gap-16">
          <section aria-labelledby="more-title">
            <SectionHeader id="more-title" title="More articles" path="articles" href="/articles/" action="All articles" />
            {more.length ? (
              <div className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2">
                {more.map((p) => (
                  <ArticleCard key={p.slug} post={p} />
                ))}
              </div>
            ) : (
              <p className="mt-8 text-fg-muted">That's everything for now. <Link href="/articles/" className="text-link underline">See all articles</Link>.</p>
            )}
          </section>
          <aside aria-label="Sidebar" className="grid content-start gap-8 lg:sticky lg:top-24 lg:self-start">
            <PicksList posts={picks} />
            <Newsletter variant="compact" />
          </aside>
        </div>
      </div>

      <div className="site-frame">
        <Newsletter />
      </div>
    </>
  );
}
