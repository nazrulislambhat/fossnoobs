/**
 * Responsive cover image. Covers are abstract art, so they are decorative (alt="").
 * `srcSet` comes from lib/images.ts at build time; `sizes` should match the slot.
 * Wrap in an element with a fixed aspect ratio; the image fills it.
 */
export function Cover({
  src,
  srcSet,
  sizes = "(min-width: 1024px) 33vw, 100vw",
  priority = false,
  zoom = true,
  className = "",
}: {
  src?: string;
  srcSet?: string;
  sizes?: string;
  priority?: boolean;
  zoom?: boolean;
  className?: string;
}) {
  if (!src) return <div aria-hidden="true" className={`h-full w-full bg-surface-2 ${className}`} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt=""
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      width={1920}
      height={1080}
      className={`h-full w-full object-cover ${zoom ? "zoom-img" : ""} ${className}`}
    />
  );
}

/** Rounded media box with a fixed ratio and a 1px inner border. */
export function Media({ children, ratio = "aspect-[16/9]", className = "" }: { children: React.ReactNode; ratio?: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-card bg-surface-2 ${ratio} ${className}`}>
      {children}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-card ring-1 ring-inset ring-black/5 dark:ring-white/5" />
    </div>
  );
}
