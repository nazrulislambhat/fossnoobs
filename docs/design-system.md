# FossNoobs design system

The site is one publication: every page is built from the same tokens and components.
Tokens live in `app/globals.css`; components live in `components/ui/`.

## Principles

- Content first: generous whitespace, controlled widths, one clear hierarchy per page.
- Editorial, not SaaS: serif headlines, 1px rules, small radii, no gradients or glass.
- Linux personality in small doses: `~/path` eyebrows, `$` prompts, terminal-style code blocks.
- Accessible by default: AA contrast in both themes, visible focus, keyboard-operable menus, reduced-motion support.

## Tokens

**Colour.** Brand colours are fixed: coffee `#200b00`, orange `#fe6200`, orange-deep `#a04308`,
peach `#ffd5ba`, lime `#d2d55a`, paper `#f1efeb`, ink `#0d0b08`.
Components use semantic tokens, which swap in dark mode (`.dark` on `<html>`):

| Token | Use | Light | Dark |
| --- | --- | --- | --- |
| `bg` | page | paper | `#140800` |
| `surface` / `surface-2` | cards, menus / subtle fills | white / `#e9e5de` | `#1e0f05` / `#2a170b` |
| `fg` / `fg-muted` | text / meta | ink / `#5a554f` | paper / `#b8aca0` |
| `border` / `border-strong` | 1px rules / controls | `#dcd6cd` / `#bfb7ab` | `#3a2416` / `#5a3d2a` |
| `accent` / `accent-soft` | fills, bars / category badges | orange / peach | orange / `#4a2410` |
| `link` | inline links | `#b33b06` | `#ff8a4c` |
| `inverse` | coffee bands, footer | coffee | `#0b0400` |
| `code-bg` | terminal blocks (dark in both) | `#1d0c02` | `#0b0400` |

Orange is never used for body text on light backgrounds (3:1); links use `link`.

**Type.** Newsreader (headlines, `heading`), Figtree (UI and body; the logo wordmark is still outlined Inter), Geist Mono (code, `label`).
Scale: `text-display`, `text-h1`–`text-h4`, `text-lead`, `text-article` (18px / 1.75), `text-body`,
`text-small`, `text-caption`, `text-label`. Reading width is `max-w-[44rem]` (about 70 characters).

**Spacing.** Tailwind's 4px scale only (`1` = 4px … `24` = 96px). Section rhythm: `section-y`
(48 / 64px). Container: `site-frame` (max 1440px; gutters 20 / 36 / 72px).

**Shape and depth.** `rounded-card` 8px (cards, images), `rounded-control` 6px (buttons, inputs),
`rounded-badge` 4px. Borders are 1px `border`. Shadows: `shadow-sm`, `shadow-md` (menus), `shadow-lg` (dialogs).

**Motion.** `--duration-fast` 150ms (hover, colour), `--duration-base` 250ms (menus),
`--duration-slow` 450ms (reveal, image zoom); easing `--ease-out`. Only transforms and opacity
animate. `prefers-reduced-motion: reduce` turns movement off.

## Components (`components/ui/`)

| Component | What it is |
| --- | --- |
| `ArticleCard` | `default`, `feature`, `horizontal`, `compact` (numbered), `minimal` |
| `ArticleMeta` | byline, date, reading time |
| `Badge` | `CategoryBadge`, `LevelBadge`, `VerdictBadge`, `NewBadge` |
| `Cover`, `Media` | responsive decorative cover (srcset from `lib/images.ts`), ratio box |
| `Navigation` | `SectionHeader`, `Breadcrumbs`, `Pagination` |
| `Search` | header dialog (`/` or Ctrl/⌘+K), shared result rows, static index |
| `ThemeToggle` | light/dark switch; no-flash script in the layout |
| `TableOfContents` | scroll-spy contents (sticky on desktop, collapsible on mobile) |
| `CodeBlock` | terminal block with copy button (strips `$ ` prompts) |
| `Share` | X, LinkedIn, Reddit, copy link, device share sheet |
| `AuthorBox`, `Byline` | team author profile and reviewer note |
| `Newsletter` | RSS + social follow (band and compact); no email form until a provider exists |
| `Picks` | editor's picks from `data/picks.json` |
| `Listing` | archive pages with pagination (12 per page) |
| `Skeleton` | loading placeholders matching card shapes |

Buttons are utilities: `btn-primary`, `btn-secondary`, `btn-ghost`, `btn-on-dark`, `btn-sm`,
`icon-btn`. Inputs: `input`. All have hover, focus-visible, active and disabled states,
and a minimum 44px touch height.

## Images

Covers are text-free abstract art (`scripts/thumbnail-art.mjs`), so they're decorative (`alt=""`).
`npm run build` first runs `scripts/make-variants.mjs`, which writes 640px and 1280px WebP copies
used in `srcset`. Screenshots and charts in articles keep real alt text.
