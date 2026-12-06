import type { Metadata } from "next";
import { Listing } from "@/components/ui/Listing";
import { getAllPosts } from "@/lib/posts";
import { withImages } from "@/lib/images";
import { articlesHref } from "@/lib/routes";

export const metadata: Metadata = {
  title: "All articles",
  description: "Every FossNoobs article, newest first: Linux news, guides, distro reviews and open-source apps.",
  alternates: { canonical: "/articles/" },
};

export default async function Articles() {
  const posts = withImages((await getAllPosts()).map(({ body: _b, ...p }) => p));
  return (
    <Listing
      title="All articles"
      path="articles"
      description="Everything we've published, newest first. Each post is marked Beginner, Intermediate or Advanced."
      crumbs={[{ label: "All articles" }]}
      posts={posts}
      page={1}
      hrefFor={articlesHref}
    />
  );
}
