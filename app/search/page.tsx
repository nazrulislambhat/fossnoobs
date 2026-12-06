import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/ui/Navigation";
import { RowSkeleton } from "@/components/ui/Skeleton";
import { SearchPage } from "./SearchPage";

export const metadata: Metadata = {
  title: "Search",
  description: "Search FossNoobs articles.",
  alternates: { canonical: "/search/" },
  robots: { index: false, follow: true },
};

export default function Search() {
  return (
    <div className="site-frame pt-6 md:pt-10">
      <Breadcrumbs items={[{ label: "Search" }]} />
      <Suspense fallback={<div className="mt-10 grid max-w-[48rem] gap-2"><RowSkeleton /><RowSkeleton /></div>}>
        <SearchPage />
      </Suspense>
    </div>
  );
}
