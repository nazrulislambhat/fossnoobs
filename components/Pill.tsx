import Link from "next/link";
import { categoryBySlug } from "@/lib/site";
import { levels, type Level, type Verdict } from "@/lib/format";

/** Square peach category tag. */
export function CategoryTag({ slug, linked = false }: { slug: string; linked?: boolean }) {
  const cat = categoryBySlug(slug);
  if (!cat) return null;
  const cls = "tag bg-peach text-ink";
  return linked ? (
    <Link href={`/category/${cat.slug}/`} className={`${cls} relative z-10 hover:bg-orange`}>
      {cat.label}
    </Link>
  ) : (
    <span className={cls}>{cat.label}</span>
  );
}

const verdictStyle: Record<Verdict, { label: string; cls: string; mark: string }> = {
  works: { label: "Works", cls: "bg-lime text-ink", mark: "✓" },
  "works-with-fix": { label: "Works with fix", cls: "bg-peach text-ink", mark: "~" },
  broken: { label: "Broken", cls: "bg-orange text-coffee", mark: "✕" },
};

export function VerdictTag({ verdict }: { verdict: Verdict }) {
  const v = verdictStyle[verdict];
  return (
    <span className={`tag ${v.cls}`}>
      <span aria-hidden="true">{v.mark}</span>
      {v.label}
    </span>
  );
}

/** Outline tag with dots: ● Beginner, ●● Intermediate, ●●● Advanced. */
export function LevelTag({ level }: { level?: Level }) {
  if (!level) return null;
  const l = levels[level];
  return (
    <span className="tag border border-ink/60 text-ink" title={l.blurb}>
      <span aria-hidden="true" className="tracking-[-0.1em]">{"●".repeat(l.dots)}{"○".repeat(3 - l.dots)}</span>
      {l.label}
    </span>
  );
}
