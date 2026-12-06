import { CalendarIcon, ClockIcon } from "@/components/Icons";
import { formatDate, type PostMeta } from "@/lib/format";
import { site } from "@/lib/site";

const Dot = () => <span aria-hidden="true" className="h-1 w-1 rounded-full bg-border-strong" />;

/** Author, date and reading time. `author` shows the byline (the team; no personal names). */
export function ArticleMeta({ post, author = false, className = "" }: { post: Pick<PostMeta, "date" | "readingMinutes">; author?: boolean; className?: string }) {
  return (
    <p className={`meta flex-wrap gap-x-2.5 gap-y-1 ${className}`}>
      {author && (
        <>
          <span className="font-medium text-fg">{site.nameInline} team</span>
          <Dot />
        </>
      )}
      <span className="inline-flex items-center gap-1.5">
        <CalendarIcon />
        <time dateTime={post.date}>{formatDate(post.date)}</time>
      </span>
      <Dot />
      <span className="inline-flex items-center gap-1.5">
        <ClockIcon />
        {post.readingMinutes} min read
      </span>
    </p>
  );
}
