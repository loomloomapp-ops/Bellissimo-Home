# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repository is

This is **not a software project** — there is no application code, `package.json`, build system, test suite, or git history. It is a **brand + design-direction workspace** for *Homebellissimo*, a premium home/furniture brand. It contains two things:

1. **`assets/`** — the brand's source material (logos, brandbook, product gallery).
2. **`.claude/rules/`** — a curated library of design "skills": large `SKILL.md` directive files that shape *how* Claude generates frontend code and design imagery for this brand.

The expected workflow is: a user asks Claude to design or build something for Homebellissimo (a landing page, a mobile concept, brand imagery, a redesign), Claude selects the appropriate skill(s) from `.claude/rules/`, and uses the assets as the source of truth for brand identity.

## Brand assets (`assets/`)

- `bellissimo_home_*.svg` — the four official logo lockups: `horizontal`, `text` (wordmark), `symbol` (mark only), and the combined `transparent` lockup. Use these, do not redraw the logo.
- `brandbook Homebellissimo.pdf` — the canonical brand guidelines (~400MB; too large to read in full — extract specific pages with the `pages` argument of Read if brand specifics like color/typography are needed).
- `галерея Homebellissimo /` — 64 product/interior reference photos (`.jpeg`). These are the real brand imagery; prefer them over `picsum.photos` placeholders when a design calls for product or lifestyle shots.

## The design-skills system (`.claude/rules/`)

Each subdirectory holds one `SKILL.md`. `llms.txt` is the index describing what each skill is for. These files are also loaded as project instructions, so their rules are active by default. Key skills:

- **`taste-skill`** — the **default** design skill (v2, experimental). Brief inference → tune three dials (VARIANCE / MOTION / DENSITY) → ship non-templated landing pages, portfolios, redesigns. Contains the design-system map, the strict em-dash ban, GSAP code skeletons, and a hard-rules pre-flight checklist. Reach for this first for general frontend work.
- **`taste-skill-v1`** — the original v1, preserved for backward-compatible behavior.
- **`gpt-tasteskill`** — Awwwards-level frontend + GSAP motion, with mandatory `<design_plan>` randomization step before any code.
- **`image-to-code-skill`** — image-first: generate website reference images, analyze them deeply, then implement matching code.
- **`imagegen-frontend-web`** / **`imagegen-frontend-mobile`** / **`brandkit`** — image-generation-only skills (no code). One produces web section comps (one image per section), one mobile screen flows, one brand-kit overview boards.
- **`redesign-skill`** — audit-and-fix an existing project's design rather than building greenfield.
- **`soft-skill`** / **`minimalist-skill`** / **`brutalist-skill`** — aesthetic-family overrides (expensive soft UI; editorial Notion/Linear monochrome; raw Swiss/industrial brutalism).
- **`stitch-skill`** — generates `DESIGN.md` files in Google Stitch's semantic design language (`stitch-skill/DESIGN.md` is a worked example).
- **`output-skill`** — anti-laziness enforcement: never emit placeholder comments, `// ...`, or truncated code; deliver complete files.

### How the skills interact

- The skills carry **overlapping and sometimes conflicting hard rules** (banned fonts, banned colors, layout bans). When building, pick the one skill whose intent matches the request and follow it; do not blend a brutalist directive into a soft-UI build.
- Cross-cutting rules that hold regardless of skill: no emojis in output, no `Inter` as a default font, no pure `#000000`, no AI-purple gradients, no `h-screen` (use `min-h-[100dvh]`), and the **zero-em-dash** rule from `taste-skill`.
- `output-skill`'s completeness mandate applies to every code-generating task.

## When generating code

There is no established stack to match — choose per request, but the skills default to **React/Next.js + Tailwind + Motion (`motion/react`)**, with GSAP reserved for scroll-telling. Before importing any library, state the install command (there is no `package.json` to check against). Treat the `assets/` logos, brandbook, and gallery as the brand source of truth.
