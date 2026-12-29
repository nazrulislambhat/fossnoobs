import { RssIcon, socialLinks } from "@/components/Icons";
import { site } from "@/lib/site";

/*
 * "Stay in the loop" block: RSS and social follows. FossNoobs has no email list yet,
 * so there is no email form (a form that goes nowhere would mislead readers). When a
 * newsletter provider is added, put its form in the slot marked below.
 */
export function Newsletter({ variant = "band" }: { variant?: "band" | "compact" }) {
  const social = site.social as Record<string, string>;

  if (variant === "compact") {
    return (
      <section aria-labelledby="loop-compact" className="rounded-card border border-border bg-surface p-6">
        <p className="label text-fg-muted"><span className="text-accent">$</span> subscribe</p>
        <h2 id="loop-compact" className="heading mt-2 text-h3">Never miss a post</h2>
        <p className="mt-2 text-small text-fg-muted">Three new posts a week: a tested guide, a beginner explainer and the weekly roundup. Follow on your favourite platform or grab the RSS feed.</p>
        <div className="mt-5 grid gap-2">
          <a href="/feed.xml" className="btn-primary justify-start"><RssIcon /> RSS feed</a>
          <div className="grid grid-cols-3 gap-2">
            {socialLinks.map(({ key, label, Icon }) => (
              <a key={key} href={social[key]} target="_blank" rel="me noopener" className="btn-secondary px-0" aria-label={`FossNoobs on ${label}`}>
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="loop-title" className="overflow-hidden rounded-card bg-inverse text-inverse-fg">
      <div className="grid items-center gap-8 p-6 md:p-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:p-12">
        <div>
          <p className="label text-white/60"><span className="text-orange">$</span> subscribe --weekly</p>
          <h2 id="loop-title" className="heading mt-3 max-w-[20ch] text-h1">Three posts a week, wherever you read.</h2>
          <p className="mt-4 max-w-[52ch] text-white/70">Release news, tested guides and distro picks. Follow FossNoobs on your favourite platform, or add the RSS feed to your reader.</p>
          {/* Newsletter form slot: add an email form here once a provider is set up. */}
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap lg:grid lg:w-[22rem] lg:grid-cols-2">
          <li><a href="/feed.xml" className="btn-primary w-full"><RssIcon /> RSS feed</a></li>
          {socialLinks.map(({ key, label, Icon }) => (
            <li key={key}>
              <a href={social[key]} target="_blank" rel="me noopener" className="btn-on-dark w-full">
                <Icon className="h-4 w-4" /> {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
