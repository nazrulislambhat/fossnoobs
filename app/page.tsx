import Link from "next/link";
import { Hero } from "@/components/Hero";
import { PostCard } from "@/components/PostCard";
import { Carousel } from "@/components/Carousel";
import { FollowPanel } from "@/components/Footer";
import { getAllPosts } from "@/lib/posts";
import { site } from "@/lib/site";

const strip = <T extends { body?: string }>({ body: _b, ...rest }: T) => rest;

export default function Home() {
  const posts = getAllPosts().map(strip);
  const lead = posts.slice(0, 5);
  const latest = posts.slice(5, 13).length ? posts.slice(5, 13) : posts.slice(0, 8);
  const retests = posts.filter((p) => p.format === "retest");

  return (
    <>
      {posts.length ? (
        <Hero posts={lead} />
      ) : (
        <section className="site-frame">
          <div className="rounded-lg bg-black px-5 py-24 md:px-12">
            <h1 className="max-w-[18ch] text-display text-yellow">{site.tagline}</h1>
            <p className="mt-4 max-w-[48ch] text-large text-white">
              The first tests are running. Every post here will show the distros it ran on, the date, and the raw logs.
            </p>
          </div>
        </section>
      )}

      {posts.length > 0 && (
        <section aria-labelledby="latest-title" className="site-frame mt-30">
          <div className="mb-8 flex items-end justify-between gap-4">
            <h2 id="latest-title" className="text-h2">Latest tests</h2>
          </div>
          <div className="grid gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {latest.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}

      {retests.length > 0 && (
        <section aria-labelledby="retest-title" className="mt-30 bg-yellow py-16 md:py-20">
          <div className="site-frame">
            <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
              <h2 id="retest-title" className="text-h2">Retest</h2>
              <p className="text-large">Popular tutorials, re-run on today&apos;s distros.</p>
            </div>
            <div className="mt-6">
              <Carousel label="retests">
                {retests.map((p) => (
                  <li key={p.slug} className="snap-start">
                    <PostCard post={p} layout="stack" />
                  </li>
                ))}
              </Carousel>
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="method-title" className="site-frame mt-30">
        <div className="grid gap-10 rounded-lg bg-black px-5 py-16 text-white md:grid-cols-2 md:px-12 md:py-20" data-reveal>
          <div>
            <span className="pill border-[1.5px] border-white">How we test</span>
            <h2 id="method-title" className="mt-5 max-w-[16ch] text-h2 text-yellow">If it wasn&apos;t run, it isn&apos;t published.</h2>
            <Link href="/how-we-test/" className="btn mt-8 bg-yellow text-black">Read the method</Link>
          </div>
          <ol className="space-y-6 text-large">
            <li><span className="font-mono text-yellow">01</span> Every command runs in clean Fedora, Ubuntu, Debian and Arch containers.</li>
            <li><span className="font-mono text-yellow">02</span> The raw logs are public and linked from the post.</li>
            <li><span className="font-mono text-yellow">03</span> Errors stay in, with the fix next to them.</li>
            <li><span className="font-mono text-yellow">04</span> A human reviewer signs off every post.</li>
          </ol>
        </div>
      </section>

      <div className="mt-30">
        <FollowPanel />
      </div>
    </>
  );
}
