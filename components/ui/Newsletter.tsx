import { RssIcon, socialLinks } from "@/components/Icons";
import { site } from "@/lib/site";
import { Scene3D } from "./Scene3D";

/*
 * "Stay in the loop" block: RSS and social follows. FossNoobs has no email list yet,
 * so there is no email form (a form that goes nowhere would mislead readers). When a
 * newsletter provider is added, put its form in the slot marked below.
 */
export function Newsletter({ variant = "band" }: { variant?: "band" | "compact" }) {
  const social = site.social as Record<string, string>;

  if (variant === "compact") {
    return (
      <section aria-labelledby="loop-compact" className="panel relative isolate overflow-hidden p-6">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 -z-10 h-32 w-32 rounded-full bg-accent/15 blur-2xl" />
        <p className="label text-fg-muted"><span className="text-accent">$</span> subscribe</p>
        <h2 id="loop-compact" className="heading mt-2 text-h3">Never miss a post</h2>
        <p className="mt-2 text-small text-fg-muted">One new Linux story a day. Follow on your favourite platform or grab the RSS feed.</p>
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
    <section
      aria-labelledby="loop-title"
      data-tilt="0"
      data-reveal
      className="spotlight spotlight-dark relative isolate overflow-hidden rounded-panel bg-inverse text-inverse-fg shadow-xl"
    >
      {/* Faint grid + warm glow for depth. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:40px_40px] [mask-image:radial-gradient(ellipse_at_70%_40%,#000,transparent_70%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 -z-10 h-96 w-96 rounded-full bg-orange/25 blur-3xl" />
      <div className="relative z-[2] grid items-center gap-10 p-6 md:p-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16 lg:p-14">
        <div>
          <p className="label text-white/60"><span className="text-orange">$</span> subscribe --daily</p>
          <h2 id="loop-title" className="heading mt-3 max-w-[20ch] text-h1">One Linux story a day, wherever you read.</h2>
          <p className="mt-4 max-w-[52ch] text-white/70">Release news, tested guides and distro picks. Follow FossNoobs on your favourite platform, or add the RSS feed to your reader.</p>
          {/* Newsletter form slot: add an email form here once a provider is set up. */}
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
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
        <Scene3D className="mx-auto hidden md:block lg:mr-6" />
      </div>
    </section>
  );
}
