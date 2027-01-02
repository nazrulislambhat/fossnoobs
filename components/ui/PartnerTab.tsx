import { PARTNER_LABEL, type PostMeta } from "@/lib/format";

/*
 * Sponsored / guest label, "corner tab" design (Jan 2027).
 *   Sponsored: black tab, white mono capitals, a small orange square.
 *   Guest post: white tab with a black 2px edge, black capitals.
 * <PartnerTab> sits in the top-left corner of a thumbnail (its parent must be `relative`).
 * <PartnerLabel> is the same tab inline, for places without a thumbnail.
 */

const SIZES = {
  sm: "gap-1 px-1.5 py-0.5 text-[0.625rem]",
  md: "gap-1.5 px-2.5 py-1.5 text-label",
  lg: "gap-2 px-4 py-2.5 text-small",
} as const;
const DOT = { sm: "h-1.5 w-1.5", md: "h-2 w-2", lg: "h-2.5 w-2.5" } as const;

function Tab({ type, size, className }: { type: "sponsored" | "guest"; size: keyof typeof SIZES; className: string }) {
  const look =
    type === "sponsored"
      ? "bg-ink text-white"
      : "bg-white text-ink border-ink";
  return (
    <span className={`inline-flex items-center font-mono font-medium uppercase leading-none tracking-[0.06em] ${SIZES[size]} ${look} ${className}`}>
      {type === "sponsored" && <span aria-hidden="true" className={`${DOT[size]} shrink-0 bg-orange`} />}
      {PARTNER_LABEL[type]}
    </span>
  );
}

export function PartnerTab({ post, size = "md" }: { post: Pick<PostMeta, "partnership">; size?: keyof typeof SIZES }) {
  if (!post.partnership) return null;
  const edge = post.partnership.type === "guest" ? "border-r-2 border-b-2" : "";
  return <Tab type={post.partnership.type} size={size} className={`absolute left-0 top-0 z-10 ${edge}`} />;
}

export function PartnerLabel({ post, size = "md", className = "" }: { post: Pick<PostMeta, "partnership">; size?: keyof typeof SIZES; className?: string }) {
  if (!post.partnership) return null;
  const edge = post.partnership.type === "guest" ? "border-2" : "border-2 border-ink";
  return <Tab type={post.partnership.type} size={size} className={`${edge} ${className}`} />;
}
