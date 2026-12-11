# omeir.dev

Astro static site, deployed to Cloudflare Workers static assets.

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # -> dist/
npm run deploy     # build + wrangler deploy
npm run activity   # refresh src/data/activity.json (needs GH_ACTIVITY_TOKEN for GitHub)
```

## Updating content (no component edits)

| What | Where |
| --- | --- |
| Name, titles, intro, bio, status, departure board, socials | `src/content/profile.yaml` |
| Projects | one `src/content/projects/<slug>.md` each (`featured: true` puts it in Selected Work) |
| Jobs | `src/content/experience.yaml` |
| Certifications | `src/content/certifications.yaml` |
| Testimonials | `src/content/testimonials.yaml` (section hides while empty) |

The build fails with a clear message if a field is missing or mistyped (`src/content.config.ts`).

## Project media

```sh
# landscape video -> 1280x800 webm + mp4 loop + poster
scripts/media.sh <slug> capture.mp4 <start-s> <duration-s> <poster-at-s>
# portrait app screenshots -> poster composited on a 16:10 stage
scripts/media.sh <slug> --stage s1.png s2.png s3.png
```

Then set `media.video: /media/projects/<slug>/preview` and/or `media.poster: /media/projects/<slug>/poster.jpg`.

## Deploy secrets (GitHub Actions)

`GH_ACTIVITY_TOKEN` (classic PAT, `read:user`), `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.
The workflow also runs daily to refresh the heatmap.
