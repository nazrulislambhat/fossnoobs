import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { CategoryTag, VerdictTag } from "@/components/Pill";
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
    reviewedBy: { "@type": "Organization", name: "StackNothing", url: site.ownerUrl },
  };

  return (
    <article className="site-frame">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="mx-auto max-w-article pt-12 md:pt-16">
        <div className="flex flex-wrap gap-2">
          <CategoryTag slug={post.format} linked />
          {post.topics.map((t) => (
            <CategoryTag key={t} slug={t} linked />
          ))}
        </div>
        <h1 className="mt-6 font-serif text-h1 font-light">{post.title}</h1>
        {post.deck && <p className="mt-5 max-w-[60ch] text-[1.125rem] text-ink-muted">{post.deck}</p>}
        <p className="mt-6 font-mono text-label-sm uppercase text-ink-muted">
          <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readingMinutes} min · FossNoobs lab · Reviewed by {site.reviewer}
        </p>
      </header>

      {post.image && (
        <div className="mx-auto mt-10 aspect-[16/9] max-w-article overflow-hidden border border-line">
          <Thumb post={post} size="large" priority />
        </div>
      )}

      {post.testedOn.length > 0 && (
        <section aria-label="Test results" className="mx-auto mt-10 max-w-article border border-line bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
            <p className="label text-label-sm">Tested on {formatDate(post.date)}</p>
            {post.verdict && <VerdictTag verdict={post.verdict} />}
          </div>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-4">
            {post.testedOn.map((t) => (
              <li key={t.distro} className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:border-r lg:border-b-0 last:border-r-0">
                <span className="font-serif text-h3">
                  {t.distro} <span className="text-ink-muted">{t.version}</span>
                </span>
                <span><VerdictTag verdict={t.verdict} /></span>
              </li>
            ))}
          </ul>
          {post.ciUrl && (
            <div className="border-t border-line px-5 py-4">
              <a href={post.ciUrl} className="label text-label-sm text-orange-deep underline underline-offset-2 hover:text-ink" target="_blank" rel="noopener">
                View the raw test logs ↗
              </a>
            </div>
          )}
        </section>
      )}

      <div className="prose-fn mx-auto mt-12 max-w-article [&>*]:max-w-[70ch]">
        <MDXRemote source={post.body} components={mdxComponents} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }} />
      </div>

      {post.reviewerNote && (
        <aside className="mx-auto mt-14 max-w-article rounded-panel bg-coffee p-8 text-white md:p-12" aria-label="Reviewer's note">
          <p className="label text-lime-text">Reviewer&apos;s note</p>
          <p className="mt-5 max-w-[60ch] font-serif text-h2 font-light">{post.reviewerNote}</p>
          <p className="mt-5 label text-label-sm text-white/65">The StackNothing team</p>
        </aside>
      )}

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="mt-28">
          <h2 id="related-title" className="section-title mb-8">More tests like this</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.slice(0, 3).map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
