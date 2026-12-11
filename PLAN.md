# omeir.dev v2 — Revised Plan (`PLAN_GEMINI.md`)

Status: confirmed & ready for implementation (2026-12-11; fresh repo, nothing built yet).  
Supersedes/refines [PLAN.md](./PLAN.md) after live Chromium inspection of all six inspiration sites (`rajatvertexia.com`, `pushkarpanwar.vercel.app`, `amyth.design`, `langersword.in`, `nikhil-dev.in`, `kushbothra.com/?v=3`) and `omeir.dev`.

---

## 1. Goal

Replace the current Next.js/Vercel `omeir.dev` portfolio with a faster, bespoke Astro site that:

- showcases your four flagship builds (**Glideslope**, **Mufahras**, **tosi**, **Draftly**) with moving previews, stack metadata, and what you learned building each;
- blends high-craft typography and subtle engineering/aviation motion without feeling templated or heavy;
- stays effortless to update via typed YAML/Markdown content files (never editing components);
- deploys globally for \$0 on Cloudflare Workers static assets.

**Non-goals for v1:** blog (keep linking to `blog.omeir.dev`), CMS admin UI, i18n, analytics dashboard.

---

## 2. Stack & Architecture

| Topic           | Decision                                                                       | Notes / Revisions from `PLAN.md`                                                                                                                                                |
| --------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework       | **Astro** (latest, static output)                                              | Zero JS by default; interactive pieces are small vanilla TS islands.                                                                                                            |
| Hosting         | **Cloudflare Workers with static assets**                                      | Static HTML/CSS/assets at launch; Worker routes (`/api/activity-live`, `/api/testimonials`) slot cleanly into phase 2–3.                                                        |
| Styling         | **Plain CSS + custom properties + Astro scoped styles**                        | Bespoke design tokens in `src/styles/tokens.css` and `global.css`; no Tailwind overhead needed.                                                                                 |
| Motion          | **CSS transitions + small vanilla TS controllers**                             | `IntersectionObserver` for reveal/pop-ins, single unified JS controller for horizontal showcase, `@keyframes` / lightweight `<canvas>` for sky/approach. No GSAP/React runtime. |
| Content         | **Astro Content Collections** (`src/content.config.ts` + Zod)                  | Build fails immediately on missing/mistyped fields.                                                                                                                             |
| Media           | **MP4 + WebM silent loops + crisp `poster.jpg`**                               | Encode 16:10 loops with `ffmpeg`, extracting `poster.jpg` from a chosen timestamp (avoiding intro frames) and compositing portrait mobile screens (`tosi`) onto a 16:10 stage.  |
| Fonts           | **Self-hosted** (`Bricolage Grotesque`, `Satoshi`, `JetBrains Mono`, `Caveat`) | Standardize on `Caveat` for handwritten accents; drop `Architects Daughter`. Preload only the 2 above-the-fold fonts.                                                           |
| Activity script | **`scripts/fetch-activity.mjs`**                                               | Run at build time to generate `src/data/activity.json`.                                                                                                                         |

---

## 3. Content Model (Config-Driven Updates)

Everything editable lives in `src/content/`:

```text
src/content/
  site.yaml              # name, flipping titles, bio, rotating intro words, departure board, socials, status
  projects/
    glideslope.md        # featured: true
    mufahras.md          # featured: true
    tosi.md              # featured: true
    draftly.md           # featured: true
    schedd.md            # featured: false (carried from omeir.dev)
    instagram-detective.md
    quran-cli.md
  experience.yaml        # Shell, MLH Fellowship, SaffronStays, Artistan
  certifications.yaml    # PL-900, Databricks Data Engineer Associate
  testimonials.yaml      # [] initially; section auto-hides when empty
public/media/projects/<slug>/
  preview.webm, preview.mp4, poster.jpg
```

**Adding a project** = drop one `<slug>.md` file into `src/content/projects/` + optional media in `public/media/projects/<slug>/` and push.

### Project frontmatter schema

```yaml
---
title: Glideslope
slug: glideslope
tagline: Air traffic control in your browser, with voice.
summary: >
  2–3 concise sentences shown on cards and in detail views.
category: Simulation # big hollow stroke word behind active card
year: 2026
featured: true # true -> horizontal showcase + top of shelf; false -> "More builds"
order: 1
status: live # live | wip | private | archived
stack:
  [TypeScript, Vite, Preact, three.js, Whisper (transformers.js), Piper TTS]
learned:
  - '...'
links:
  live: https://omeiirr.github.io/glideslope/
  repo: https://github.com/omeiirr/glideslope
  note: '' # e.g. "Android · APK on request" for private mobile apps
media:
  video: /media/projects/glideslope/preview
  poster: /media/projects/glideslope/poster.jpg
accent: '#4fb3ff'
---
```

---

## 4. Layout & Fixed Chrome

Informed directly by inspecting `rajatvertexia.com` and `pushkarpanwar.vercel.app`:

- **Column & gutters:** Centered **`1040–1120px`** column (widened from `880–960px` to match `rajatvertexia`’s `71.5rem` proportions so split intros and horizontal cards breathe) framed by `1px dashed` vertical borders and **`20×20px` `315deg` diagonal crosshatch gutters/spacer bands** (`background-attachment: fixed`). No side rulers (`amyth` rulers dropped as requested).
- **Fixed Chrome:**
  1. **Top-left GitHub activity pill:** Compact floating badge (`● 3h ago`) that opens a **hover/focus popover card** (`Pushed to <repo> · 3h ago · See on GitHub →`), matching `pushkarpanwar`.
  2. **Middle-left section navigator:** Vertical stack of tick marks; active section tick extends and highlights in runway orange (`#E8590C`), and hovering any tick reveals its pill label (`Projects`, `Experience`, etc.). Hidden on narrow mobile viewports.
  3. **Top-right utility bar / menu button:** Quick theme toggle (`Light` / `Dark` / `System`), direct **"Recruiter mode"** link → `/resume`, and `=` menu drawer with section index, reduced-motion/effects toggle, résumé, and socials.

### Section order (top to bottom)

| #   | Section                       | Primary Inspiration               | Spec                                                                                                                                                                                                              |
| --- | ----------------------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0   | **Sky strip**                 | `langersword.in`                  | Procedural dithered pixel clouds (`160–220px`) with soft bottom gradient fade into paper/ink; swaps to night stars in dark mode + rare tiny pixel aircraft.                                                       |
| 1   | **Header / Identity**         | `rajatvertexia.com`               | Avatar/photo placeholder, `Omeir Fawaz`, vertical micro-slide flipping title (`Developer` / `Builder`), status dot, email copy chip, `"Work with me"` CTA, socials.                                               |
| 2   | **Intro**                     | `rajatvertexia` + `kushbothra`    | Split layout: big statement left (masked line slide-up on load + `blur(6px)` rotating-word swap with craft motifs), 2 short paragraphs right.                                                                     |
| 3   | **Activity**                  | `nikhil-dev.in`                   | Custom zero-React 53×7 GitHub / LeetCode heatmap with tabs, totals, and **hover/focus tooltips**.                                                                                                                 |
| 4   | **Selected Work**             | `pushkarpanwar` + `rajatvertexia` | Full-bleed horizontal showcase with peeking cards, hollow stroke category background word, bottom control bar, click-to-open video modal, and **2×2 bento grid fallback** under `prefers-reduced-motion: reduce`. |
| 5   | **The Whole Shelf**           | `pushkarpanwar` + `kushbothra`    | `IntersectionObserver` `.is-on` staggered pop-in rows (`Featured` + `More builds`), desktop-only tilted (`±2deg`) `~280px` static `poster.jpg` floating hover preview.                                            |
| 6   | **Experience**                | `omeir.dev`                       | Clean timeline from `experience.yaml` (Shell, MLH, SaffronStays, Artistan).                                                                                                                                       |
| 7   | **Certifications**            | `pushkarpanwar` Shelf             | Expandable shelf of badge cards starting with **PL-900** and **Databricks Data Engineer Associate**.                                                                                                              |
| 8   | **Testimonials**              | `pushkarpanwar`                   | Driven by `testimonials.yaml` (auto-hidden while empty; submission form in phase 3).                                                                                                                              |
| 9   | **Departure Board + Contact** | Original (`C`) + `pushkar`        | Split-flap status board (`NOW BUILDING` / `NEXT UP` / `LAST SHIPPED`) above `"Let's build something together"`, contact CTA, copy-email chip, socials.                                                            |
| 10  | **Final Approach**            | Original (`A`)                    | Dusk pixel-sky + runway mini-game with gated keyboard controls (never hijacks page scroll) + gentle hover reticle for passive visitors.                                                                           |
| 11  | **Footer**                    | `langersword.in`                  | Night sky strip, `SIGNAL` animated equalizer + live Bengaluru IST time, `"THE WORK CONTINUES"`, `INDEX` & `ELSEWHERE` links, source link, `© 2026 Omeir Fawaz`, back to top.                                      |

---

## 5. Typography & Color System

### Typography (verified against loaded fonts on inspiration sites)

| Role                             | Font                                        | Details                                                                                                                |
| -------------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Display & Headings**           | `Bricolage Grotesque` (Fontsource variable) | Tight display tracking (`-0.04em` to `-0.06em` on hero/section display text, inspired by `langersword.in`). Preloaded. |
| **Body**                         | `Satoshi` (Fontshare, self-hosted WOFF2)    | Clean geometric sans for paragraphs, summaries, and UI copy. Preloaded.                                                |
| **Labels, Metadata, Timestamps** | `JetBrains Mono` (Fontsource variable)      | Uppercase section eyebrows (`04 / SELECTED WORK`), dates, tech pills, footer clock.                                    |
| **Margin Annotations**           | `Caveat` (Fontsource)                       | Used sparingly for human margin notes (`"the whole shelf of builds"`, hover preview labels).                           |

_(Note: `nikhil-dev.in` uses `Doto` for its dot-matrix clock; optional if desired on the Departure Board / IST clock, otherwise `JetBrains Mono` keeps total font payloads down to 4 files.)_

### Color & Theme Tokens

- **Light (`paper`):** `#FAFAF8` background, `#111214` primary ink, `#565B64` secondary ink, `rgba(17, 18, 20, 0.12)` dashed hairlines.
- **Dark (`night`):** `#0E1012` background, `#F3F4F6` primary ink, `#9CA3AF` secondary ink, `rgba(255, 255, 255, 0.12)` dashed hairlines.
- **Accent — Runway Orange:**
  - Graphic fills / dots / progress bars / heatmap peak: `#E8590C` (dark mode `#FF8A4C`).
  - Accent text on light paper: `#C2410C` (passes WCAG AA contrast).
  - Heatmap 5-tier scale: neutral surface + 4 stepped opacities/tints of runway orange.
- **Theme switching:** Defaults to system preference, switchable in menu (`Light` / `Dark` / `System`), persisted in `localStorage`.

---

## 6. Revised Animation & Feature Specs

### 6.1 Flipping Title Under Name (`rajatvertexia`-accurate)

- **Visual:** Clean muted text (no pill border) stacked inside a CSS Grid cell (`grid-area: 1 / 1`) alongside `visibility: hidden` spans of every title word (`Developer`, `Builder`) so width and line height never jump.
- **Motion:** Pure vertical micro-slide (`opacity: 1 → 0`, `translateY(0 → -5px)` over `200ms`, **no blur**), text swap, enter (`opacity: 0 → 1`, `translateY(5px → 0)` over `250ms`) every `3.0s`.
- **Accessibility:** Screen readers read a single `sr-only` list; animated elements are `aria-hidden="true"`.

### 6.2 Hero & Intro Text Effects (`kushbothra`-accurate)

- **Replaces `PLAN.md`’s random glyph scramble** (which `kushbothra.com/?v=3` does not actually use):
  1. **Masked Line Slide-Up on Load:** Each hero display line sits inside an `overflow: hidden` wrapper and animates `translateY(120% → 0)` over `0.8s cubic-bezier(0.215, 0.61, 0.355, 1)` with `80ms` per-line stagger.
  2. **Blur-Swap Rotating Words + Craft Motifs:** Inside the intro headline (e.g., _"Building at the intersection of `[systems]` and `[interfaces]`."_), words swap every `4s` using `opacity: 0; filter: blur(6px); translateY(±0.35em)` with smooth width transition and subtle UI craft decorations (Figma corner handles, keyframe diamond underline, DevTools box-model tag, or GitHub `+` diff wipe).
  3. **Optional hover micro-scramble:** Reserved strictly for tiny uppercase mono section tags on hover if desired, never on main headings.

### 6.3 Activity Heatmap & Top-Left Pill (`nikhil-dev` + `pushkarpanwar`)

- **Confirmed:** `nikhil-dev.in` uses a custom HTML `<div>` grid (no library), SSR-loaded, with no tooltips or year switcher.
- **Our build-time pipeline (`scripts/fetch-activity.mjs`):**
  - Fetches GitHub `contributionsCollection.contributionCalendar` + latest push event (`repo`, `timestamp`, `url`) via GraphQL/REST using a CI `read:user` PAT secret (`GH_ACTIVITY_TOKEN`) so private contributions are included when enabled on your GitHub profile.
  - Fetches LeetCode `userCalendar.submissionCalendar` + solved count for `omeiirr`.
  - Writes `src/data/activity.json` (committed fallback ensures builds never break if an API rate-limits).
  - Rebuilt daily via scheduled GitHub Actions cron + Cloudflare deploy.
- **UI improvements over `nikhil-dev.in`:**
  - `github / leetcode` tab switch with smooth zero-fetch toggle.
  - Interactive **hover and keyboard-focus tooltips** showing exact date and count (`7 contributions · Nov 14`).
  - Top-left floating pill (`● 3h ago`) with **hover/focus popover** showing repo name and GitHub link (matching `pushkarpanwar`).

### 6.4 Selected Work: Horizontal Showcase (Single JS Controller + Modal)

- **Why changed from `PLAN.md`:** CSS `animation-timeline: view()` conflicts with drag gestures, trackpad horizontal scroll, and `←` / `→` buttons because those cannot mutate the page’s vertical scroll timeline cleanly.
- **Revised architecture:**
  - Desktop (`≥ 900px`, motion enabled): Sticky stage inside a tall scroll section driven by **one lightweight JS controller** syncing vertical scroll progress, pointer drag, `←`/`→` buttons, and keyboard arrows cleanly with zero state conflict.
  - Shows centered active `16:10` card **flanked by peeking adjacent cards**, with the bottom bar (`01 / 04`, runway-orange progress bar, category/year/stack chips, `←` / `→` / `Open`).
  - **Background word:** Giant hollow outlined stroke typography (`-webkit-text-stroke: 1.5px`, `color: transparent`, `~8–10%` opacity) displaying the active project’s `category` (`SIMULATION`, `SEARCH`, `FINANCE`, `AI TOOL`), cross-fading on card change.
  - **Video presentation (`rajatvertexia`-inspired):** Inline `<video autoplay muted loop playsinline preload="none" poster=…>` controlled by `IntersectionObserver` (plays only while visible), plus **click-to-open video modal** for full-resolution viewing with playback controls.
  - **Reduced-motion & mobile fallback:** Automatically switches to a **clean 2×2 bento grid** (desktop reduced-motion, matching `pushkarpanwar`) or vertical card stack (mobile) — no hijacked scroll.

### 6.5 The Whole Shelf & Pop-In (`pushkarpanwar` + `kushbothra`)

- **Pop-in:** `IntersectionObserver` toggles `.is-on` once per row; child elements transition `opacity: 0; translate: 0 1rem` → `1; 0` over `0.8s / 1s cubic-bezier(0.16, 1, 0.3, 1)` with staggered delays (`0.15s`, `0.3s`), **no blur**. Works identically across Chrome, Safari, and Firefox.
- **Hover preview (desktop pointer only):** Hovering any row (in `Featured` or `More builds`) highlights the row in runway orange and displays a floating **`~280px` `16:10` static `poster.jpg` card** tilted `±2deg` with Caveat project name + mono year. Static posters avoid decoding multiple video streams while scrubbing down the list.

### 6.6 Recruiter Mode → `/resume` (`pushkarpanwar` pattern)

- **Simplified from `PLAN.md`:** Instead of maintaining two parallel layouts on `/` via `localStorage` and `?mode=recruiter`, clicking **"Recruiter mode"** in the top bar/menu navigates directly to **`/resume`**.
- `/resume` renders a fast, single-column, zero-animation, ATS-friendly & print-styled résumé (`@media print`) from the exact same `site.yaml`, `experience.yaml`, `certifications.yaml`, and `projects/*.md` data, with `"← Back to portfolio"` and `"Download PDF"` (`window.print()` / static PDF link).

### 6.7 Sky Strip, Departure Board & Final Approach

- **Top sky (`langersword`-inspired):** Lightweight procedural pixel/dithered cloud `<canvas>` (`160–220px`) with two parallax layers and a soft bottom `mask-image` gradient fading cleanly into the background (no hard rectangular seam). Dark mode shifts to night palette + twinkling pixel stars; every ~40s a tiny pixel aircraft crosses.
- **Departure Board (above Contact):** Split-flap / monospace status board driven by `site.yaml` (`NOW BUILDING`, `NEXT UP`, `LAST SHIPPED`).
- **Final Approach (above Footer):** Dusk pixel sky + runway glideslope mini-game:
  - Passive visitors see gentle ambient motion + a subtle glideslope reticle on mouse hover.
  - **Keyboard safety:** `↑` / `↓` keys are only captured when the canvas has focus or after clicking `"Start approach"` — never hijacking normal page scrolling.
  - Best landing flare/touchdown rating stored in `localStorage`. Static dusk runway illustration rendered under `prefers-reduced-motion`.

---

## 7. Media Pipeline Plan

Design the media helper (`scripts/media.sh` + `ffmpeg`) around clean 16:10 (`1280×800`) previews from the start:

1. **Explicit poster timestamp:**
   - Allow passing a poster timestamp (or separate image) instead of always grabbing frame 1, so `poster.jpg` always shows a crisp product UI frame (e.g., Mufahras's search view rather than an intro card).
2. **Mobile portrait handling (`tosi`):**
   - Because `tosi` (`omeiirr/syahi`) is a portrait Android app, support compositing 2–3 portrait screens (or a device frame) onto a `1280×800` stage rather than center-cropping portrait video into landscape.
3. **Product-in-action captures:**
   - Prefer short loops showing core product workflows (e.g., Glideslope's radar scope, Mufahras's live search, Draftly's evidence-grounded tailoring workspace).

---

## 8. Locked Content & Decisions

### Confirmed decisions

- **Motion & UX:** Kushbothra-style masked hero reveal + `blur(6px)` rotating-word craft motifs (replacing hero glyph scramble), `IntersectionObserver` `.is-on` pop-ins, `rajatvertexia` `±5px` vertical micro-slide flipping title (`Developer`, `Builder`), single JS horizontal showcase controller + 2×2 reduced-motion bento fallback + video modal, and `/resume`-based Recruiter Mode.
- **Experience (`experience.yaml`):** **Data Engineer at Shell** (Aug 2023 – present; Databricks, PySpark, Python, SQL, RAG solutions), plus MLH Fellowship (Prep Fellow, 2022), SaffronStays (Web Dev Intern, 2021–2022), and Artistan (Frontend Intern, 2021).
- **Certifications (`certifications.yaml`):** Microsoft Certified: Power Platform Fundamentals (`PL-900`, `2024-11-26`) and Databricks Certified Data Engineer Associate (`2026-09-22`) — credential links to be added later.
- **Activity freshness:** Daily scheduled GitHub Actions rebuild + deploy (`scripts/fetch-activity.mjs` + `GH_ACTIVITY_TOKEN` secret for private contributions); live Worker endpoint (`/api/activity-live`) optional in phase 2.

### Projects (`src/content/projects/`)

#### Featured (`featured: true`)

1. **Glideslope** (`omeiirr/glideslope`, public, live) — Air traffic control in your browser, with voice.
   - _Stack:_ TypeScript, Vite, Preact, Canvas 2D, three.js, Whisper (`transformers.js`, WebGPU/WASM), Piper TTS (WASM), Vitest, GitHub Pages.
   - _Learned:_ Browser speech models via Web Workers & WebGPU/WASM caching; forgiving ICAO phraseology/separation parser; lazy-loading 3D tower + OSM airport data; browser-synthesized engine/radio audio.
2. **Mufahras** (`omeiirr/mufahras`, public, live) — Find any verse or hadith as you type.
   - _Stack:_ Svelte 5, TypeScript, Vite, uFuzzy, ONNX Runtime Web + Hugging Face tokenizers (on-device embeddings), PWA (Workbox), Vitest, Playwright.
   - _Learned:_
     - **Fine-tuning a LoRA model for semantic search.**
     - Tuning search relevance against an evaluation set instead of by feel.
     - Arabic text normalization (diacritics, letter variants) and transliteration matching.
     - On-device semantic embeddings and offline-first PWA loading for a large text dataset.
3. **tosi** (`omeiirr/syahi`, private; local `~/Work/expense-tracker`) — What you _really_ spent, read from your bank SMS.
   - _Stack:_ Expo (SDK 58), React Native, Expo Router, `expo-sqlite`, Reanimated, `expo-notifications`, custom native module + config plugin, Jest.
   - _Learned:_ Parsing messy real-world bank SMS & few-tap user teaching; cross-account self-transfer/bill/refund reconciliation; native Android SMS access & Expo config plugins; on-device privacy-first backups. _(Card shows "Android · APK on request" until Play Store / download link.)_
4. **Draftly** (`omeiirr/resume-builder`, private, live) — Tailor your résumé to a job, without inventing anything.
   - _Stack:_ Next.js 16, React 19, TypeScript, Tailwind 4, Prisma, Supabase (Postgres + Auth), Anthropic / OpenAI / Ollama, Typst, Stripe.
   - _Learned:_ Grounding LLM output against hallucinations via source-ID & numeric-claim checks; full SaaS billing/credits/webhooks; live SQLite-to-Postgres migration; Typst PDF generation.

#### More builds (`featured: false`, carried over from `omeir.dev`)

5. **Schedd** (`omeiirr/schedd`) — Academic schedule/attendance/grades tracker built around Amizone.
6. **Instagram Detective** — Instagram analytics/follower-audit tool from `omeir.dev`.
7. **Quran CLI** (`omeiirr/quran-cli`) — Go terminal app for reading the Quran, fuzzy keyword search, daily verses, and hadith.

_(Note: verify `Schedd`, `Instagram Detective`, and `Quran CLI` exact stack/links from `omeir.dev/projects` when generating their `.md` files in Phase 1; sibling `~/Work/` folders were outside the workspace boundary during planning.)_

---

## 9. Phased Implementation Plan

1. **Phase 1 — Foundation & Content:**
   - Scaffold fresh Astro project + Wrangler static-assets config, `src/content.config.ts` schemas, `site.yaml`, `experience.yaml`, `certifications.yaml`, project Markdown files (4 featured + 3 more builds), `scripts/fetch-activity.mjs`, and `scripts/media.sh` + `public/media/projects/` assets.
2. **Phase 2 — Core Pages & Design System:**
   - `tokens.css` / `global.css` (crosshatch gutters, dashed borders, light/dark themes, reduced-motion bento grid), Header + micro-slide FlipTitle, Kushbothra-style masked Intro + blur-swap motifs, Activity heatmap + top-left popover pill, Experience, Certifications shelf, Departure Board, Contact, Footer, and `/resume` Recruiter Mode.
3. **Phase 3 — Signature Interactive Islands:**
   - Unified Horizontal Showcase controller + hollow stroke category text + video modal, Shelf `IntersectionObserver` pop-in + tilted hover previews, top pixel sky `<canvas>`, and Dusk Final Approach mini-game.
4. **Phase 4 — Verification & Deploy:**
   - Audit in Chromium under both `no-preference` and `reduce` motion, light & dark modes, keyboard navigation, Lighthouse checks (≥ 95), Cloudflare Workers static-assets deploy (`wrangler.jsonc`), daily GitHub Action, and `omeir.dev` DNS cutover.
