"use client";

import { useEffect, useState } from "react";
import { CheckIcon, LinkIcon, LinkedInIcon, RedditIcon, ShareIcon, XIcon } from "@/components/Icons";

/** Share links (no third-party scripts) + copy link + the device share sheet where available. */
export function ShareButtons({ url, title, layout = "row" }: { url: string; title: string; layout?: "row" | "column" }) {
  const [copied, setCopied] = useState(false);
  const [native, setNative] = useState(false);
  useEffect(() => setNative(typeof navigator !== "undefined" && "share" in navigator), []);

  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { label: "X", Icon: XIcon, href: `https://x.com/intent/post?url=${u}&text=${t}&via=fossnoobs` },
    { label: "LinkedIn", Icon: LinkedInIcon, href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { label: "Reddit", Icon: RedditIcon, href: `https://www.reddit.com/submit?url=${u}&title=${t}` },
  ];
  const btn = "inline-flex h-10 w-10 items-center justify-center rounded-control border border-border bg-surface text-fg transition-colors duration-150 hover:border-fg hover:bg-surface-2";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <div className={`flex gap-2 ${layout === "column" ? "flex-col" : "flex-wrap items-center"}`}>
      {links.map(({ label, Icon, href }) => (
        <a key={label} href={href} target="_blank" rel="noopener" className={btn} aria-label={`Share on ${label}`} title={`Share on ${label}`}>
          <Icon className="h-4 w-4" />
        </a>
      ))}
      <button type="button" onClick={copy} className={btn} aria-label={copied ? "Link copied" : "Copy link"} title="Copy link">
        {copied ? <CheckIcon className="h-4 w-4 text-link" /> : <LinkIcon className="h-4 w-4" />}
      </button>
      {native && (
        <button type="button" onClick={() => navigator.share({ url, title }).catch(() => {})} className={btn} aria-label="More sharing options" title="Share">
          <ShareIcon className="h-4 w-4" />
        </button>
      )}
      <span aria-live="polite" className="sr-only">{copied ? "Link copied to clipboard" : ""}</span>
    </div>
  );
}
