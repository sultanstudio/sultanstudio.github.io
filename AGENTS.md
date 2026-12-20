# Project notes

Read this before editing the site. It says what the repo is, which files must
not break, and the design rules any new UI in this repo has to follow.

## What this repo is

A single static page, built by hand, deployed straight from `main`.

- Two hand-written files plus one vendored library: `index.html` (markup and the
  inline scripts), `styles.css` (all styling, tokens at the top) and
  `vendor/motion.js` (the Motion One bundle that drives the reveals). Embla
  Carousel is still vendored inside `index.html`. The page makes no external
  requests: fonts, images and both scripts are same-origin or inlined, and the
  only outbound URLs are the profile and project links.
- Weight: `index.html` is about 1.74 MB, almost all of it 61 inlined images
  (51 webp, 9 jpeg, 1 png) plus 3 inlined woff2 fonts; `styles.css` is about
  150 KB, most of that the same fonts.
- No build step. No `package.json`, no npm, no bundler, no framework. No React,
  no Next.js, no Tailwind, no shadcn/ui. Editing the HTML is the whole workflow.
- Deploy: push to `main` -> GitHub Pages at https://sultanstudio.github.io/
  plus the Cloudflare Pages mirror. There is no staging branch; `main` is live.

## Files that must not break

`favicon.svg`, `favicon-dark.svg`, `favicon.ico`, `favicon-16/32/48.png`,
`apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `og-image.png`,
`site.webmanifest`, and the `p:domain_verify`, Open Graph and Twitter meta tags
in `<head>`. The favicon swaps to the white mark on dark browser tabs through a
media query plus a small JS swap for Safari.

## Page sections (ids in `index.html`)

`gate` (intro), `Featured work` (Behance covers), `rail-ig` + `bar-ig`
(Instagram reels), `rail-tt` + `bar-tt` (TikTok), `linkedin-posts`, `pinterest`,
`Links`. The two rails are Embla carousels; each has a progress bar that is also
a control, and a single S-mark circle that rides the track as its handle.

## Design rules

Adapted from OJO-Design-Skills, vendored in `.agent/skills/ojo-design-skills/`.
Upstream targets React + Tailwind agents, so what applies here is the design
thinking, not its code recipes. The full methodology is in
`.agent/skills/ojo-design-skills/SKILL.md`; `references/anti-patterns.md` and
`references/visual-tokens.md` are the two files worth reading before a visual
change.

### Colour

Use the custom properties already defined in the page, do not add new hues
without a reason:

```
--ink    #06091c   page background
--navy   #0b1a44   raised surface
--deep   #112e6d   deep accent
--blue   #3072c1   primary
--bright #377dc7   primary, hover
--cyan   #13c9f0   accent, gradient end
--light  #8bbaee   soft accent
--violet #422783   secondary accent
--txt    #f2f6ff   body text
--muted  #a8bcdf   secondary text (this is the floor, nothing dimmer for text)
--line     rgba(255,255,255,.14)
--line-2   rgba(255,255,255,.09)
```

- Body text clears WCAG AA against `--ink` (4.5:1); large text 3:1.
- The blue-to-cyan gradient is an accent, not a surface: one gradient element
  per view, not five.
- No new purple-blue gradients, no glassmorphism on every surface, no
  single-hue palette.

### Type

Inter for UI and body, Instrument Serif for display, both inlined. Keep one
display size per section, body at 16px minimum, line height 1.5-1.7 for body and
1.0-1.2 for display. No new font families.

### Spacing

A 4px scale: 4, 8, 12, 16, 24, 32, 48, 64, 96. Section rhythm comes from that
scale, not from one-off pixel values.

### Motion

- Feedback (hover, press) 150-200ms, standard transitions 250-350ms, emphasis
  400-600ms, exits faster than entrances.
- Exponential deceleration easing; no linear easing on anything a person sees.
- Motion has to earn its place: it either confirms an action, shows where
  something went, or carries the brand. No decorative looping near content, no
  auto-advancing carousels, no scroll hijacking.
- Everything respects `prefers-reduced-motion` (already handled in the page;
  keep it that way for new effects).

### Interaction states

Every control needs hover, focus-visible, active and disabled. Disabled has to
look disabled rather than just be dead. Touch targets at least 44x44 CSS px on
phones. Never hide a needed control behind hover: phones have no hover, so if a
control only appears on `(hover:hover)` it does not exist for most visitors.

### Banned in this repo

- Grey boxes, "Image" labels, gradient blobs or stock photos standing in for his
  real work. Use the actual project images.
- Overselling copy ("unlock", "elevate", "seamless", "take it to the next
  level"). Plain, specific sentences.
- Re-drawn browser or platform chrome (fake window bars, fake scrollbars).
- Decorative icons that carry no meaning, and icon sets mixed from several
  families.

## Making a change

1. Markup and scripts go in `index.html`, styling in `styles.css`. Keep the page
   self-contained: no new external requests unless there is a real reason.
   Colour, spacing, type and motion values live as custom properties in
   `styles.css` `:root` - read from those rather than pasting new literals.
2. Check desktop (1280) and phone (390) widths before pushing, and check the
   interactive parts actually work rather than just render.
3. Commit to `main` with a message that says what changed, and verify the live
   page after the deploy.
