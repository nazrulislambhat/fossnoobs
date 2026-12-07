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
        <section aria-label="Featured" className="site-frame pt-8 md:pt-12">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:gap-12">
            <ArticleCard post={lead} variant="feature" priority headingLevel="h2" />
            {side.length > 0 && (
              <div className="lg:border-l lg:border-border lg:pl-8 xl:pl-12">
                <p className="label text-fg-muted"><span className="text-accent">~/</span>latest</p>
                <ul className="mt-4 grid">
                  {side.map((p, i) => (
                    <li key={p.slug} className={i ? "mt-5 border-t border-border pt-5" : ""}>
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
      <nav aria-label="Browse sections" className="site-frame mt-12 md:mt-16">
        <ul className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((c) => {
            const n = posts.filter((p) => p.section === c.slug).length;
            return (
              <li key={c.slug} className="shrink-0">
                <Link href={`/category/${c.slug}/`} className="inline-flex min-h-11 items-center gap-2 rounded-control border border-border bg-surface px-4 text-small font-medium transition-colors duration-150 hover:border-fg hover:bg-surface-2">
                  {c.label}
                  <span className="font-mono text-label text-fg-muted">{n}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Latest + sidebar */}
      <div className="site-frame section-y">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] xl:gap-16">
          <section aria-labelledby="latest-title">
            <SectionHeader id="latest-title" title="Latest articles" path="articles" href="/articles/" action="All articles" />
            {grid.length ? (
              <div className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2">
                {grid.map((p) => (
                  <ArticleCard key={p.slug} post={p} />
                ))}
              </div>
            ) : (
              <p className="mt-8 text-fg-muted">More articles are on the way. <Link href="/articles/" className="text-link underline">See everything so far</Link>.</p>
            )}
          </section>
          <aside aria-label="Sidebar" className="grid content-start gap-8 lg:sticky lg:top-24 lg:self-start">
            <PicksList posts={picks} />
            <Newsletter variant="compact" />
          </aside>
        </div>
      </div>

      {/* Sections: one column per section (lead story + the next two headlines) */}
      {sections.length > 0 && (
        <section aria-labelledby="sections-title" className="site-frame pb-12 md:pb-16">
          <SectionHeader id="sections-title" title="Explore the sections" path="sections" description="From your first install to how the kernel boots: every post sits in one of six sections." />
          <div className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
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
                  <ul className="grid gap-4 border-t border-border pt-4">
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
