import Link from "next/link";
import { categoryBySlug } from "@/lib/site";
import { levels, type Level, type Verdict } from "@/lib/format";

/** Section badge: peach in light mode, a deep orange tint in dark mode. */
export function CategoryBadge({ slug, linked = false, className = "" }: { slug: string; linked?: boolean; className?: string }) {
  const cat = categoryBySlug(slug);
  if (!cat) return null;
  const cls = `tag bg-accent-soft text-fg ${className}`;
  return linked ? (
    <Link href={`/category/${cat.slug}/`} className={`${cls} relative z-10 transition-colors duration-150 hover:bg-accent hover:text-accent-fg`}>
      {cat.label}
    </Link>
  ) : (
    <span className={cls}>{cat.label}</span>
  );
}

/** Level badge: outline with 1–3 filled dots. */
export function LevelBadge({ level, className = "" }: { level?: Level; className?: string }) {
  if (!level) return null;
  const l = levels[level];
  return (
    <span className={`tag border border-border-strong text-fg-muted ${className}`} title={l.blurb}>
      <span aria-hidden="true" className="flex gap-0.5">
        {[1, 2, 3].map((i) => (
          <span key={i} className={`h-1.5 w-1.5 rounded-full ${i <= l.dots ? "bg-accent" : "bg-border-strong"}`} />
        ))}
      </span>
      {l.label}
    </span>
  );
}

const verdictStyle: Record<Verdict, { label: string; cls: string; mark: string }> = {
  works: { label: "Works", cls: "bg-lime text-ink", mark: "✓" },
  "works-with-fix": { label: "Works with fix", cls: "bg-peach text-ink", mark: "~" },
  broken: { label: "Broken", cls: "bg-orange text-coffee", mark: "✕" },
};

export function VerdictBadge({ verdict }: { verdict: Verdict }) {
  const v = verdictStyle[verdict];
  return (
    <span className={`tag ${v.cls}`}>
      <span aria-hidden="true">{v.mark}</span>
      {v.label}
    </span>
  );
}

export function NewBadge() {
  return <span className="tag bg-lime text-ink">New</span>;
}
