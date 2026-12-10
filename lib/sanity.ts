import fs from "node:fs";
import { createClient, type SanityClient } from "@sanity/client";
import { createImageUrlBuilder } from "@sanity/image-url";

/**
 * Content source.
 * - Default: posts and pages come from the FossNoobs Sanity project (published documents only).
 * - SANITY_FIXTURE=<file.json>: read the same shape from a local export (for offline builds).
 * - CONTENT_SOURCE=files: use the MDX files in content/ instead.
 */
const projectId = process.env.CONTENT_SOURCE === "files" ? undefined : process.env.SANITY_PROJECT_ID || "6gabck9o";
const dataset = process.env.SANITY_DATASET || "production";
const fixture = process.env.CONTENT_SOURCE === "files" ? undefined : process.env.SANITY_FIXTURE;

export const sanityEnabled = Boolean(projectId || fixture);

let client: SanityClient | null = null;
function getClient() {
  if (!client) client = createClient({ projectId: projectId!, dataset, apiVersion: "2025-02-19", useCdn: false, perspective: "published" });
  return client;
}

const builder = projectId ? createImageUrlBuilder({ projectId, dataset }) : null;

type ImageRef = { asset?: { _ref?: string; url?: string } } | undefined | null;

/** Absolute URL for a Sanity image (or undefined). Width caps the download size. */
export function imageUrl(img: ImageRef, width?: number): string | undefined {
  if (!img?.asset) return undefined;
  if (img.asset.url) return img.asset.url; // fixture exports carry resolved URLs
  if (!builder || !img.asset._ref) return undefined;
  let b = builder.image(img).auto("format");
  if (width) b = b.width(width);
  return b.url();
}

let fixtureData: { posts: unknown[]; pages: unknown[] } | null = null;

export async function fetchSanity<T>(kind: "posts" | "pages", query: string): Promise<T> {
  if (fixture) {
    fixtureData ??= JSON.parse(fs.readFileSync(fixture, "utf8"));
    return fixtureData![kind] as T;
  }
  return getClient().fetch<T>(query);
}
