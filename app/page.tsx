import Link from "next/link";
import { FeaturedCard, SideCard } from "@/components/PostCard";
import { AllPosts } from "@/components/AllPosts";
import { CoffeePanel, FollowPanel } from "@/components/Footer";
import { getAllPosts, getPostsByCategory } from "@/lib/posts";
import { categories } from "@/lib/site";

export default async function Home() {
  const posts = (await getAllPosts()).map(({ body: _b, ...p }) => p);
  const [lead, ...rest] = posts;
  const side = rest.slice(0, 2);
  const counts = Object.fromEntries(await Promise.all(categories.map(async (c) => [c.slug, (await getPostsByCategory(c.slug)).length] as const)));

  return (
    <>
      <section aria-labelledby="intro-title" className="site-frame pt-12 md:pt-16">
        <p className="label text-ink-muted">FossNoobs · From noob to root</p>
        <h1 id="intro-title" className="mt-4 max-w-[22ch] font-serif text-display font-light">
          Linux for everyone, from your first install <span className="text-orange-deep">to the kernel.</span>
        </h1>
        <p className="mt-5 max-w-[60ch] text-[1.125rem] text-ink-muted">
          News, guides, distro reviews and open-source apps, each marked Beginner, Intermediate or Advanced, so you always know where to start.
        </p>
      </section>

      {lead && (
        <section aria-labelledby="latest-title" className="site-frame mt-16">
          <h2 id="latest-title" className="section-title">Latest</h2>
          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <FeaturedCard post={lead} />
            <div className="flex flex-col divide-y divide-line">
              {side.length ? (
                side.map((p) => (
                  <div key={p.slug} className="py-6 first:pt-0">
                    <SideCard post={p} />
                  </div>
                ))
              ) : (
                <div className="border border-line bg-white p-8">
                  <p className="label text-ink-muted">New to Linux?</p>
                  <p className="mt-4 font-serif text-h2 font-light">Start with the basics: choosing a distro, installing it, and your first week.</p>
                  <Link href="/category/start-here/" className="btn-outline mt-6">Start here</Link>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="sections-title" className="site-frame mt-28">
        <h2 id="sections-title" className="section-title mb-8">Explore</h2>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <li key={c.slug} className="card flex flex-col p-6" data-reveal>
              <h3 className="font-serif text-h2 font-light">
                <Link href={`/category/${c.slug}/`} className="after:absolute after:inset-0 hover:text-orange-deep">{c.label}</Link>
              </h3>
              <p className="mt-3 flex-1 text-ink-muted">{c.blurb}</p>
              <div className="mt-5 flex items-center justify-between">
                <span className="font-mono text-label-sm uppercase text-ink-muted">{counts[c.slug] ? `${counts[c.slug]} post${counts[c.slug] > 1 ? "s" : ""}` : "Coming soon"}</span>
                <span aria-hidden="true" className="card-arrow text-h3">→</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {posts.length > 0 && (
        <section aria-labelledby="all-title" className="site-frame mt-28">
          <h2 id="all-title" className="section-title mb-8">All posts</h2>
          <AllPosts posts={posts} />
        </section>
      )}

      <div className="mt-28">
        <CoffeePanel id="start" eyebrow="Start here" line1="New to Linux?" line2="Start here.">
          <p className="max-w-[52ch] text-white/65">
            Switching from Windows or macOS, picking a first distro, and getting comfortable with the terminal, one step at a time.
          </p>
          <Link href="/category/start-here/" className="btn-primary mt-8">Start here</Link>
        </CoffeePanel>
      </div>

      <div className="mt-10">
        <FollowPanel />
      </div>
    </>
  );
}
