# forma — repo guide for AI agents

Prototype for a client demo: a virtual 360° tour + a landing page for an architecture
studio, styled loosely after `pilot.urbania3d.app`. pnpm workspace monorepo.

## Structure

- `apps/tour` — the 360° panorama viewer (scenes/hotspots in `apps/tour/src/tour/scenes.ts`).
- `apps/landing` — Next.js 16 (App Router) marketing landing page. This is where most
  recent work has happened.

Root scripts (run from repo root): `pnpm dev:landing`, `pnpm dev:tour`,
`pnpm build:landing`, `pnpm build:tour`.

## landing app map

- `src/app/page.tsx` → renders `<Hero />` only (single full-viewport screen, no scroll).
- `src/app/exterior/page.tsx` → renders `<ExteriorScene />`, the screen reached from the
  Hero's "Ver Exterior" button. Its door pin's "Ver por Piso" option navigates to `/pisos`.
- `src/app/unidades/page.tsx` → renders `<UnidadesScene />`, a card grid of units (photos,
  status, specs) reached from the Menú drawer.
- `src/app/pisos/page.tsx` → renders `<PlantaScene />`, a full-screen floor plan with
  clickable room hotspots (dot markers + polygon highlight on hover, a slide-in info card,
  "Ver Foto" lightbox). Reached from the Menú drawer ("Pisos") and ExteriorScene's door pin.
  **This used to be a modal (`PlantaModal.tsx`, opened via `open`/`onClose` props from every
  scene) — it was converted to its own route because a modal felt cramped/unprofessional for
  this content. The modal is deleted; don't resurrect that pattern for Pisos.**
- `src/components/Hero.tsx` — full-bleed facade photo, LT logo + "LT-Desarrollos", two CTA
  pills ("Ver Exterior" → `/exterior`, "Tour 360°" → external tour URL).
- `src/components/ExteriorScene.tsx` — same facade photo, a "Volver" button, and a pin over
  the front door (warm glow on hover) that opens a small menu (external tour / "Ver por Piso").
- `src/components/MenuDrawer.tsx` — the "Menú" button's slide-in panel. Wired identically into
  all four scenes (Hero, ExteriorScene, UnidadesScene, PlantaScene); "Pisos" and "Unidades"
  navigate directly (`router.push`), "Ubicación" opens `UbicacionModal` via a callback prop.
- `src/components/UbicacionModal.tsx` — the "Ubicación" menu item's modal, shared by all
  four scenes.
- `src/components/CalibrateTool.tsx` (`/calibrate`, dev-only — 404s in production via a
  `NODE_ENV` check) — click-on-the-image tool to read off pixel coordinates. Used to hand-
  calibrate the hotspots described in "Image assets" below.
- `public/images/lt-logo.png` — the LT-Desarrollos mark, pre-processed (background/watermark
  text removed, tinted navy) from a client-supplied PNG. Don't reprocess the original file.

## Image assets

All photos in `public/images/` are WebP, not PNG. The client-supplied renders arrived as
14-24MB raw PNGs (uncompressed exports) — that made Turbopack's on-demand dev-mode image
optimization painfully slow (see the WSL gotcha below) and gave a slow LCP in production.
Converted via `sharp` (present in `apps/tour/node_modules/sharp`; not hoisted into
`apps/landing`, so run conversion scripts with `cwd` there, or resolve the path explicitly)
at quality ~70-85, landing at 85-94% smaller with no visible quality loss on inspection. If
a new photo asset arrives as a huge PNG, compress it the same way before committing — don't
commit source images over 2-3MB.

**Landmine: two images have hand-calibrated pixel coordinates baked into the code.**
`facade-day.webp` (the door pin in `ExteriorScene.tsx` — `DOOR_PIXEL` / `IMAGE_NATURAL_SIZE`)
and `floor-plan.webp` (the room hotspots/outlines in `PlantaScene.tsx` — `SAFE_BOUNDS` +
`SECTORS`, positioned via the `useObjectCoverPosition`/`useSmartCover*` hooks) both have
coordinates captured by clicking on the image with `/calibrate`. If you resize either file,
**every** one of those coordinates must be rescaled by the same factor (new width / old
width) or every pin/hotspot/outline silently misaligns. `IMAGE_NATURAL_SIZE` in the component
is a hardcoded assumption, not something read from the DOM — it must always equal the actual
delivered file's real pixel dimensions.

`floor-plan.webp` was briefly bumped from 3840x2581 to a sharper 5120x3441 (a genuinely
higher-quality re-render, not an upscale) to fix blur when the smart-cover crop zooms into
just the house, then reverted — the load-time cost wasn't worth the sharpness gain. 3840px
wide is the current sweet spot for both calibrated images; if you revisit this, re-check
actual load time in production before keeping a bump, not just visual quality.

## Conventions established this project

- **Fade transitions everywhere.** Any screen that navigates away from itself (Hero → tour,
  Hero → /exterior, ExteriorScene → tour, ExteriorScene → Volver) fades its UI out first
  (`exiting` state, ~400ms) before calling `router.push` or `window.location.href`. New
  screens should follow the same `visible`/`exiting` state pattern already in Hero.tsx and
  ExteriorScene.tsx.
- **bfcache gotcha:** any component using that fade-before-navigate pattern must also listen
  for `pageshow` and reset state when `event.persisted` is true — otherwise, after a real
  browser-back from an external site, the page comes back frozen mid fade-out (invisible
  buttons). See the `pageshow` effect in both Hero.tsx and ExteriorScene.tsx.
- **Full-bleed `absolute inset-0` wrappers need `pointer-events-none`** with
  `pointer-events-auto` on the actually-interactive children — otherwise they silently
  swallow clicks on anything positioned underneath/around them (bit us once with the
  Menú/QR/fullscreen buttons).
- **Pins over the facade photo must not use hardcoded percentages.** The image renders with
  `object-cover`, so its visible crop changes with the container's aspect ratio — a
  percentage calibrated on desktop lands in the wrong place on mobile portrait. Use the
  `useObjectCoverPosition` hook pattern in `ExteriorScene.tsx` (pixel coords on the original
  image + natural image size → recomputed on resize) for any new hotspot on this image.
- **Placeholder-but-visible, not disabled.** This is a client demo prototype: menu items
  without a real destination yet (currently Amenities, Contacto, Peatonal — Edificio, Pisos,
  Unidades, and Ubicación are wired) are still styled fully "live" — no "Pronto" badges, no
  grayed-out state. They currently just close the menu on click. Don't add disabled/badge
  treatment unless asked.
- **Color identity:** navy `#081428` (+ `#0f2748` for hover-lighten) and zinc/white, distinct
  from the black/white reference site. Font is Geist (already loaded via `next/font/google`
  in `layout.tsx`) — don't reintroduce Arial/system fonts in `globals.css`.
- **Short-screen (low viewport height) layouts:** a plain `sm:` breakpoint only checks width,
  so a wide-but-short window (unmaximized browser, landscape mobile) can still get "desktop"
  spacing and overflow vertically. Tailwind v4 lets you stack a normal breakpoint with an
  arbitrary media query in one class — e.g. `sm:[@media(min-height:720px)]:gap-4` — so desktop
  sizing only kicks in once there's actually enough height. See `MenuDrawer.tsx` for the
  pattern; reuse it for any new desktop-sized spacing/sizing that could overflow on short
  viewports.

## Deploys

Both `forma-tour` and `forma-landing` are Vercel projects linked via `vercel link`
(`.vercel/project.json` in each app), **not connected to GitHub's git integration**. Pushing
to GitHub does NOT trigger a deploy. To ship a change:

```
cd apps/landing && npx vercel --prod   # forma-landing-theta.vercel.app
cd apps/tour && npx vercel --prod      # forma-tour.vercel.app
```

## Dev environment gotcha (WSL/drvfs)

If this repo lives on a Windows drive mounted into WSL (e.g. `/mnt/c/...`, `/mnt/d/...`),
there are two distinct WSL-related slowness/staleness traps here — don't assume it's the
same one:

1. **Stale hot-reload.** Turbopack's file watcher (inotify) doesn't see edits reliably
   across the 9p mount, or a new nested element inside an existing component sometimes
   doesn't show up via Fast Refresh even after a normal edit. If a change "does nothing"
   visually despite a correct source edit, don't assume a CSS/logic bug — kill the dev
   server, `rm -rf apps/landing/.next`, and restart (`pnpm dev:landing`) before debugging
   further. This has been the fix nearly every time dev behaved inexplicably in this repo.
2. **Slow/hanging image requests.** Next optimizes images on-demand per request in dev via
   `sharp`, reading the source file across that same 9p boundary — slow for large files
   regardless of the first gotcha. Combined with an oversized source PNG (see "Image
   assets" above) a single image request can take many seconds or seem to hang, even
   though production (pre-built on native Linux, served from Vercel's CDN) is fine. If a
   background image looks broken/blank/slow only in dev, check the actual file size on
   disk before suspecting the code — and confirm production separately before digging in,
   since dev-only slowness here is usually environmental, not a real bug.

Verifying UI changes with real screenshots (e.g. a headless-browser script) instead of
trusting the code alone is useful when this project has been burned before by effects that
looked right in code but weren't checked against the actual render — but only do this for
specific, targeted cases, and when asked, not as a default step on every change.
