# SLOWBREW — From bean to brew

A cinematic, scroll-controlled brand website template for a specialty coffee house.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Three.js · React Three Fiber · GSAP ScrollTrigger · Lenis

## Setup

Requires Node.js 20.9 or newer.

```bash
npm install
npm run photos   # downloads the photography into public/photos (do this once, needs internet)
npm run dev      # http://localhost:3000
```

Production:

```bash
npm run build && npm start
```

Also: `npm run typecheck`.

## Photography: read this first

The photo files are **not included** in this archive: the build environment could not download from Unsplash.

- Before `npm run photos`, images load directly from `images.unsplash.com`.
- After it, they are served from `public/photos`. Re-run `npm run build`, and commit `public/photos` plus `src/data/local-photos.json`.
- If an image cannot load, a warm tonal panel with its description appears instead of a broken image.
- Photos were chosen from Unsplash page descriptions and have **not been visually reviewed**. Check each for subject, crop and any visible third-party branding.
- To swap one, edit `src/data/photos.json` (and remove its id from `local-photos.json`, or re-run the script).
- The three product shots are stock stand-ins, not SLOWBREW packaging. Replace them with real product photography before commercial use.

## Structure

```
src/app                  layout, page, global styles
src/components/story     pinned cinematic sequence (HTML copy + GSAP timeline)
src/components/three     3D scene: bean, liquid, cup, crema and steam shaders, lighting
src/components/sections  editorial sections and footer
src/lib                  shared scroll state, easing, GSAP and Lenis helpers
src/data                 photo manifest
scripts/fetch-photos.mjs photo downloader
```

## The sequence

One ScrollTrigger pins the hero for 7.5 viewport heights and scrubs `story.progress` from 0 to 1. The 3D scene reads it in the render loop, so scrolling forwards and backwards is exact and React does not re-render.

| Progress | Scene |
|---|---|
| 0.00–0.18 | The single bean |
| 0.19–0.31 | The bean opens |
| 0.24–0.52 | Extraction |
| 0.45–0.80 | Cup entry, filling, crema, steam |
| 0.81–1.00 | Brand reveal, espresso to cream |

Camera keyframes are in `src/components/three/Scene.tsx`; text timing is in `BrewStory.tsx`.

## Accessibility and fallbacks

- Reduced motion: no pinning or smooth scroll; three still 3D frames with the same story.
- No WebGL, or a lost context: the same layout with photographs.
- Small or low-core devices: lower geometry, texture and particle counts, capped pixel ratio.

## Before going live

- The footer Instagram link points to instagram.com, and Contact to `hello@slowbrew.example`. Set your own.
- Product descriptions, brew ratios, "Explore blend" notes, origin captions and "The heart of the bean" interlude are sample copy.

## Assets and licences

See [CREDITS.md](CREDITS.md).
