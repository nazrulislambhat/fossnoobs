import Link from "next/link";
import { Wordmark } from "./Header";
import { categories, site } from "@/lib/site";

/** Coffee panel with a two-line serif headline, second line orange. */
export function CoffeePanel({
  id,
  eyebrow,
  line1,
  line2,
  children,
}: {
  id?: string;
  eyebrow: string;
  line1?: string;
  line2?: string;
  children?: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className="band-flush bg-coffee text-white">
      <div className="site-frame section-y" data-reveal>
        {line1 ? (
          <>
            <p className="label text-lime-text">{eyebrow}</p>
            <h2 id={id ? `${id}-title` : undefined} className="mt-6 font-serif text-display font-light">
              {line1}
              <br />
              <span className="text-orange">{line2}</span>
            </h2>
          </>
        ) : (
          <h2 id={id ? `${id}-title` : undefined} className="label text-lime-text">{eyebrow}</h2>
        )}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}

export function FollowPanel() {
  return (
    <CoffeePanel id="follow" eyebrow="Follow FossNoobs">
      <p className="-mt-2 max-w-[48ch] text-white/65">Short Linux tips, news and how-tos on YouTube, X and Instagram, and a heads-up when a new post goes live.</p>
      <ul className="mt-8 flex flex-wrap gap-3">
        <li><a className="btn-primary" href={site.social.youtube} rel="me noopener" target="_blank">YouTube ↗</a></li>
        <li><a className="btn-on-dark" href={site.social.x} rel="me noopener" target="_blank">X ↗</a></li>
        <li><a className="btn-on-dark" href={site.social.instagram} rel="me noopener" target="_blank">Instagram ↗</a></li>
      </ul>
    </CoffeePanel>
  );
}

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-white/15 bg-coffee text-white">
      <div className="site-frame section-y grid gap-12 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" aria-label={`${site.nameInline} home`}><Wordmark dark className="h-10" /></Link>
          <p className="mt-4 max-w-[36ch] text-small text-white/65">{site.description}</p>
        </div>
        <nav aria-label="Sections">
          <p className="label text-lime-text">Sections</p>
          <ul className="mt-4 space-y-2.5 text-small">
            {categories.map((c) => (
              <li key={c.slug}><Link className="text-white/65 hover:text-orange" href={`/category/${c.slug}/`}>{c.label}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Follow">
          <p className="label text-lime-text">Follow</p>
          <ul className="mt-4 space-y-2.5 text-small">
            <li><a className="text-white/65 hover:text-orange" href={site.social.youtube} rel="me noopener" target="_blank">YouTube ↗</a></li>
            <li><a className="text-white/65 hover:text-orange" href={site.social.x} rel="me noopener" target="_blank">X ↗</a></li>
            <li><a className="text-white/65 hover:text-orange" href={site.social.instagram} rel="me noopener" target="_blank">Instagram ↗</a></li>
          </ul>
        </nav>
        <nav aria-label="About">
          <p className="label text-lime-text">FossNoobs</p>
          <ul className="mt-4 space-y-2.5 text-small">
            {[["About", "/about/"], ["How we test", "/how-we-test/"], ["Contact", "/contact/"], ["Advertise", "/advertise/"], ["Partnerships", "/partnerships/"]].map(([l, h]) => (
              <li key={h}><Link className="text-white/65 hover:text-orange" href={h}>{l}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="site-frame">
        <div className="flex flex-col gap-4 border-t border-white/30 py-6 text-small text-white/65 md:flex-row md:items-center md:justify-between">
          <span>© {year} {site.nameInline}. An independent Linux publication from {site.country}.</span>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {[["Privacy", "/privacy/"], ["Terms", "/terms/"], ["Cookies", "/cookies/"], ["Disclosure", "/disclosure/"], ["Editorial policy", "/editorial-policy/"], ["Accessibility", "/accessibility/"]].map(([l, h]) => (
                <li key={h}><Link className="hover:text-orange" href={h}>{l}</Link></li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
