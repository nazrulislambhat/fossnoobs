import Link from "next/link";
import { ArticleCard } from "@/components/ui/ArticleCard";
import { SectionHeader } from "@/components/ui/Navigation";
import { Newsletter } from "@/components/ui/Newsletter";
import { PicksList, pickPosts } from "@/components/ui/Picks";
import { getAllPosts } from "@/lib/posts";
import { withImages } from "@/lib/images";
import { categories } from "@/lib/site";

export default async function Home() {
  const posts = withImages((await getAllPosts()).map(({ body: _b, ...p }) => p));
  const [lead, ...rest] = posts;

  // Spread posts across the page without repeats: up to 4 beside the lead, the next 6 in the grid.
  const sideCount = Math.min(4, Math.max(2, rest.length - 2));
  const side = rest.slice(0, sideCount);
  const grid = rest.slice(sideCount, sideCount + 6);
  const picks = pickPosts(posts);
  const sections = categories
    .map((c) => ({ ...c, posts: posts.filter((p) => p.section === c.slug) }))
    .filter((c) => c.posts.length > 0);

  return (
    <>
      <h1 className="sr-only">FossNoobs: Linux news, guides, distro reviews and open-source apps</h1>

      {/* Featured */}
      {lead && (
        <section aria-label="Featured" className="relative site-frame pt-8 md:pt-12">
          {/* Soft warm glow behind the lead story. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-24 -z-10 mx-auto h-[28rem] w-full max-w-[40rem] rounded-full bg-accent/10 blur-3xl" />
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:gap-12">
            <ArticleCard post={lead} variant="feature" priority headingLevel="h2" />
            {side.length > 0 && (
              <div className="panel self-start p-5 md:p-6" data-reveal>
                <div className="flex items-center justify-between gap-3">
                  <p className="label text-fg-muted"><span className="text-accent">~/</span>latest</p>
                  <span className="inline-flex items-center gap-1.5 font-mono text-label text-fg-muted">
                    <span aria-hidden="true" className="relative flex h-2 w-2"><span className="absolute inset-0 animate-ping rounded-full bg-accent opacity-60" /><span className="relative h-2 w-2 rounded-full bg-accent" /></span>
                    live
                  </span>
                </div>
                <ul className="mt-3 grid">
                  {side.map((p, i) => (
                    <li key={p.slug} className={i ? "mt-2 border-t border-border pt-2" : ""}>
                      <ArticleCard post={p} variant="horizontal" />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Section shortcuts */}
      <nav aria-label="Browse sections" className="site-frame mt-14 md:mt-20">
        <ul className="-mx-2 -my-3 flex gap-3 overflow-x-auto px-2 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((c) => {
            const n = posts.filter((p) => p.section === c.slug).length;
            return (
              <li key={c.slug} className="shrink-0">
                <Link href={`/category/${c.slug}/`} className="chip group pr-2">
                  {c.label}
                  <span className="grid h-7 min-w-7 place-items-center rounded-full bg-surface-2 px-2 font-mono text-label text-fg-muted transition-colors duration-150 group-hover:bg-accent group-hover:text-accent-fg">{n}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Latest + sidebar */}
      <div className="site-frame section-y">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] xl:gap-14">
          <section aria-labelledby="latest-title">
            <SectionHeader id="latest-title" title="Latest articles" path="articles" href="/articles/" action="All articles" />
            {grid.length ? (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:gap-8">
                {grid.map((p) => (
                  <ArticleCard key={p.slug} post={p} />
                ))}
              </div>
            ) : (
              <p className="mt-8 text-fg-muted">More articles are on the way. <Link href="/articles/" className="text-link underline">See everything so far</Link>.</p>
            )}
          </section>
          <aside aria-label="Sidebar" className="grid content-start gap-6 lg:sticky lg:top-24 lg:self-start">
            <PicksList posts={picks} />
            <Newsletter variant="compact" />
          </aside>
        </div>
      </div>

      {/* Sections: one column per section (lead story + the next two headlines) */}
      {sections.length > 0 && (
        <section aria-labelledby="sections-title" className="site-frame pb-16 md:pb-20">
          <SectionHeader id="sections-title" title="Explore the sections" path="sections" description="From your first install to how the kernel boots: every post sits in one of six sections." />
          <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
            {sections.map((c) => (
              <section key={c.slug} aria-labelledby={`sec-${c.slug}`} className="grid content-start gap-5">
                <div className="flex items-baseline justify-between gap-4 border-t-2 border-fg pt-3">
                  <h3 id={`sec-${c.slug}`} className="heading text-h3">
                    <Link href={`/category/${c.slug}/`} className="title-link">{c.label}</Link>
                  </h3>
                  <span className="font-mono text-label text-fg-muted">{c.posts.length} post{c.posts.length === 1 ? "" : "s"}</span>
                </div>
                <ArticleCard post={c.posts[0]} excerpt={false} headingLevel="h3" />
                {c.posts.length > 1 && (
                  <ul className="grid gap-4 pt-1">
                    {c.posts.slice(1, 3).map((p) => (
                      <li key={p.slug}><ArticleCard post={p} variant="minimal" /></li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </section>
      )}

      <div className="site-frame">
        <Newsletter />
      </div>
    </>
  );
}
