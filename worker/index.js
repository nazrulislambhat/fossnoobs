// fossnoobs.com Worker.
// Pages, CSS and JS come from the static export (./out, the ASSETS binding).
// Images and videos under /images/* come from the Cloudflare R2 bucket (the MEDIA binding),
// so they don't have to live in the git repo. Their URLs stay the same: fossnoobs.com/images/...
// If a file isn't in R2 yet, the request falls through to the static export.

const CACHE = "public, max-age=3600, s-maxage=86400";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const method = request.method;

    if (url.pathname.startsWith("/images/") && (method === "GET" || method === "HEAD") && env.MEDIA) {
      const key = decodeURIComponent(url.pathname.slice(1)); // "images/<slug>/cover.jpg"
      const object = await env.MEDIA.get(key, { range: request.headers, onlyIf: request.headers });

      if (object) {
        const headers = new Headers();
        object.writeHttpMetadata(headers);
        headers.set("etag", object.httpEtag);
        headers.set("cache-control", CACHE);
        headers.set("accept-ranges", "bytes");

        // onlyIf matched (If-None-Match / If-Modified-Since): no body.
        if (!("body" in object)) return new Response(null, { status: 304, headers });

        let status = 200;
        if (request.headers.has("range") && object.range) {
          const r = object.range;
          const start = r.suffix != null ? object.size - r.suffix : r.offset ?? 0;
          const length = r.suffix != null ? r.suffix : r.length ?? object.size - start;
          headers.set("content-range", `bytes ${start}-${start + length - 1}/${object.size}`);
          headers.set("content-length", String(length));
          status = 206;
        } else {
          headers.set("content-length", String(object.size));
        }
        return new Response(method === "HEAD" ? null : object.body, { status, headers });
      }
    }

    return env.ASSETS.fetch(request);
  },
};
