import { getAllPosts } from "@/lib/posts";
import { categoryBySlug, site } from "@/lib/site";

// RSS 2.0 feed, written to out/feed.xml at build time.
export const dynamic = "force-static";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const posts = (await getAllPosts()).slice(0, 30);
  const items = posts
    .map((p) => {
      const url = `${site.url}/posts/${p.slug}/`;
      const img = p.image ? `${site.url}${p.image}` : undefined;
      return `    <item>
      <title>${esc((p.partnership ? (p.partnership.type === "sponsored" ? "Sponsored: " : "Guest post: ") : "") + p.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(p.date + "T08:00:00Z").toUTCString()}</pubDate>
      <category>${esc(categoryBySlug(p.section)?.label ?? p.section)}</category>
      <description>${esc(p.deck)}</description>${img ? `\n      <enclosure url="${img}" type="image/jpeg" length="0"/>` : ""}
    </item>`;
    })
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(site.nameInline)}</title>
    <link>${site.url}/</link>
    <description>${esc(site.description)}</description>
    <language>en-gb</language>
    <atom:link href="${site.url}/feed.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
