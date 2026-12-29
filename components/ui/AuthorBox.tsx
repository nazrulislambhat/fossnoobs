import Link from "next/link";
import { site } from "@/lib/site";

/** Team avatar: the penguin mark on a soft tile. */
export function TeamAvatar({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const box = size === "sm" ? "h-8 w-8" : size === "lg" ? "h-16 w-16" : "h-11 w-11";
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-card border border-border bg-accent-soft ${box}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-symbol.svg" alt="" className="h-3/5 w-auto" />
    </span>
  );
}

/** Byline row for the article header. */
export function Byline({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <TeamAvatar />
      <div className="grid gap-0.5">
        <p className="text-small font-semibold text-fg">
          By <Link href="/about/" className="title-link">{site.nameInline}</Link>
        </p>
        {children}
      </div>
    </div>
  );
}

/** Author profile at the end of an article, with the reviewer's note when there is one. */
export function AuthorBox({ note }: { note?: string }) {
  return (
    <aside aria-label="About the authors" className="rounded-card border border-border bg-surface p-6 md:p-8">
      <div className="flex items-start gap-4">
        <TeamAvatar size="lg" />
        <div className="grid gap-2">
          <p className="label text-fg-muted">Written and reviewed by</p>
          <p className="heading text-h3">{site.nameInline}</p>
          <p className="max-w-[60ch] text-small text-fg-muted">
            A one-person, independent Linux publication from India. Facts are checked against official sources, guides with commands are run in clean systems first, and a person approves every post.
          </p>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-small font-semibold">
            <Link href="/how-we-test/" className="text-link hover:text-link-hover">How we test</Link>
            <Link href="/editorial-policy/" className="text-link hover:text-link-hover">Editorial policy</Link>
          </p>
        </div>
      </div>
      {note && (
        <div className="mt-6 border-t border-border pt-6">
          <p className="label text-fg-muted">Reviewer&apos;s note</p>
          <p className="mt-2 font-display text-h4 leading-relaxed text-fg">{note}</p>
        </div>
      )}
    </aside>
  );
}
