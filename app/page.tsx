import Link from "next/link";
import { FeaturedCard, SideCard } from "@/components/PostCard";
import { AllTests } from "@/components/AllTests";
import { CoffeePanel, FollowPanel } from "@/components/Footer";
import { getAllPosts } from "@/lib/posts";

export default function Home() {
  const posts = getAllPosts().map(({ body: _b, ...p }) => p);
  const [lead, ...rest] = posts;
  const side = rest.slice(0, 2);

  return (
    <>
      {lead ? (
        <section aria-labelledby="featured-title" className="site-frame pt-12 md:pt-16">
          <h1 id="featured-title" className="section-title">Featured tests</h1>
          <div className={`mt-10 grid gap-10 ${side.length ? "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]" : "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"}`}>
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
                  <p className="label text-ink-muted">How it works</p>
                  <p className="mt-4 font-serif text-h2 font-light">Every command in a post ran in clean Fedora, Ubuntu, Debian and Arch containers.</p>
                  <p className="mt-4 text-ink-muted">The raw logs are public, errors stay in, and a human reviews every post.</p>
                  <Link href="/how-we-test/" className="btn-outline mt-6">How we test</Link>
                </div>
              )}
            </div>
          </div>
        </section>
      ) : (
        <div className="pt-12 md:pt-16">
          <CoffeePanel eyebrow="FossNoobs" line1="Linux," line2="tested this week.">
            <p className="max-w-[48ch] text-white/65">The first tests are running. Every post here will show the distros it ran on, the date, and the raw logs.</p>
          </CoffeePanel>
        </div>
      )}

      {posts.length > 0 && (
        <section aria-labelledby="all-title" className="site-frame mt-28">
          <h2 id="all-title" className="section-title mb-8">All tests</h2>
          <AllTests posts={posts} />
        </section>
      )}

      <div className="mt-28">
        <CoffeePanel id="method" eyebrow="How we test" line1="If it wasn't run," line2="it isn't published.">
          <ol className="grid gap-6 text-white/65 md:grid-cols-2">
            <li><span className="label text-lime-text">01</span><p className="mt-2">Every command runs in clean Fedora, Ubuntu, Debian and Arch containers.</p></li>
            <li><span className="label text-lime-text">02</span><p className="mt-2">The raw logs are public and linked from the post.</p></li>
            <li><span className="label text-lime-text">03</span><p className="mt-2">Errors stay in, with the fix next to them.</p></li>
            <li><span className="label text-lime-text">04</span><p className="mt-2">A human reviewer signs off every post.</p></li>
          </ol>
          <Link href="/how-we-test/" className="btn-primary mt-10">Read the method</Link>
        </CoffeePanel>
      </div>

      <div className="mt-10">
        <FollowPanel />
      </div>
    </>
  );
}
