import Link from "next/link";
import { categoryBySlug } from "@/lib/site";
import type { Verdict } from "@/lib/format";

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
