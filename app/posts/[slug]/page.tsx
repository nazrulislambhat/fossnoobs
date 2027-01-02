import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Body } from "@/components/Body";
import { SocialSidebar } from "@/components/SocialSidebar";
import { ArticleCard } from "@/components/ui/ArticleCard";
import { ArticleMeta } from "@/components/ui/ArticleMeta";
import { AuthorBox, Byline } from "@/components/ui/AuthorBox";
import { CategoryBadge, LevelBadge, VerdictBadge } from "@/components/ui/Badge";
import { Cover, Media } from "@/components/ui/Cover";
import { Breadcrumbs, SectionHeader } from "@/components/ui/Navigation";
import { PartnerLabel, PartnerTab } from "@/components/ui/PartnerTab";
import { ShareButtons } from "@/components/ui/Share";
import { TableOfContents } from "@/components/ui/TableOfContents";
import { withImages } from "@/lib/images";
import { formatDate, getAllPosts, getPost } from "@/lib/posts";
import { categoryBySlug, site } from "@/lib/site";
import { tocFor } from "@/lib/toc";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = await getAllPosts();
  // Static export needs at least one path; the placeholder is never linked.
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "_none" }];
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.deck,
    alternates: { canonical: `/posts/${post.slug}/` },
    openGraph: { type: "article", title: post.title, description: post.deck, publishedTime: post.date, images: post.image ? [post.image] : undefined },
  };
}

export default async function PostPage({ params }: Params) {
  const found = await getPost((await params).slug);
  if (!found) notFound();
  const [post] = withImages([found]);
  const cat = categoryBySlug(post.section);
  const url = `${site.url}/posts/${post.slug}/`;
  const toc = tocFor(post.body);
  const partner = post.partnership;

  // Related: same section first, then the newest others.
  const others = withImages((await getAllPosts()).filter((p) => p.slug !== post.slug).map(({ body: _b, ...p }) => p));
  const related = [...others.filter((p) => p.section === post.section), ...others.filter((p) => p.section !== post.section)].slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: post.title,
    description: post.deck,
    datePublished: post.date,
    image: (post.social ?? post.image) ? `${site.url}${post.social ?? post.image}` : undefined,
    author:
      partner?.type === "guest"
        ? { "@type": "Person", name: partner.name, ...(partner.url ? { url: partner.url } : {}) }
        : { "@type": "Person", name: site.author.name, url: site.author.url, sameAs: site.author.sameAs },
    ...(partner?.type === "guest" ? { editor: { "@type": "Person", name: site.author.name, url: site.author.url } } : {}),
    ...(partner?.type === "sponsored" ? { sponsor: { "@type": "Organization", name: partner.name, ...(partner.url ? { url: partner.url } : {}) } } : {}),
    publisher: { "@type": "Organization", name: site.nameInline, url: site.url },
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="site-frame grid grid-cols-1 gap-x-10 pt-6 md:pt-10 lg:grid-cols-[13rem_minmax(0,1fr)] xl:grid-cols-[13rem_minmax(0,44rem)_20rem] xl:justify-between">
        {/* Header: full width of the grid, matching the cover below */}
        <header className="col-span-full grid min-w-0 grid-cols-1 gap-6">
          <Breadcrumbs items={[...(cat ? [{ label: cat.label, href: `/category/${cat.slug}/` }] : []), { label: post.title }]} />
          <div className="flex flex-wrap gap-2">
            <PartnerLabel post={post} />
            <CategoryBadge slug={post.section} linked />
            <LevelBadge level={post.level} />
          </div>
          <h1 className="heading max-w-[20ch] text-balance text-display lg:max-w-[24ch]">{post.title}</h1>
          {post.deck && <p className="max-w-3xl text-lead font-medium">{post.deck}</p>}
          <div className="flex flex-wrap items-center justify-between gap-4 border-y-2 border-fg py-4">
            <Byline partnership={partner}>
              <ArticleMeta post={post} />
            </Byline>
            <ShareButtons url={url} title={post.title} />
          </div>
          {partner?.type === "sponsored" && (
            <p className="max-w-3xl border-l-[6px] border-accent bg-surface-2 px-4 py-3 text-small">
              <span className="font-semibold">Sponsored by{" "}
                {partner.url ? (
                  <a href={partner.url} rel="sponsored noopener" target="_blank" className="underline decoration-2 underline-offset-4 hover:text-accent">{partner.name}</a>
                ) : (
                  partner.name
                )}
                .</span>{" "}
              {partner.note ?? `${partner.name} paid for this post. They did not see it before it was published, and our editorial policy applies as usual.`}{" "}
              <a href="/editorial-policy/" className="underline decoration-2 underline-offset-4 hover:text-accent">Editorial policy</a>
            </p>
          )}
        </header>

        {/* Cover: full width of the grid */}
        <div className="col-span-full mt-8 md:mt-10">
          <Media ratio="aspect-[16/9] md:aspect-[21/9]" className="border-2 border-fg">
            <Cover src={post.image} srcSet={post.imageSet} priority zoom={false} sizes="(min-width: 1440px) 1296px, 100vw" />
            <PartnerTab post={post} size="lg" />
          </Media>
        </div>

        {/* Table of contents */}
        <div className="mt-8 lg:col-start-1 lg:row-start-3 lg:mt-12">
          <div className="lg:sticky lg:top-24">
            <TableOfContents items={toc} />
          </div>
        </div>

        {/* Reading column */}
        <div className="mt-8 min-w-0 lg:col-start-2 lg:row-start-3 lg:mt-12">
          {post.testedOn.length > 0 && (
            <section aria-label="Test results" className="mb-10 overflow-hidden border-2 border-fg bg-surface">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-fg bg-inverse px-5 py-3 text-inverse-fg">
                <p className="label"><span className="text-lime">✓</span> Tested in the FossNoobs lab · {formatDate(post.date)}</p>
                {post.verdict && <VerdictBadge verdict={post.verdict} />}
              </div>
              <ul className="grid sm:grid-cols-2">
                {post.testedOn.map((t) => (
                  <li key={t.distro} className="flex items-center justify-between gap-3 border-b border-hairline px-5 py-3 sm:odd:border-r sm:odd:border-r-hairline">
                    <span className="text-small font-semibold">{t.distro} <span className="font-normal text-fg-muted">{t.version}</span></span>
                    <VerdictBadge verdict={t.verdict} />
                  </li>
                ))}
              </ul>
              {post.ciUrl && (
                <a href={post.ciUrl} target="_blank" rel="noopener" className="label flex min-h-11 items-center px-5 underline decoration-2 underline-offset-4 hover:text-accent">
                  View the raw test logs ↗
                </a>
              )}
            </section>
          )}

          <div className="prose-fn">
            <Body body={post.body} sponsored={partner?.type === "sponsored"} />
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t-2 border-fg pt-6">
            <p className="text-small font-semibold">Found this useful? Share it.</p>
            <ShareButtons url={url} title={post.title} />
          </div>

          <div className="mt-10">
            <AuthorBox note={post.reviewerNote} partnership={partner} />
          </div>
        </div>

        {/* Right rail */}
        <div className="mt-12 lg:col-start-2 xl:col-start-3 xl:row-start-3">
          <SocialSidebar />
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="site-frame mt-16 md:mt-24">
          <SectionHeader id="related-title" title="Keep reading" path="related" href={cat ? `/category/${cat.slug}/` : "/articles/"} action={cat ? `More ${cat.label}` : "All articles"} />
          <div className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ArticleCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
