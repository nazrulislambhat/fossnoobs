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

## Design

Tokens live in `app/globals.css` (`@theme`) and follow the FossNoobs design system:
yellow `#FFEE54`, black `#1B1A1A`, cream `#F3F1E7`, category pill colours, Instrument Sans + IBM Plex Mono,
pill buttons, 8/16px radii, and calm motion (0.8s fade-in, 0.4s image zoom, 0.6s scroll reveal), all off
under `prefers-reduced-motion`.

## Deploy

`.github/workflows/deploy.yml` builds on every push to `main` and deploys `out/` with Wrangler to the
Cloudflare Pages project `fossnoobs`. Repo secrets needed: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.
