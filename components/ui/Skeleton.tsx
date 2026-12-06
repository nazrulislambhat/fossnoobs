/** Loading placeholders that match the card shapes (shimmer stops under reduced motion). */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton ${className}`} />;
}

export function CardSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-4">
      <Skeleton className="aspect-[16/9] w-full rounded-card" />
      <Skeleton className="h-5 w-20" />
      <Skeleton className="h-6 w-full" />
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  );
}

export function RowSkeleton() {
  return (
    <div aria-hidden="true" className="grid grid-cols-[minmax(0,1fr)_6rem] items-center gap-4 py-3">
      <div className="grid gap-2">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-4 w-1/3" />
      </div>
      <Skeleton className="aspect-[4/3] w-full rounded-card" />
    </div>
  );
}
