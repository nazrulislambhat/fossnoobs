import { categoryBySlug } from "@/lib/site";
import type { PostMeta } from "@/lib/posts";

const grounds: Record<string, string> = {
  yellow: "bg-yellow text-black",
  blue: "bg-blue text-white",
  orange: "bg-orange text-black",
  maroon: "bg-maroon text-yellow",
  forest: "bg-forest text-yellow",
  navy: "bg-navy text-yellow",
  sky: "bg-sky text-black",
  moss: "bg-moss text-black",
};

/**
 * Post image: the real screenshot when the post has one, otherwise a designed
 * thumbnail in the format's colour with the title set large.
 */
export function Thumb({ post, size = "card", priority = false }: { post: PostMeta; size?: "card" | "hero" | "mini"; priority?: boolean }) {
  if (post.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={post.image}
        alt={post.imageAlt ?? ""}
        loading={priority ? "eager" : "lazy"}
        className="h-full w-full object-cover"
      />
    );
  }
  const cat = categoryBySlug(post.format);
  const ground = grounds[cat?.color ?? "yellow"] ?? grounds.yellow;
  if (size === "mini") return <div aria-hidden="true" className={`h-full w-full ${ground}`} />;
  return (
    <div aria-hidden="true" className={`flex h-full w-full flex-col justify-between p-4 ${ground}`}>
      <span className="font-mono text-pill uppercase opacity-80">$ {cat?.label.toLowerCase().replace(/ /g, "-")}</span>
      <span className={`font-medium tracking-heading ${size === "hero" ? "text-h2" : "max-sm:hidden text-h4 sm:text-large"} line-clamp-3`}>
        {post.title}
      </span>
    </div>
  );
}
