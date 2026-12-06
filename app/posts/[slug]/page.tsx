import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CategoryTag, LevelTag, VerdictTag } from '@/components/Pill';
import { PostCard } from '@/components/PostCard';
import { Thumb } from '@/components/Thumb';
import { Body } from '@/components/Body';
import { formatDate, getAllPosts, getPost } from '@/lib/posts';
import { SocialSidebar } from '@/components/SocialSidebar';
import { site } from '@/lib/site';

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = await getAllPosts();
  // Static export needs at least one path; the placeholder is never linked.
  return posts.length
    ? posts.map((p) => ({ slug: p.slug }))
    : [{ slug: '_none' }];
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.deck,
    alternates: { canonical: `/posts/${post.slug}/` },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.deck,
      publishedTime: post.date,
      images: post.image ? [post.image] : undefined,
    },
  };
}

export default async function PostPage({ params }: Params) {
  const post = await getPost((await params).slug);
  if (!post) notFound();

  const related = (await getAllPosts())
    .filter((p) => p.slug !== post.slug && p.section === post.section)
    .slice(0, 4);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: post.title,
    description: post.deck,
    datePublished: post.date,
    author: { '@type': 'Organization', name: site.nameInline, url: site.url },
    reviewedBy: {
      '@type': 'Organization',
      name: site.nameInline,
      url: site.url,
    },
  };

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="site-frame section-y">
        <div className="panel w-full">
          <header className="px-5 py-10 md:px-10 md:py-12">
            <div className="flex flex-wrap gap-2">
              <CategoryTag slug={post.section} linked />
              <LevelTag level={post.level} />
            </div>
            <h1 className="mt-6 heading text-h1">{post.title}</h1>
            {post.deck && (
              <p className="mt-5 max-w-[72ch] text-[1.125rem] text-ink-muted">
                {post.deck}
              </p>
            )}
            <p className="mt-6 meta">
              <time dateTime={post.date}>{formatDate(post.date)}</time> ·{' '}
              {post.readingMinutes} min · Reviewed by {site.reviewer}
            </p>
          </header>

          {post.image && (
            <div className="aspect-[16/9] overflow-hidden border-y border-line">
              <Thumb post={post} size="large" priority />
            </div>
          )}

          {post.testedOn.length > 0 && (
            <section
              aria-label="Test results"
              className="mx-5 mt-10 border border-line bg-paper md:mx-10"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
                <p className="label text-label-sm">
                  ✓ Tested in the FossNoobs lab · {formatDate(post.date)}
                </p>
                {post.verdict && <VerdictTag verdict={post.verdict} />}
              </div>
              <ul className="grid sm:grid-cols-2 lg:grid-cols-4">
                {post.testedOn.map((t) => (
                  <li
                    key={t.distro}
                    className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:border-r lg:border-b-0 last:border-r-0"
                  >
                    <span className="heading text-h3">
                      {t.distro}{' '}
                      <span className="text-ink-muted">{t.version}</span>
                    </span>
                    <span>
                      <VerdictTag verdict={t.verdict} />
                    </span>
                  </li>
                ))}
              </ul>
              {post.ciUrl && (
                <div className="border-t border-line px-5 py-4">
                  <a
                    href={post.ciUrl}
                    className="label text-label-sm text-orange-deep underline underline-offset-2 hover:text-ink"
                    target="_blank"
                    rel="noopener"
                  >
                    View the raw test logs ↗
                  </a>
                </div>
              )}
            </section>
          )}

          <div className="grid lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="prose-fn max-w-none px-5 py-10 md:px-10 md:py-12 [&>*]:max-w-[70ch]">
              <Body body={post.body} />
            </div>
            <SocialSidebar />
          </div>

          {post.reviewerNote && (
            <aside
              className="border-t border-line bg-coffee px-5 py-10 text-white md:px-10 md:py-12"
              aria-label="Reviewer's note"
            >
              <p className="label text-lime-text">Reviewer&apos;s note</p>
              <p className="mt-5 max-w-[60ch] heading text-h2">
                {post.reviewerNote}
              </p>
              <p className="mt-5 label text-label-sm text-white/65">
                The FossNoobs team
              </p>
            </aside>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="band">
          <h2 id="related-title" className="section-title mb-8">
            More in this section
          </h2>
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
