import Link from "next/link";
import { Wordmark } from "./Header";
import { categories, site } from "@/lib/site";

export function FollowPanel() {
  return (
    <section id="follow" className="site-frame" aria-labelledby="follow-title">
      <div className="rounded-lg bg-black px-5 py-16 text-white md:px-12 md:py-20" data-reveal>
        <span className="pill border-[1.5px] border-white">Follow the lab</span>
        <h2 id="follow-title" className="mt-5 max-w-[22ch] text-h2 text-yellow">
          Every test, as a short terminal recording.
        </h2>
        <ul className="mt-8 flex flex-wrap gap-3">
          <li><a className="btn bg-yellow text-black" href={site.social.youtube} rel="me noopener" target="_blank">YouTube Shorts ↗</a></li>
          <li><a className="btn bg-yellow text-black" href={site.social.x} rel="me noopener" target="_blank">X ↗</a></li>
          <li><a className="btn bg-yellow text-black" href={site.social.instagram} rel="me noopener" target="_blank">Instagram ↗</a></li>
        </ul>
      </div>
    </section>
  );
}

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-30 bg-cream">
      <div className="site-frame grid gap-10 py-16 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <Link href="/" className="text-h3" aria-label={`${site.nameInline} home`}>
            <Wordmark />
          </Link>
          <p className="mt-3 max-w-[40ch] text-grey">{site.description}</p>
        </div>
        <nav aria-label="Formats">
          <p className="text-pill font-semibold uppercase">Formats</p>
          <ul className="mt-3 space-y-2">
            {categories.filter((c) => c.kind === "format").map((c) => (
              <li key={c.slug}><Link className="hover:underline" href={`/category/${c.slug}/`}>{c.label}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="About">
          <p className="text-pill font-semibold uppercase">About</p>
          <ul className="mt-3 space-y-2">
            <li><Link className="hover:underline" href="/how-we-test/">How we test</Link></li>
            <li><a className="hover:underline" href={site.social.x} rel="me noopener" target="_blank">X ↗</a></li>
            <li><a className="hover:underline" href={site.social.youtube} rel="me noopener" target="_blank">YouTube ↗</a></li>
          </ul>
        </nav>
      </div>
      <div className="site-frame border-t border-black/10 py-6 text-small text-grey">
        © {year} {site.owner}. {site.nameInline} is a {site.owner.replace(" LLC", "")} publication.
      </div>
    </footer>
  );
}
