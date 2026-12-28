# FossNoobs

**Everyone starts as a noob.** [fossnoobs.com](https://fossnoobs.com) is an independent Linux blog: news, guides, distro reviews, open-source apps and deep dives, for every level from a first install to the kernel. Guides that give commands are tested in clean containers before they go out.

This repository holds the whole publication:

- the **website**: a Next.js static export served by a Cloudflare Worker
- the **Sanity Studio** where posts are written, reviewed and published
- the **test lab** that runs a post's commands on Fedora, Ubuntu, Debian and Arch
- the **media pipeline**: covers, in-article charts, Instagram carousels and YouTube Shorts with original music, uploaded to Cloudflare R2

---

## Contents

- [How it fits together](#how-it-fits-together)
- [Quick start](#quick-start)
- [Repository layout](#repository-layout)
- [Content](#content)
- [The test lab](#the-test-lab)
- [Images and video](#images-and-video)
- [Media storage (Cloudflare R2)](#media-storage-cloudflare-r2)
- [Publishing a post, end to end](#publishing-a-post-end-to-end)
- [Deployment](#deployment)
- [GitHub Actions workflows](#github-actions-workflows)
- [Design system](#design-system)
- [Environment variables and secrets](#environment-variables-and-secrets)
- [Branches](#branches)
- [Troubleshooting](#troubleshooting)

---

## How it fits together

```
 Sanity Studio (fossnoobs.sanity.studio)        GitHub repo (this one)
 ┌──────────────────────────────┐               ┌───────────────────────────────────────┐
 │ posts, pages                 │               │ app/ components/ lib/   → website     │
 │ drafts → Publish             │──── read ───▶ │ lab/                    → test lab    │
 └──────────────┬───────────────┘   at build    │ scripts/                → media       │
                │ publish triggers a rebuild    │ studio/                 → the Studio  │
                ▼                               └──────────────┬────────────────────────┘
 Cloudflare Workers Builds: npm run build → wrangler deploy    │ scripts/media-push.sh
                │                                              ▼
                ▼                                media-inbox branch → "Upload media to R2"
 fossnoobs.com                                                 │
   pages, CSS, JS  ← static export (out/)                      ▼
   /images/*       ← Worker → R2 bucket "fossnoobs-media" ◀────┘
```

- **Text** lives in Sanity. The site reads **published** documents at build time. Drafts never reach the site.
- **Images and videos** live in Cloudflare R2, not in git. They're served at the same addresses as before: `https://fossnoobs.com/images/<slug>/…`.
- **The site** is fully static (`output: "export"`). A small Worker (`worker/index.js`) runs first for `/images/*` only and streams those files from R2. Everything else comes from the static export.

---

## Quick start

Requirements: **Node.js 22** and npm. The media scripts also need Chrome or Chromium, `ffmpeg`, and Python 3 with `numpy` and `scipy`.

```bash
npm ci
npm run dev                                   # http://localhost:3000, published posts from Sanity
SHOW_DRAFTS=1 npm run dev                     # also drafts and the layout fixtures in content/fixtures/
CONTENT_SOURCE=files npm run dev              # read the MDX files in content/ instead of Sanity
npm run build                                 # static export to out/ (runs make-variants first)
npm run preview                               # serve out/ locally
npm run lint                                  # TypeScript type check (tsc --noEmit)
```

To build without network access, export the content first and point the build at it:

```bash
node scripts/mdx-to-sanity.mjs                # writes migration/fixture.json (and sanity-documents.json)
SANITY_FIXTURE=migration/fixture.json npm run build
git checkout -- migration                     # don't commit the regenerated files
```

### Sanity Studio

```bash
cd studio
npm ci
npx sanity dev                                # local Studio on http://localhost:3333
```

The live Studio is at **https://fossnoobs.sanity.studio**. It's deployed automatically when `studio/` changes on `main` (see [workflows](#github-actions-workflows)).

---

## Repository layout

| Path | What it is |
| --- | --- |
| `app/` | Next.js App Router pages: home, `posts/[slug]`, `category/[slug]`, `articles` (paginated archive), `search`, `how-we-test`, static pages (`[page]`), `feed.xml`, `search-index.json`, `sitemap`, `robots` |
| `app/globals.css` | Design tokens (Tailwind 4 `@theme`) and article prose styles |
| `components/` | Header, Footer, `Mdx` and `PortableBody` (render post bodies from MDX or Sanity), `Pill`, `Reveal`, `SocialSidebar`; reusable pieces in `components/ui/` |
| `lib/` | `sanity.ts` (content source), `posts.ts` and `pages.ts` (loading and sorting), `images.ts` (responsive `srcset` from the media manifest), `site.ts` (name, sections, social links), `routes.ts`, `toc.ts`, `format.ts` |
| `content/posts/` | Post sources as MDX (one file per post; `_template.mdx` to start from) |
| `content/pages/` | About, Contact, Editorial policy, Privacy, Terms and other static pages |
| `content/fixtures/` | Layout-preview posts, loaded only with `SHOW_DRAFTS=1`; they never ship |
| `data/` | `media-manifest.json` (files in R2 and their widths), `picks.json` (editor's picks on the homepage), `social.json` (Instagram grid) |
| `studio/` | Sanity Studio: schema in `schemaTypes/` (`post`, `page`, `body`), desk layout in `structure.ts` |
| `lab/` | Test harness (`lib/harness.sh`, `run.sh`), tests (`tests/<slug>/test.sh`) and committed results (`results/<slug>/`) |
| `scripts/` | Image, carousel, Short and brand renderers, Sanity conversion, media upload; specs in `editorial/` and `carousels/`; music generator in `music/` |
| `worker/index.js` | Cloudflare Worker that serves `/images/*` from R2 and falls back to the static export |
| `wrangler.jsonc` | Worker config: static assets from `out/`, the R2 binding, the custom domain |
| `brand/` | Logo, profile pictures, banners and the default social image |
| `docs/design-system.md` | Full design system: tokens, type, components, accessibility rules |
| `public/` | Static files. `public/images/` is **gitignored**: media goes to R2 |
| `media/` | Local high-resolution masters (4K covers, Short frames, music). **Not committed** |
| `migration/` | Output of `mdx-to-sanity.mjs`. Regenerated on demand; don't commit changes |

---

## Content

### Sections and levels

Every post belongs to one of six **sections** (`lib/site.ts`, `studio/schemaTypes/post.ts`):

| Section | Slug | For |
| --- | --- | --- |
| Start Here | `start-here` | New to Linux: switching, first distro, the terminal without fear |
| News | `news` | Releases and updates: what changed and whether to upgrade |
| Guides | `guides` | How-tos; guides with commands are tested in the lab |
| Distros | `distros` | Reviews and comparisons |
| Apps | `apps` | Open-source apps and alternatives |
| Deep Dives | `deep-dives` | How Linux works: boot, systemd, filesystems, kernel features |

Each post also has a **level**: `beginner` ("No Linux experience needed"), `intermediate` ("You're comfortable with the terminal and installing packages") or `advanced` ("You know your way around system configuration"). The daily posting routine aims for a mix of roughly 40% beginner, 30% intermediate and 30% advanced.

### Where posts live

Sanity is the source of truth for the live site. The MDX files in `content/posts/` are the authoring format: they're written first, kept in git for history, and converted to Sanity documents with `scripts/mdx-to-sanity.mjs`.

### Post fields

MDX front matter and the Sanity `post` document carry the same fields:

```yaml
title: "Short, specific headline"
deck: "One or two sentences under the title; also used in search results and social previews."
date: 2026-12-28
section: deep-dives              # start-here | news | guides | distros | apps | deep-dives
level: advanced                  # beginner | intermediate | advanced
tags: [security, debian]
image: /images/<slug>/cover.jpg  # Sanity: coverSrc
imageAlt: ""                     # covers are decorative art, so alt text stays empty
reviewerNote: "What was checked, against which sources, and what the lab ran."
draft: true                      # Sanity: drafts.post-<slug> until someone presses Publish

# Only for posts tested in the lab (filled in by scripts/lab-frontmatter.mjs):
verdict: works                   # works | works-with-fix | broken
testedOn:
  - { distro: Fedora, version: "45", verdict: works }
ciUrl: https://github.com/nazrulislambhat/fossnoobs/actions/runs/<id>
```

A post shows no personal byline; the site credits "the FossNoobs team".

### Body syntax

Standard Markdown plus GitHub tables (`remark-gfm`). Fenced code blocks render as terminal blocks. For an image inside the article:

```mdx
<Shot src="/images/<slug>/<name>.png" alt="What the chart shows" caption="Short caption" />
```

In Sanity these become `terminal`, `table` and `figure` blocks in the Portable Text `body`.

### Pages and homepage

- Static pages (About, Contact, Privacy…) are Sanity `page` documents, with MDX sources in `content/pages/`.
- `data/picks.json` lists the editor's picks on the homepage, in order. Unknown or unpublished slugs are skipped.
- `data/social.json` feeds the Instagram grid.

---

## The test lab

Guides with commands are run in clean containers before publishing, and the post reports what actually happened, including failures and their fixes.

**Writing a test.** Create `lab/tests/<slug>/test.sh`. It's sourced by `lab/run.sh` with the harness from `lab/lib/harness.sh` loaded:

| Helper | Meaning |
| --- | --- |
| `step "label" -- cmd …` | Must pass. A failure stops the run with the verdict `broken` |
| `try "label" -- cmd …` | May fail. The failure is recorded and the run continues |
| `fix "label" -- cmd …` | A fix applied after a failed `try`; if the run then finishes, the verdict is `works-with-fix` |
| `note "text"` | Free-text observation saved with the results |
| `pkg_refresh`, `pkg_install pkg…` | Package manager calls for the current distro (`dnf`, `apt-get`, `pacman`) |
| `quiet cmd …` | Run a command without recording a step (for conditions) |
| `$FN_DISTRO` | `fedora`, `ubuntu`, `debian` or `arch` |

See `lab/tests/_selftest/` for a minimal example and `lab/tests/zoxide-retest/` for a full one with a fix.

**Running it.** The **Test lab** workflow runs every changed test in `fedora:latest`, `ubuntu:latest`, `debian:stable` and `archlinux:latest` containers on pushes to `main`, or on demand:

```bash
gh workflow run lab.yml -f test=<slug>                     # or run it on a branch with --ref
```

Each run writes `lab/results/<slug>/<distro>.json` and `.log`, plus `summary.json`, and commits them. Tests also print their full log and step records into the job output (`FN_STEPS_BEGIN … FN_STEPS_END`), so results can still be read if the commit can't be pushed.

To run a test locally inside a container:

```bash
docker run --rm -v "$PWD:/w" -w /w debian:stable bash lab/run.sh <slug> out/debian
```

**Putting results in the post.**

```bash
node scripts/lab-frontmatter.mjs <slug>    # prints date, verdict, testedOn and ciUrl for the front matter
```

Commands that need systemd as PID 1, kernel modules, a GUI or a reboot can't run in a container; say so in the post's reviewer note instead of claiming a test.

---

## Images and video

Thumbnails are **abstract geometric art**, after the Webflow engineering blog: one flat colour from the FossNoobs palette, one bold motif (pills, globe, cubes, dots, pixels, bars, rings or diamonds), thin connector lines and small node circles. **No text, no logo, no terminal windows.** The art comes from `scripts/thumbnail-art.mjs`; never hand-draw it or add text. Carousels and Shorts *do* carry text.

All renderers use headless Chrome (`CHROME_PATH`, default `/usr/bin/google-chrome`).

### Covers and in-article charts

Create `scripts/editorial/<slug>.json`:

```json
{
  "cover": { "section": "deep-dives", "level": "advanced", "title": "Short title" },
  "shots": [
    {
      "name": "releases",
      "title": "Which version do you have?",
      "rows": [{ "want": "Debian 12 or 13", "pick": "Not affected" }],
      "footer": "One line of context"
    }
  ]
}
```

```bash
node scripts/render-editorial.mjs <slug>
```

Writes `public/images/<slug>/cover.jpg` (3840×2160), `instagram.jpg` (2160×2700), one PNG per shot, and masters in `media/<slug>/`. Leave out `art`: the renderer picks a palette and motif that don't repeat recent posts and **saves the pick into the JSON** (`cover.art`), so re-renders stay the same. Delete `cover.art` to get a new pick.

For lab-tested guides, `npm run images -- <slug>` (`scripts/render-images.mjs`) renders terminal screenshots from `lab/results/<slug>/` using `lab/tests/<slug>/images.json`.

`node scripts/render-section-art.mjs` renders one fallback cover per section to `public/images/sections/`.

### Instagram carousel

Create `scripts/carousels/<slug>.json` (example: `scripts/carousels/try-linux-live-usb.json`):

```json
{
  "kicker": "Deep Dives · Advanced",
  "title": "Short hook with the <em>key phrase</em>",
  "slides": [
    { "label": "What's new", "heading": "Max ~26 characters", "body": ["2–3 lines, max ~55 characters each"], "code": "optional one short command" }
  ],
  "cta": "One line on what else the full post covers."
}
```

```bash
node scripts/render-carousel.mjs <slug>     # public/images/<slug>/carousel-01.jpg … (2160×2700)
```

Use 3–5 content slides. The renderer warns when text overflows; shorten it and render again.

### YouTube Short

```bash
node scripts/render-short.mjs <slug>        # public/images/<slug>/short.mp4 (1080×1920, 30 fps)
```

It reuses the carousel JSON, changes slides on the beat, and adds an **original track** synthesised from scratch by `scripts/music/beat.py`, so there are no copyright problems. The style (house, lofi, synthwave, trap, dnb, garage, futurebass, tropical) differs from the last three Shorts and is saved into the carousel JSON as `music`. Never add other music. It warns when text runs into the bottom safe area.

### Brand assets

`scripts/brand/render-brand.mjs` renders the logo, profile pictures and banners in `brand/`.

---

## Media storage (Cloudflare R2)

`public/images/` and `media/` are gitignored. **Never commit media or force-add it.**

```bash
scripts/media-push.sh <slug> [<slug> …]     # or --all, or "sections"
```

1. The script commits `public/images/<slug>/` to the **`media-inbox`** branch (not `main`).
2. The **Upload media to R2** workflow makes WebP copies (640, 1280, 1920 and 2560 px), uploads everything to the `fossnoobs-media` bucket, and records each file and its width in `data/media-manifest.json` on `main`.
3. It then empties `media-inbox` again.

Files appear at `https://fossnoobs.com/images/<slug>/…` once the upload step finishes, usually in 2–10 minutes. `lib/images.ts` uses the manifest to build `srcset`s only for copies that exist.

`npm run build` runs `scripts/make-variants.mjs` first, which makes the same WebP copies for anything that *is* in `public/images/` locally. It skips quietly if `sharp` isn't installed.

---

## Publishing a post, end to end

1. **Write** `content/posts/<slug>.mdx` with `draft: true`.
2. **Test** (guides with commands): add `lab/tests/<slug>/test.sh`, run the Test lab, then copy the output of `scripts/lab-frontmatter.mjs` into the front matter and report the real results in the post.
3. **Render** the cover and charts, the carousel and the Short, and check every image.
4. **Commit** the MDX, the editorial and carousel JSON (with their saved picks) and any lab test. Don't commit `public/images/` or `media/`.
5. **Upload media**: `scripts/media-push.sh <slug>` and wait for the R2 workflow.
6. **Create the draft in Sanity**: run `node scripts/mdx-to-sanity.mjs`, take this post's document from `migration/sanity-documents.json`, create it as `post-<slug>` (it lands as `drafts.post-<slug>`), then `git checkout -- migration`.
7. **Review and publish** in the Studio (*Drafts to review*). Publishing rebuilds the site, and the post goes live in a few minutes.

A scheduled routine does steps 1–6 every day and notifies the editor on Telegram; a separate one posts published articles to X, Instagram and YouTube.

---

## Deployment

**Cloudflare Workers Builds** is connected to this repository:

- A push to **`main`** runs `npm run build` and `npx wrangler deploy`, serving `out/` on **fossnoobs.com**.
- **Publishing in Sanity** also triggers a rebuild, through a webhook configured outside this repo.
- Pull requests and other branches get preview builds; `develop` previews at dev.fossnoobs.com. Previews read the same R2 bucket.

`wrangler.jsonc` sets `run_worker_first: ["/images/*"]`, so the Worker only handles media. It supports range requests (for video) and conditional requests, caches for an hour in browsers and a day at the edge, and falls back to the static export when a file isn't in R2.

---

## GitHub Actions workflows

| Workflow | File | Runs on | What it does | Needs |
| --- | --- | --- | --- | --- |
| Test lab | `lab.yml` | Push to `main` touching `lab/tests/**`, or manual with `test=<slug>` | Runs the test in four distro containers and commits `lab/results/<slug>/` | — |
| Upload media to R2 | `media.yml` | Push to `media-inbox`, or manual | WebP copies, upload to R2, update `data/media-manifest.json`, empty the inbox | `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` secrets; optional `R2_BUCKET` variable |
| Deploy Sanity Studio | `studio.yml` | Push to `main` touching `studio/**`, or manual | `npx sanity deploy` (Studio and schema) | `SANITY_AUTH_TOKEN` secret |

---

## Design system

The full reference is **[docs/design-system.md](docs/design-system.md)**. Tokens live in `app/globals.css`, components in `components/ui/`.

- **Colour:** coffee `#200b00`, orange `#fe6200`, orange-deep `#a04308`, peach `#ffd5ba`, lime `#d2d55a`, paper `#f1efeb`, ink `#0d0b08`. Components use semantic tokens (`bg`, `surface`, `fg`, `accent`, `link`…) that swap in dark mode. Orange is never body text on a light background; links use `link`.
- **Type:** Newsreader for headlines, Inter for UI and body, Geist Mono for code and labels. Article text is 18px / 1.75, at about 70 characters per line.
- **Shape:** 8px cards, 6px controls, 4px badges, 1px rules. No gradients or glass.
- **Personality:** `~/path` eyebrows, `$` prompts, terminal-style code blocks.
- **Accessibility:** AA contrast in both themes, visible focus, keyboard-operable menus, motion off under `prefers-reduced-motion`.

---

## Environment variables and secrets

| Name | Where | Default | Purpose |
| --- | --- | --- | --- |
| `SANITY_PROJECT_ID` | build | `6gabck9o` | Sanity project to read |
| `SANITY_DATASET` | build | `production` | Sanity dataset |
| `CONTENT_SOURCE=files` | build | — | Read MDX from `content/` instead of Sanity |
| `SANITY_FIXTURE=<file>` | build | — | Read a local export (offline builds) |
| `SHOW_DRAFTS=1` | build | — | Include drafts and `content/fixtures/` (never in production) |
| `CHROME_PATH` | scripts | `/usr/bin/google-chrome` | Browser for the renderers |
| `MEDIA_ROOT` | `make-variants.mjs` | `public/images` | Folder to make WebP copies in |
| `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | repo secrets | — | R2 upload |
| `R2_BUCKET` | repo variable | `fossnoobs-media` | R2 bucket name |
| `SANITY_AUTH_TOKEN` | repo secret | — | Studio deploys |

The site reads Sanity's public, published content, so the build needs no Sanity token.

---

## Branches

| Branch | Purpose |
| --- | --- |
| `main` | Production. Every push deploys fossnoobs.com |
| `develop` | Preview at dev.fossnoobs.com |
| `media-inbox` | Transit for media uploads. Written by `scripts/media-push.sh`, emptied by the workflow. Don't use it for anything else |
| `post/<slug>`, `fix/…`, `docs/…` | Work branches, merged through pull requests |

`main` is protected by repository rules, so changes reach it through pull requests. The Test lab and R2 workflows commit to `main` themselves (results and the media manifest), so their bot pushes must be allowed by those rules. Otherwise those steps fail, even though the tests ran and the files reached R2.

---

## Troubleshooting

| Symptom | Likely cause and fix |
| --- | --- |
| A post is in Sanity but not on the site | It's still a draft (`drafts.post-<slug>`). Press Publish in the Studio and wait a few minutes for the rebuild |
| An image 404s on the live site | The R2 upload hasn't finished or failed. Check `gh run list --workflow media.yml -L 1`, then run `scripts/media-push.sh <slug>` again |
| Images look blurry or are missing their `srcset` | The file isn't in `data/media-manifest.json` yet (the manifest step on `main` failed) |
| "Record in the manifest on main" or "Commit results" fails with *repository rule violations* | `main` blocks the workflow's bot push. Allow it in the repository rules, or merge the change by pull request |
| Renderer can't find a browser | Set `CHROME_PATH` to your Chrome or Chromium binary |
| Carousel or Short warns about overflow | Shorten that slide's text in `scripts/carousels/<slug>.json` and re-run both renderers |
| `make-variants: sharp not available` | Harmless: the site falls back to full-size JPEGs. Install `sharp` if you want local WebP copies |
| A long hash or URL makes the page scroll sideways | Inline code wraps since PR #12. Very long values still read better in a code block |

---

© FossNoobs · [fossnoobs.com](https://fossnoobs.com) · hello@fossnoobs.com
