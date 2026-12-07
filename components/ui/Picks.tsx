import type { PostMeta } from "@/lib/format";
import picks from "@/data/picks.json";
import { ArticleCard } from "./ArticleCard";

/** Posts named in data/picks.json, in that order (unknown slugs skipped). */
export function pickPosts(posts: PostMeta[], limit = 5): PostMeta[] {
  const bySlug = new Map(posts.map((p) => [p.slug, p]));
  return picks.slugs.map((s) => bySlug.get(s)).filter((p): p is PostMeta => !!p).slice(0, limit);
}

/** Numbered list of picks (the "popular posts" slot). */
export function PicksList({ posts, title = "Editor's picks", id = "picks-title" }: { posts: PostMeta[]; title?: string; id?: string }) {
  if (!posts.length) return null;
  return (
    <section aria-labelledby={id} className="rounded-card border border-border bg-surface p-6">
      <p className="label text-fg-muted"><span className="text-accent">~/</span>picks</p>
      <h2 id={id} className="heading mt-2 text-h3">{title}</h2>
      <ol className="mt-5 grid gap-5">
        {posts.map((p, i) => (
          <li key={p.slug} className={i ? "border-t border-border pt-5" : ""}>
            <ArticleCard post={p} variant="compact" index={i + 1} />
          </li>
        ))}
      </ol>
    </section>
  );
}
