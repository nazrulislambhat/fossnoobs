import Link from "next/link";
import { socialLinks } from "@/components/Icons";
import type { PostMeta } from "@/lib/format";
import { categoryBySlug } from "@/lib/site";

/** Coffee band: follow pitch on the left, a slow vertical ticker of recent posts on the right. */
export function FollowBand({ posts, social }: { posts: PostMeta[]; social: Record<string, string> }) {
  const ticker = posts.slice(0, 6);
  const loop = [...ticker, ...ticker];
  return (
    <section id="follow" aria-labelledby="follow-title" className="overflow-hidden bg-coffee text-white">
      <div className="grid items-center gap-10 px-6 py-12 md:px-10 md:py-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:py-0">
        <div className="lg:py-16">
          <p className="label text-lime-text">Follow FossNoobs</p>
          <h2 id="follow-title" className="heading mt-4 max-w-[18ch] text-h1">Linux tips in your feed, every day.</h2>
          <p className="mt-4 max-w-[46ch] text-white/70">Short how-tos, release news and distro picks on YouTube, X and Instagram, and a heads-up when a new post goes live.</p>
          <ul className="mt-8 flex flex-wrap gap-3">
            {socialLinks.map(({ key, label, Icon }, i) => (
              <li key={key}>
                <a href={social[key]} target="_blank" rel="me noopener" className={i === 0 ? "btn-primary" : "btn-on-dark"}>
                  <Icon className="h-4 w-4" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {ticker.length > 2 && (
          <div aria-hidden="true" className="relative hidden h-[420px] overflow-hidden lg:block [mask-image:linear-gradient(to_bottom,transparent,black_15%,black_85%,transparent)]">
            <ul className="ticker flex flex-col">
              {loop.map((p, i) => (
                <li key={`${p.slug}-${i}`} className="mb-3 grid grid-cols-[minmax(0,1fr)_120px] items-center gap-4 border border-white/15 bg-white/[0.04] p-3">
                  <div>
                    <p className="text-label-sm font-medium text-white/60">{categoryBySlug(p.section)?.label} · {p.readingMinutes} min read</p>
                    <p className="heading mt-1.5 line-clamp-2 text-h4">{p.title}</p>
                  </div>
                  <div className="aspect-[16/10] overflow-hidden bg-white/10">
                    {p.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {ticker.length > 0 && (
        <p className="sr-only">
          Recent posts: {ticker.map((p) => p.title).join("; ")}. <Link href="#archive">See all articles</Link>.
        </p>
      )}
    </section>
  );
}
