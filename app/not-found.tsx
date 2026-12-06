import Link from "next/link";

export default function NotFound() {
  return (
    <div className="site-frame pt-10 md:pt-16">
      <div className="overflow-hidden rounded-card bg-code-bg text-code-fg">
        <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-orange" />
          <span className="h-2.5 w-2.5 rounded-full bg-peach/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-lime/70" />
        </div>
        <div className="px-6 py-12 md:px-12 md:py-16">
          <p className="font-mono text-small text-white/60"><span className="text-orange">$</span> cd this-page</p>
          <p className="font-mono text-small text-white/60">bash: cd: this-page: No such file or directory</p>
          <h1 className="heading mt-8 text-display">404. <span className="text-orange">Page not found.</span></h1>
          <p className="mt-4 max-w-[52ch] text-white/70">The page may have moved, or the link may be wrong. Try the latest articles or search.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/" className="btn-primary">Back to the homepage</Link>
            <Link href="/search/" className="btn-on-dark">Search articles</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
