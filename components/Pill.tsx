import Link from "next/link";
import { categoryBySlug, pillStyles, type PillColor } from "@/lib/site";
import type { Verdict } from "@/lib/posts";

export function Pill({ children, color = "outline", className = "" }: { children: React.ReactNode; color?: PillColor; className?: string }) {
  return <span className={`pill ${pillStyles[color]} ${className}`}>{children}</span>;
}

export function CategoryPill({ slug, linked = true }: { slug: string; linked?: boolean }) {
  const cat = categoryBySlug(slug);
  if (!cat) return null;
  const cls = `pill ${pillStyles[cat.color]}`;
  return linked ? (
    <Link href={`/category/${cat.slug}/`} className={cls}>
      {cat.label}
    </Link>
  ) : (
    <span className={cls}>{cat.label}</span>
  );
}

const verdictStyle: Record<Verdict, { label: string; color: PillColor; mark: string }> = {
  works: { label: "Works", color: "forest", mark: "✓" },
  "works-with-fix": { label: "Works with fix", color: "yellow", mark: "~" },
  broken: { label: "Broken", color: "red", mark: "✕" },
};

export function VerdictPill({ verdict }: { verdict: Verdict }) {
  const v = verdictStyle[verdict];
  return (
    <Pill color={v.color}>
      <span aria-hidden="true" className="mr-1">{v.mark}</span>
      {v.label}
    </Pill>
  );
}
