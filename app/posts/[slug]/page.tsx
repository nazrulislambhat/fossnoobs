import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { CategoryPill, Pill, VerdictPill } from "@/components/Pill";
import { PostCard } from "@/components/PostCard";
import { Thumb } from "@/components/Thumb";
import { mdxComponents } from "@/components/Mdx";
import { formatDate, getAllPosts, getPost } from "@/lib/posts";
import { site } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  const posts = getAllPosts();
  // Static export needs at least one path; the placeholder is never linked.
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "_none" }];
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.deck,
    alternates: { canonical: `/posts/${post.slug}/` },
    openGraph: { type: "article", title: post.title, description: post.deck, publishedTime: post.date, images: post.image ? [post.image] : undefined },
  };
}

export default async function PostPage({ params }: Params) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  const related = getAllPosts()
    .filter((p) => p.slug !== post.slug && (p.format === post.format || p.topics.some((t) => post.topics.includes(t))))
    .slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: post.title,
    description: post.deck,
    datePublished: post.date,
    author: { "@type": "Organization", name: site.nameInline, url: site.url },
    reviewedBy: { "@type": "Person", name: site.reviewer },
  };

  return (
    <article className="site-frame">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="mx-auto max-w-[56rem] pt-10 text-center md:pt-16">
        <div className="flex flex-wrap justify-center gap-2">
          <CategoryPill slug={post.format} />
          {post.topics.map((t) => (
            <CategoryPill key={t} slug={t} />
          ))}
        </div>
        <h1 className="mt-6 text-h1">{post.title}</h1>
        {post.deck && <p className="mx-auto mt-4 max-w-[48ch] text-large text-grey">{post.deck}</p>}
        <p className="mt-6 text-small text-grey">
          By the {site.nameInline} lab · Reviewed by {site.reviewer} · <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readingMinutes} min read
        </p>
      </header>

      {post.image && (
        <div className="mx-auto mt-10 aspect-[16/9] max-w-[72rem] overflow-hidden rounded-lg">
          <Thumb post={post} size="hero" priority />
        </div>
      )}

      {post.testedOn.length > 0 && (
        <section aria-label="Test results" className="mx-auto mt-10 max-w-[70ch] rounded-md border-[1.5px] border-black p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-pill font-semibold uppercase">Tested on {formatDate(post.date)}</p>
            {post.verdict && <VerdictPill verdict={post.verdict} />}
          </div>
          <ul className="mt-4 divide-y divide-black/10">
            {post.testedOn.map((t) => (
              <li key={t.distro} className="flex items-center justify-between gap-3 py-2">
                <span>
                  {t.distro} <span className="text-grey">{t.version}</span>
                </span>
                <VerdictPill verdict={t.verdict} />
              </li>
            ))}
          </ul>
          {post.ciUrl && (
            <a href={post.ciUrl} className="mt-4 inline-block text-link underline underline-offset-2" target="_blank" rel="noopener">
              View the raw test logs ↗
            </a>
          )}
        </section>
      )}

      <div className="prose-fn mx-auto mt-12">
        <MDXRemote source={post.body} components={mdxComponents} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }} />
      </div>

      {post.reviewerNote && (
        <aside className="mx-auto mt-14 max-w-[70ch] rounded-lg bg-black p-6 text-white md:p-8" aria-label="Reviewer's note">
          <Pill className="bg-yellow text-black">Reviewer&apos;s note</Pill>
          <p className="mt-4 text-large">{post.reviewerNote}</p>
          <p className="mt-4 text-small text-white/70">— {site.reviewer}</p>
        </aside>
      )}

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="mt-30">
          <h2 id="related-title" className="mb-8 text-h2">More tests like this</h2>
          <div className="grid gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
