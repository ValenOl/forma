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
  Hero's "Ver Exterior" button.
- `src/components/Hero.tsx` — full-bleed facade photo, LT logo + "LT-Desarrollos", two CTA
  pills ("Ver Exterior" → `/exterior`, "Tour 360°" → external tour URL).
- `src/components/ExteriorScene.tsx` — same facade photo, a "Volver" button, and a pin over
  the front door (warm glow on hover) that links to the external tour.
- `src/components/MenuDrawer.tsx` — the "Menú" button's slide-in panel, shared by Hero (not
  yet wired into ExteriorScene).
- `public/images/lt-logo.png` — the LT-Desarrollos mark, pre-processed (background/watermark
  text removed, tinted navy) from a client-supplied PNG. Don't reprocess the original file.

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
  without a real destination yet (Edificio, Pisos, Unidades, Amenities, Ubicación, Contacto,
  Peatonal) are still styled fully "live" — no "Pronto" badges, no grayed-out state. They
  currently just close the menu on click. Don't add disabled/badge treatment unless asked.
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

If this repo lives on a Windows drive mounted into WSL (e.g. `/mnt/d/...`), Turbopack's
file watcher (inotify) does not see edits reliably. After changing code, hot-reload may
silently keep serving stale content — kill and restart the dev server
(`pkill -f "next dev"` / `pkill -f "next-server"` then `pnpm dev:landing` again) before
trusting what you see in the browser. Always verify UI changes with real screenshots
(e.g. a headless-browser script) rather than trusting the code alone — this project has
been burned before by effects that looked right in code but weren't checked against the
actual render.
