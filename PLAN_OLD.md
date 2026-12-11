# omeir.dev v2: plan

Status: draft for review, 2026-12-11. Nothing is built yet.
Items marked **[decide]** need your answer. They are also collected in §12.

---

## 1. Goal

Replace the current Next.js/Vercel portfolio with a faster, more personal site that:

- shows the four new projects, each with a moving preview, its stack, and what I learned building it;
- has a few memorable interactive touches without getting in the way;
- is updated by editing content files, never components;
- costs nothing to host.

**Non-goals for v1:** blog (keep linking to `blog.omeir.dev`), CMS UI, i18n, analytics dashboards.

---

## 2. Stack decisions

| Topic | Decision | Why / alternative considered |
|---|---|---|
| Framework | **Astro 5** (static output) | Ships zero JS by default. The interactive bits are small "islands" written in vanilla TS, not React, so the page stays light. langersword.in is built with Astro too. |
| Hosting | **Cloudflare Workers with static assets** | Free, global, and the same Worker can later serve the few dynamic endpoints (§8.10, §8.11) using KV/D1, plus visitor city from `request.cf`. Cloudflare now recommends Workers static assets over Pages for new projects. |
| Styling | Plain CSS with custom properties + Astro scoped styles | The design is bespoke, so a utility framework adds little. Tailwind 4 is fine too if you prefer it. **[decide]** |
| Animation | CSS (scroll-driven animations, `@keyframes`) first, a few lines of TS where CSS can't do it | GSAP (amyth) and Lenis (rajat, kushbothra) are nice to have, not required. Add Lenis only if native scrolling feels rough in the horizontal section. |
| Content | **Astro content collections** with Zod schemas | See §3. This answers "easy to update via a config file". |
| Media | Short **MP4/WebM loops** instead of GIFs | A 6 s GIF is 5–15 MB, while the same clip as WebM is 300–800 KB and sharper. They behave like GIFs: `autoplay muted loop playsinline`. |
| Fonts | Self-hosted via Fontsource | See §5. No Google Fonts request, no layout shift. |
| Domain | Move `omeir.dev` DNS to Cloudflare | Needed to use the Worker on the apex domain. Keep the `blog.` record as is. |

---

## 3. Content model (the "config file")

One folder, everything type-checked at build. A typo in a field fails the build instead of producing a broken page.

```
src/content/
  site.yaml              name, rotating titles, bio, socials, resume link, status ("open to work")
  projects/
    glideslope.md        one file per project: frontmatter + optional long write-up
    mufahras.md
    tosi.md
    draftly.md
  experience.yaml        list of roles
  certifications.yaml    list of certs
  testimonials.yaml      empty for now; the section hides itself when empty
public/media/projects/<slug>/
  preview.webm, preview.mp4, poster.jpg, cover.jpg
```

**Adding a project** = add one `.md` file plus its media folder, then push. CI builds and deploys.

### Project schema

```yaml
---
title: Glideslope
slug: glideslope
tagline: Air traffic control in your browser, with voice.     # one line, shown on cards
summary: >                                                   # 2–3 sentences
  ...
category: Simulation        # shown as the big faded word behind the card (see §8.4)
year: 2026
featured: true              # featured → horizontal showcase; false → "more builds" list
order: 1                    # sort within its group
status: live                # live | wip | private
stack: [TypeScript, Vite, Preact, three.js, Whisper (transformers.js), Piper TTS]
learned:
  - ...
links:
  live: https://omeiirr.github.io/glideslope/
  repo: https://github.com/omeiirr/glideslope   # omit for private repos
media:
  video: /media/projects/glideslope/preview      # .webm + .mp4 appended
  poster: /media/projects/glideslope/poster.jpg
accent: "#4fb3ff"           # optional; tints the card glow / hover
---
Optional longer write-up in Markdown (used by /projects/<slug> if we add detail pages later).
```

### Other schemas (short)

```yaml
# experience.yaml
- org: Shell
  url: https://shell.com
  role: Data Engineer
  from: 2023-08
  to: present
  location: Bengaluru
  points:
    - Building enterprise data pipelines with Databricks and PySpark
    - Building RAG (retrieval-augmented generation) solutions
  stack: [Databricks, PySpark, Python, SQL, RAG]

# certifications.yaml
- name: Microsoft Certified: Power Platform Fundamentals (PL-900)
  issuer: Microsoft
  date: 2024-11-26
  credential: https://…  # link to be added later
  badge: /media/certs/pl-900.png
- name: Databricks Certified Data Engineer Associate
  issuer: Databricks
  date: 2026-09-22
  credential: https://…  # link to be added later
  badge: /media/certs/databricks-dea.png

# testimonials.yaml (later)
- quote: "…"
  name: …
  role: …
  link: https://linkedin.com/in/…
```

`site.yaml` holds the rotating title words, `[Developer, Builder]` (decided).

---

## 4. Page structure (single page, top to bottom)

Layout follows rajatvertexia: a **centred column (~880–960 px) with hatched side gutters** and hairline section dividers. The rulers from amyth are dropped, as you asked.

Fixed chrome (visible while scrolling):

- **Top-left:** a small activity pill: "● committed 3h ago" from the latest public GitHub push (pushkar).
- **Middle-left:** the section navigator, a stack of short ticks. The current section's tick is longer and darker, and hovering shows the label (pushkar).
- **Top-right:** a menu button that opens a panel with section links, theme toggle, **Recruiter mode**, résumé and socials.

Sections:

| # | Section | Inspiration | Notes |
|---|---|---|---|
| 0 | **Sky strip** | langersword | Thin band of slowly drifting pixel-art clouds above the header (§8.8). |
| 1 | **Header / identity** | rajatvertexia | Photo (placeholder until you send one), name, flipping title (§8.2), social icons, email, "Work with me" button, status dot. |
| 2 | **Intro** | rajatvertexia / amyth | Big statement on the left, 2–3 short paragraphs on the right. Headline gets the text effect (§8.9). |
| 3 | **Activity** | nikhil-dev | GitHub / LeetCode heatmap with a tab switch (§8.1). |
| 4 | **Selected work** | pushkar | Full-bleed horizontal scroll of featured projects with the faded outline word behind (§8.4). |
| 5 | **The whole shelf** | pushkar | Compact list: featured first, then "more builds"; hovering a row shows a floating preview (§8.5). Rows pop in (§8.7). |
| 6 | **Experience** | — | Timeline from `experience.yaml`. |
| 7 | **Certifications** | pushkar "shelf" | Badge cards: PL-900, Databricks DEA (§8.6). |
| 8 | **Testimonials** | pushkar | Hidden until `testimonials.yaml` has entries. The submit form comes in phase 3. |
| 9 | **Contact / outro** | pushkar | "Let's build something together", contact button, copy-email chip, social chips. |
| 10 | **End piece** | amyth + pushkar | Interactive ending (§8.10). |
| 11 | **Footer** | langersword | Index nav, "elsewhere" links, local Bengaluru time, source link, "© 2026", back to top. |

---

## 5. Visual design

**Typography.** amyth uses *Circular Std*, a paid font (~$300+ for web), and langersword uses *Bricolage Grotesque* and *JetBrains Mono*. Proposal:

| Role | Font | Notes |
|---|---|---|
| Headings | **Bricolage Grotesque** (decided) | Variable font; tighter optical size for large display text. |
| Body | **Satoshi** (free, Fontshare) | Calm geometric body text next to Bricolage's character. |
| Labels, numbers, metadata | **JetBrains Mono** | The small uppercase mono labels (`SELECTED WORK`, `07 / 08`). |
| Hand-written accents | **Architects Daughter** (amyth's fallback for its "Hand" font) or **Caveat** | Used sparingly for margin notes like "kind words I keep" and "the whole shelf of builds". |

**Colour.** Off-white paper (`#fafaf8`) / near-black ink, one accent colour: **runway orange**, the colour of airport signage and flight strips, a nod to Glideslope. Fills and graphics use `#E8590C`; accent *text* uses the darker `#C2410C` (≈5:1 on paper, passes AA); dark theme uses `#FF8A4C`. The heatmap uses 4 tints of the same orange. Each project may tint its own card via `accent`. Full dark theme from day one (toggle in the menu, defaults to system).

**Motion rules.** Everything respects `prefers-reduced-motion` (animations off, clouds still, flip title shows the first word). Nothing animates on the main thread during scroll except the horizontal showcase transform.

**Originality.** We borrow patterns (layout, horizontal showcase, heatmap), not anyone's assets or signature pieces. Pushkar's cat mascot and satellites, and amyth's blueprint outro, are replaced by our own end piece (§8.10).

---

## 6. Projects: draft content

Drafted from each repo's README / CLAUDE.md / FEATURES.md. **The "learned" bullets are my inference from what each project does. Please rewrite them in your own words; they matter most to readers.**

### 6.1 Glideslope (`omeiirr/glideslope`, public)

- **Tagline:** Air traffic control in your browser, with voice.
- **Summary:** A free, open-source ATC simulator. You're Schiphol Approach, vectoring arrivals onto the ILS on a radar scope, or Schiphol Tower in a 3D cab built from OpenStreetMap. Talk to pilots with push-to-talk; they read back over the radio, and the game corrects your ICAO phraseology. Everything, including speech recognition, runs on your machine.
- **Stack:** TypeScript, Vite, Preact, Canvas 2D, three.js, Whisper via transformers.js (WebGPU, WASM fallback), Piper TTS (WASM), Vitest, GitHub Pages.
- **Learned (draft):**
  - Running speech models fully in the browser: Web Workers, WebGPU with a WASM fallback, caching 40–200 MB models.
  - Turning a real rulebook (ICAO phraseology, separation and wake minima) into a forgiving parser that still teaches.
  - Keeping the core fast by lazy-loading the 3D tower view and its 2 MB of airport data only when needed.
  - Synthesising engine and radio sound in the browser with no audio files.
- **Links:** live https://omeiirr.github.io/glideslope/ · repo.
- **Category word:** Simulation.

### 6.2 Mufahras (`omeiirr/mufahras`, public)

- **Tagline:** Find any verse or hadith as you type.
- **Summary:** Search the Quran and the six major hadith collections in English, Arabic or transliteration, with typos, abbreviations and words in any order. "Search by meaning" finds passages that say what you describe in other words. No accounts, no ads, works offline once loaded.
- **Stack:** Svelte 5, TypeScript, Vite, uFuzzy, ONNX Runtime Web + Hugging Face tokenizers (on-device embeddings), PWA (Workbox), Vitest, Playwright.
- **Learned (draft):**
  - Tuning search relevance against an evaluation set instead of by feel.
  - Arabic text normalisation (diacritics, letter variants) and transliteration matching.
  - Semantic search with embeddings computed on the device, without a server.
  - Making a large dataset load fast and work offline as an installable PWA.
- **Links:** live https://omeiirr.github.io/mufahras/ · repo.
- **Category word:** Search.

### 6.3 tosi (`omeiirr/syahi`, private; local `~/Work/expense-tracker`)

> Shown on the site as **tosi** (decided 2026-12-11). The repo name `syahi` is not shown.

- **Tagline:** What you *really* spent, read from your bank SMS.
- **Summary:** An Android-first, on-device expense tracker for India. It reads bank SMS and nets out what isn't real spending (self-transfers, card bill payments, refunds, duplicate alerts), striking those through instead of hiding them. It learns new bank formats from a few taps. No account, no server.
- **Stack:** Expo (SDK 58), React Native, Expo Router, expo-sqlite, Reanimated, expo-notifications, custom native module + config plugin, Jest.
- **Learned (draft):**
  - Parsing messy real-world text reliably, and letting users teach the parser without typing.
  - Reconciliation logic: matching references and amounts across accounts to detect self-transfers.
  - Native Android work inside Expo: SMS access, background wake-ups, config plugins.
  - Privacy-first design: everything on device, backups through Android's own backup.
- **Links:** private repo, no link. Not on the Play Store; card shows "Android · APK on request" with a contact link. Easy to change to a download link later.
- **Category word:** Finance.

### 6.4 Draftly (`omeiirr/resume-builder`, private)

- **Tagline:** Tailor your résumé to a job, without inventing anything.
- **Summary:** Keep a complete library of your experience, pick the facts that fit a job description, and get AI wording suggestions grounded in those facts. Suggestions that cite unknown sources or add new numbers are discarded. Exports to Typst and PDF; imports existing résumés from PDF or DOCX.
- **Stack:** Next.js 16, React 19, TypeScript, Tailwind 4, Prisma, Supabase (Postgres + Auth), Anthropic / OpenAI / Ollama, Typst, Stripe.
- **Learned (draft):**
  - Guarding LLM output against hallucination: source-ID grounding and numeric-claim checks.
  - Building a complete SaaS: auth, credits, one-time payments, webhooks, refunds.
  - Migrating a live app from SQLite to Postgres.
  - Document generation with Typst.
- **Links:** live https://resume-builder-plum-three.vercel.app/ · private repo, no link.
- **Category word:** AI Tool.

**Featured vs. more builds:** all four could be featured. Older public projects (quran-cli, instagram-analyzer, schedd, omeir.dev) could fill "more builds" so the list doesn't look thin. **[decide]**

**Media to record:** a 5–8 s loop and a poster image per project (screen capture → `ffmpeg` to WebM/MP4). Glideslope and Mufahras already have screenshots and a showcase video in their repos.

---

## 7. Experience

Shell (**Data Engineer**, Aug 2023 – present: enterprise data pipelines on Databricks/PySpark, RAG solutions), MLH Fellowship (Prep Fellow, 2022), SaffronStays (Web Dev Intern, 2021–22), Artistan (Frontend Intern, 2021).
Older roles are carried over from the current site. The intro moves from "Microsoft tooling" to "data engineer who builds products": pipelines and RAG at work, shipped apps on the side.

---

## 8. Feature specs

### 8.1 Activity heatmap (GitHub / LeetCode)

*Your question: is nikhil-dev's a library?* The site is Next.js and loads the data client-side after page load, so the source isn't in the HTML. Its look matches **react-activity-calendar** (with the `github-contributions-api.jogruber.de` proxy), the common setup. Either way, it's ~80 lines to build ourselves, and we avoid shipping React for one widget.

- **Data at build time, not in the browser.** A build script fetches:
  - GitHub: GraphQL `contributionsCollection.contributionCalendar` (needs a read-only token in CI; includes private contributions if "show private contributions" is enabled on your profile).
  - LeetCode: public GraphQL `userCalendar.submissionCalendar` for user `omeiirr`.
  - Writes `src/data/activity.json`.
- **Render:** an inline SVG grid of 53×7 squares, 5 shades of the accent, month/day labels, a legend, a total ("162 problems solved"), and a tooltip on hover/focus. Tabs switch github / leetcode with no extra request.
- **Freshness:** a scheduled GitHub Action (daily) rebuilds and redeploys. The top-left "committed 3h ago" pill uses the same data plus the latest public push event at build time, so it's within a day. If you want it live, a tiny Worker endpoint can fetch the latest event, cached 10 min. **[decide: daily vs live]**
- **Fallback:** if a fetch fails, keep the last good `activity.json` (committed) so the build never breaks.

### 8.2 Flipping title under the name

- A line like "Data Engineer" that cycles every ~2.5 s through the words in `site.yaml`.
- Implementation: a fixed-height box whose words roll vertically (CSS `translateY` stepping), with a slight blur on the moving word.
- Accessible text: screen readers get all words once ("Data Engineer, Builder, …") via a visually-hidden span; the animated part is `aria-hidden`.

### 8.3 Project cards with moving previews (rajatvertexia "gif presentation")

- `<video autoplay muted loop playsinline preload="none" poster=…>` with WebM + MP4 sources.
- Played only while on screen (IntersectionObserver play/pause) to save CPU and battery.
- On reduced motion or Save-Data: show the poster only.

### 8.4 Selected work: horizontal showcase

- A tall section (height = number of cards × viewport) with a `position: sticky` inner stage. Scrolling down moves the card strip sideways.
- Driven by CSS **scroll-driven animations** (`animation-timeline: view()`), which Chrome, Edge and Safari 26 support. Firefox gets a ~20-line JS fallback that maps scroll progress to `translateX`.
- Drag to scroll on desktop and native swipe on touch; arrow buttons and `← →` keys for accessibility. "Throw" momentum is skipped in v1.
- **Faded background word:** the active card's `category` ("Simulation", "Search"…) in huge outlined type (`-webkit-text-stroke`, transparent fill, ~8% opacity), cross-fading as the active card changes.
- Each card: index (`01 / 04`), title, preview video, tagline, stack chips, links. A round "View ↗" cursor bubble appears on hover.
- Mobile: becomes a normal vertical stack (no hijacked scrolling).

### 8.5 The whole shelf: list with hover preview

- Rows: title · tagline (truncated) · category · `featured` badge · year · ↗.
- Hovering a row shows a floating ~320 px poster/video that follows the cursor with a little lag. This is desktop only; touch shows nothing extra.
- Keyboard focus on a row shows the preview pinned beside it.

### 8.6 Certifications

- Badge cards: logo, name, issuer, date, "Verify ↗" link to the credential.
- Laid out like a small shelf, which leaves room to grow. Driven by `certifications.yaml`.

### 8.7 Pop-in of projects (kushbothra)

- Rows and cards fade and rise in (opacity 0→1, translateY 16px→0, staggered ~60 ms) as they enter the viewport.
- CSS `animation-timeline: view()` where supported, with an IntersectionObserver class toggle as the fallback. Runs once per element.

### 8.8 Pixel-art clouds (langersword)

- 3–5 small pixel clouds (drawn as tiny PNG/SVG sprites, `image-rendering: pixelated`) drifting at different speeds and sizes in a 120–160 px band at the top, using pure CSS `@keyframes`.
- **Personal touch:** every ~40 s a tiny pixel aircraft crosses the band, a nod to Glideslope.
- Dark theme swaps to dimmer clouds and a few twinkling pixel stars.
- I'll draw the sprites, not copy langersword's.

### 8.9 Text effects (kushbothra)

- The headline in §2 and section labels get a **scramble-in**: characters cycle through random glyphs and settle left to right when they first enter the viewport. Mono labels also replay it on hover.
- ~40 lines of TS, no library. Skipped under reduced motion.
- Optional second effect: a hand-drawn underline that "draws" under one keyword (like pushkar's "together"). **[decide: one or both]**

### 8.10 End piece (replaces amyth's scan outro + pushkar's satellites)

Visitor cities are dropped as the default. Options, all original and tied to Glideslope / the pixel sky:

| Option | What it is | Backend | Effort |
|---|---|---|---|
| **A. Final approach (recommended)** | The pixel clouds come back at the bottom of the page, now at dusk. A tiny pixel plane sits on approach; the visitor steers it with ↑/↓ (or dragging) down the glideslope onto a pixel runway. Land it and it taxis to a stand next to "Let's build something together", and a radio line appears: "omeir.dev tower, welcome, contact me on …". A miss gives "go around" and another try. Best landing is kept in `localStorage`. | none | M |
| B. Radar of my work | A sweeping radar scope where each blip is a project or a month of commits (build-time GitHub data). Hovering a blip shows its callsign (`MUF`, `GLD`), clicking opens the project. | none | S–M |
| C. Departure board | A split-flap board flips through "now building / next up / last shipped", driven by `site.yaml`. Calm and readable, no game. | none | S |
| D. Paper-plane guestbook | Visitors fold a paper plane with a 3-word note that glides across the footer; the last 20 notes drift by. Needs moderation and spam protection. | Worker + KV/D1 | M–L |

**Decided: A + C.** C (departure board) sits just above Contact as a status board; A (final approach) is the last thing before the footer. Both ship in phase 1.

All options: skipped under reduced motion (a static illustration instead), keyboard-playable, and never block the contact links above.

### 8.11 Recruiter mode

pushkar's "recruiter mode" is simply a link to `/resume`. Proposal:

- A **toggle in the menu** that switches the page into a dense, effects-off layout: no clouds or scramble, no horizontal scroll (projects as a plain list), and experience and skills first, plus a big "Download résumé (PDF)" button.
- The same content is also served as **`/resume`**, a printable one-page résumé generated from the same YAML. Ctrl+P gives a clean PDF, so the résumé no longer drifts from the site.
- The choice is remembered in `localStorage`, and `?mode=recruiter` links straight into it (handy for job applications).

### 8.12 Testimonials (later)

- Phase 1: section renders from `testimonials.yaml`, hidden when empty.
- Phase 3: "Worked with me? Write a testimonial" form → Worker → D1 with `approved = false` → you approve (simplest: an email notification + edit the YAML yourself). Turnstile for spam. Collect email only if you want it, never shown.

### 8.13 Footer (langersword)

- "elsewhere" row (GitHub, LinkedIn, X, blog, email), local time in Bengaluru with a day/night indicator, index nav, "source ↗" link to the repo, "© 2026 Omeir Fawaz", back to top.

---

## 9. Performance & accessibility budget

- Lighthouse ≥ 95 on all four scores. LCP < 1.5 s on 4G. JS < 30 KB gzip on first load (excluding videos).
- Videos `preload="none"`, posters lazy-loaded below the fold; fonts subset Latin and preloaded (2 files).
- Full keyboard support for menu, nav, carousel, shelf. Visible focus rings. Colour contrast AA in both themes.
- Everything works with JS disabled except the toggles (content is all static HTML).

---

## 10. Project structure

```
src/
  content/              (see §3)
  content.config.ts     Zod schemas
  data/activity.json    generated by scripts/fetch-activity.ts
  components/           Header, FlipTitle, Heatmap, Showcase, Shelf, Certs, Experience, Contact, Radar, Footer, SectionNav, Menu, Clouds
  scripts/              tiny islands: scramble.ts, showcase.ts, hover-preview.ts, section-nav.ts, mode.ts
  styles/               tokens.css, global.css
  pages/index.astro, pages/resume.astro
worker/                 (phase 2) API routes: /api/landings, /api/activity-live
public/media/           project videos, posters, cert badges, sprites
scripts/fetch-activity.ts
.github/workflows/deploy.yml   build + deploy on push and daily cron
wrangler.jsonc
```

---

## 11. Phases

1. **Phase 1, launch (replaces current site):** layout, header with flip title, intro, projects (showcase + shelf + previews + pop-in), experience, certifications, contact, footer, dark mode, recruiter mode + `/resume`, heatmap (build-time), clouds, scramble. Deploy to Cloudflare, switch DNS.
2. **Phase 2, alive:** live "last commit" pill; option D end piece if chosen.
3. **Phase 3, social:** testimonial submissions with moderation, project detail pages (`/projects/<slug>`) from the Markdown bodies.

---

## 12. Open questions

1. ~~Expense tracker name~~ → **tosi**.
2. ~~Draftly URL~~ → https://resume-builder-plum-three.vercel.app/. tosi: local APK only, not on the Play Store.
3. Rewrite the "learned" bullets in §6 (or approve the drafts).
4. Include older projects (quran-cli, instagram-analyzer, schedd) in "more builds"?
5. ~~Title words~~ → Developer / Builder. Intro statement: I'll draft it; you edit.
6. ~~Shell role~~ → Data Engineer: Databricks/PySpark pipelines, RAG solutions.
7. ~~Cert dates~~ → PL-900 2024-11-26, Databricks DEA 2026-09-22. Credential links: you'll add them later.
8. ~~Fonts~~ → Bricolage Grotesque headings, Satoshi body, Caveat accent.
9. ~~Accent~~ → runway orange (my pick, §5).
10. ~~Styling~~ → plain CSS (default).
11. ~~Heatmap~~ → daily rebuild (default).
12. ~~End piece~~ → A (final approach) + C (departure board).
13. ~~Text effects~~ → scramble + drawn underline (default).
14. ~~LeetCode~~ → `omeiirr`. Photo: placeholder for now; you'll send one.
