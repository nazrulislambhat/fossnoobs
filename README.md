# FossNoobs

Linux, tested this week. A Next.js static site deployed to Cloudflare Pages.

## Develop

```bash
npm install
npm run dev                      # published posts only
SHOW_DRAFTS=1 npm run dev        # also drafts and the layout fixtures in content/fixtures
npm run build                    # static export to out/
```

## Posts

Posts are MDX files in `content/posts/`. Copy `content/posts/_template.mdx`, set `draft: false` to publish.
Front matter carries the format, topics, overall verdict, the distros it was tested on, and the CI log link.
`content/fixtures/` holds layout-preview posts that only load with `SHOW_DRAFTS=1`; they never ship.

## Images

Every post gets images made from its real test results, never stock or AI art:

```bash
npm run images -- <test-slug>     # needs Chrome; set CHROME_PATH if it isn't /usr/bin/google-chrome
```

It reads `lab/results/<slug>/` and `lab/tests/<slug>/images.json` (which steps to show) and writes:

- `public/images/<slug>/cover.jpg`: 1920x1080 thumbnail, lead image and social preview (set `image:` in the post)
- `media/<slug>/cover-4k.png`: 3840x2160 master for social posts and video
- `public/images/<slug>/<shot>.png`: terminal screenshots for inside the article, placed with `<Shot src alt caption />`

## Design

Tokens live in `app/globals.css` (`@theme`) and follow the FossNoobs design system:
yellow `#FFEE54`, black `#1B1A1A`, cream `#F3F1E7`, category pill colours, Instrument Sans + IBM Plex Mono,
pill buttons, 8/16px radii, and calm motion (0.8s fade-in, 0.4s image zoom, 0.6s scroll reveal), all off
under `prefers-reduced-motion`.

## Deploy

Cloudflare Workers Builds is connected to this repo. On every push to `main` it runs `npm run build`
and `npx wrangler deploy`, which serves `out/` as static assets on fossnoobs.com (see `wrangler.jsonc`).
