"use client";

import Link from "next/link";
import { useState } from "react";
import { CategoryPill } from "./Pill";
import { Thumb } from "./Thumb";
import type { PostMeta } from "@/lib/posts";

export function Hero({ posts }: { posts: PostMeta[] }) {
  const [active, setActive] = useState(0);
  const post = posts[active];
  if (!post) return null;

  return (
    <section aria-label="Top stories" className="site-frame">
      <div className="relative isolate flex min-h-[480px] overflow-hidden rounded-lg bg-black md:min-h-[640px]">
        {post.image ? (
          <div key={post.slug} className="absolute inset-0 -z-10 animate-fadein">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.image} alt={post.imageAlt ?? ""} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
          </div>
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 opacity-40 [background-image:radial-gradient(#ffee54_1px,transparent_1px)] [background-size:24px_24px]"
          />
        )}

        <div className="flex w-full flex-col justify-end gap-6 p-5 md:flex-row md:items-end md:justify-between md:p-8">
          <div key={post.slug} className="max-w-[46rem] animate-fadein">
            <div className="mb-4 flex flex-wrap gap-2">
              <CategoryPill slug={post.format} linked={false} />
            </div>
            <h1 className="text-display text-yellow">
              <Link href={`/posts/${post.slug}/`} className="hover:underline decoration-2 underline-offset-4">
                {post.title}
              </Link>
            </h1>
            {post.deck && <p className="mt-3 text-large text-white">{post.deck}</p>}
            <Link href={`/posts/${post.slug}/`} className="btn mt-6 border-[1.5px] border-yellow text-yellow hover:bg-yellow hover:text-black" aria-label={`Read: ${post.title}`}>
              Read
            </Link>
          </div>

          {posts.length > 1 && (
            <ul className="flex flex-wrap gap-2" aria-label="Choose a story">
              {posts.map((p, i) => (
                <li key={p.slug}>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-pressed={i === active}
                    aria-label={p.title}
                    className={`block h-11 w-11 overflow-hidden rounded-md border-2 transition-[border-color,opacity] duration-300 md:h-16 md:w-16 ${
                      i === active ? "border-yellow" : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Thumb post={p} size="mini" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
