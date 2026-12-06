import Link from "next/link";
import { FeatureCard, ListItem, MediumCard, PostCard, SmallCard } from "@/components/PostCard";
import { SectionStrip, type SectionTile } from "@/components/home/SectionStrip";
import { Archive } from "@/components/home/Archive";
import { FollowBand } from "@/components/home/FollowBand";
import { ArrowRight, socialLinks } from "@/components/Icons";
import { getAllPosts } from "@/lib/posts";
import { withPortraits } from "@/lib/images";
import { categories, site } from "@/lib/site";

export default async function Home() {
  const posts = withPortraits((await getAllPosts()).map(({ body: _b, ...p }) => p));
  const social = site.social as Record<string, string>;

  // Sections carousel: each section with its newest cover and post count.
  const tiles: SectionTile[] = categories.map((c) => {
    const inSection = posts.filter((p) => p.section === c.slug);
    const withImage = inSection.find((p) => p.image);
    return { slug: c.slug, label: c.label, blurb: c.blurb, count: inSection.length, image: withImage?.image ?? `/images/sections/${c.slug}.jpg`, imageAlt: withImage?.imageAlt };
  });

  // Latest mosaic: tall feature in the centre, a medium card plus two small ones on the left, a list on the right.
  const [feature, medium, ...more] = posts;
  const small = more.slice(0, 2);
  const list = more.slice(2, 7);

  // Beginner shelf: the newest beginner-level posts.
  const beginner = posts.filter((p) => p.level === "beginner").slice(0, 3);

  return (
    <>
      <h1 className="sr-only">FossNoobs: Linux news, guides, distro reviews and open-source apps</h1>

      <div className="site-frame pt-8 md:pt-10">
        <SectionStrip tiles={tiles} />
      </div>

      {feature && (
        <section aria-labelledby="latest-title" className="site-frame section-y">
          <div className="flex items-end justify-between gap-4">
            <h2 id="latest-title" className="section-title">Latest posts</h2>
            <Link href="#archive" className="inline-flex items-center gap-1.5 text-small font-semibold text-link hover:text-orange-deep">
              All articles <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className={`mt-6 grid gap-8 lg:gap-6 ${list.length ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)_minmax(0,0.95fr)]" : medium ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" : "lg:max-w-[560px]"}`}>
            {/* Feature first in the source so it leads on mobile; placed in the centre on desktop. */}
            <div className={medium ? "lg:col-start-2 lg:row-start-1" : ""}>
              <FeatureCard post={feature} tall={list.length > 0} />
            </div>
            {medium && (
              <div className="flex flex-col gap-8 lg:col-start-1 lg:row-start-1 lg:gap-6">
                <MediumCard post={medium} />
                {small.length > 0 && (
                  <div className="grid grid-cols-2 gap-5">
                    {small.map((p) => (
                      <SmallCard key={p.slug} post={p} />
                    ))}
                  </div>
                )}
              </div>
            )}
            {list.length > 0 && (
              <div className="lg:col-start-3 lg:row-start-1 lg:border-l lg:border-line lg:pl-6">
                <h3 className="label text-label-sm text-ink-muted">More new posts</h3>
                <div className="mt-4 divide-y divide-line">
                  {list.map((p) => (
                    <ListItem key={p.slug} post={p} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {beginner.length >= 2 && (
        <section aria-labelledby="beginner-title" className="band">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="beginner-title" className="section-title">New to Linux? Start with these</h2>
              <p className="mt-1.5 text-small text-ink-muted">Beginner-level posts: no terminal experience needed.</p>
            </div>
            <Link href="/category/start-here/" className="hidden items-center gap-1.5 text-small font-semibold text-link hover:text-orange-deep sm:inline-flex">
              Start here <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {beginner.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}

      <div className="site-frame pb-12 md:pb-16">
        <FollowBand posts={posts} social={social} />
      </div>

      {posts.length > 0 && (
        <div className="band">
          <Archive
            posts={posts}
            social={social}
            sections={tiles.map(({ slug, label, count }) => ({ slug, label, count }))}
          />
        </div>
      )}

      <nav aria-label="FossNoobs on social media" className="band">
        <ul className="grid gap-3 sm:grid-cols-3">
          {socialLinks.map(({ key, label, Icon }) => (
            <li key={key}>
              <a href={social[key]} target="_blank" rel="me noopener" className="group flex items-center justify-center gap-2.5 border border-line bg-white px-5 py-4 text-small font-semibold transition-colors hover:border-orange-deep hover:text-orange-deep">
                <Icon className="h-4 w-4" />
                {label}
                <span className="text-ink-muted group-hover:text-orange-deep">@fossnoobs</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
