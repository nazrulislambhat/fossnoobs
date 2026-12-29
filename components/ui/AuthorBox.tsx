import Link from "next/link";
import { site } from "@/lib/site";

/** Avatar: the app icon (white square mark, orange beak, on black). Never the mark on orange: the beak disappears. */
export function TeamAvatar({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const box = size === "sm" ? "h-8 w-8" : size === "lg" ? "h-16 w-16" : "h-11 w-11";
  return (
    <span aria-hidden="true" className={`block shrink-0 overflow-hidden border-2 border-fg ${box}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon-192.png" alt="" className="h-full w-full" />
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
          By <Link href="/about/#who-is-behind-it" className="title-link">{site.author.display}</Link>
        </p>
        {children}
      </div>
    </div>
  );
}

/** Author profile at the end of an article, with the reviewer's note when there is one. */
export function AuthorBox({ note }: { note?: string }) {
  return (
    <aside aria-label="About the authors" className="border-2 border-fg bg-surface p-6 md:p-8">
      <div className="flex items-start gap-4">
        <TeamAvatar size="lg" />
        <div className="grid gap-2">
          <p className="label text-fg-muted">Edited and tested by</p>
          <p className="heading text-h3">{site.author.display}</p>
          <p className="max-w-[60ch] text-small text-fg-muted">
            {site.author.bio}
          </p>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-small font-semibold">
            <a href={site.author.url} className="text-link hover:text-link-hover" rel="author">nazrulislam.dev</a>
            <Link href="/how-we-test/" className="text-link hover:text-link-hover">How we test</Link>
            <Link href="/editorial-policy/" className="text-link hover:text-link-hover">Editorial policy</Link>
          </p>
        </div>
      </div>
      {note && (
        <div className="mt-6 border-t-2 border-fg pt-6">
          <p className="label text-fg-muted">Reviewer&apos;s note</p>
          <p className="mt-2 font-serif text-h4 leading-relaxed text-fg">{note}</p>
        </div>
      )}
    </aside>
  );
}
