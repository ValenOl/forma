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

## tour app (`apps/tour`)

Uses `@photo-sphere-viewer/virtual-tour-plugin` (`positionMode: "manual"`, `renderMode: "2d"`).
Scenes/links live in `src/tour/scenes.ts`; the viewer is built in `src/tour/createViewer.ts`.

- **`/calibrate` route** (`CalibrateView.tsx`) logs `scene="<id>" yaw=Xdeg pitch=Ydeg` on
  click over the live panorama — the only practical way to get correct hotspot coordinates,
  since you can't click inside a 360° viewer from code. Workflow: user opens
  `https://forma-tour.vercel.app/calibrate`, navigates via the "Ambientes" menu, clicks the
  target point, pastes back the overlay line + which scene the pin should link *to*. Then
  `grep` `scenes.ts` for that scene's `links` array, confirm which entry matches the target
  (some scenes like `hallway` have multiple incoming links — don't guess from paste order if
  it's ambiguous, ask), and edit only that link's `position`.
- **Two distinct angles per link, don't conflate them.** A link's `position` (yaw/pitch) is
  used BOTH to place the hotspot marker in the origin scene AND, by the plugin's default, as
  the camera angle the destination scene opens on after the transition. Those are not the
  same thing — a marker calibrated to sit near the floor for correct placement will also make
  the *arrival* view point at the floor. Fix: give a link an optional
  `data: { arrivalView: { yaw, pitch } }` in `scenes.ts`; `transitionOptions` in
  `createViewer.ts` is a callback that uses `fromLink.data.arrivalView` as `rotateTo` when
  present, and falls back to the old marker-angle behavior otherwise — so links can be
  migrated one at a time. Calibrated so far (via `/calibrate`): entrance→exterior
  (also reused as the viewer's `defaultYaw`/`defaultPitch` since exterior is the start node),
  entrance→kitchen-dining, kitchen-dining→hallway, bedroom-1→hallway, hallway→bedroom-2,
  bedroom-2→hallway, hallway→primary-bedroom. Still uncalibrated (old marker-angle fallback):
  hallway→kitchen-dining, bedroom-1↔bedroom-2, kitchen-dining→entrance,
  kitchen-dining→primary-bedroom, primary-bedroom→kitchen-dining,
  primary-bedroom↔primary-bathroom, exterior→entrance.
- **Transition speed.** `transitionOptions.speed` is a single value shared by both the fade
  effect and the forced `rotation: true` camera pan on every link — there's no separate
  fade/rotate timing today. Was `"8rpm"` (≈48°/s, felt heavy especially on large-angle links),
  raised to `"20rpm"` (≈120°/s, closer to the plugin's typical default). If it still feels
  slow on a specific large-angle link, the next move is switching to the object form of
  `speed` to decouple fade timing from rotation timing, not raising the shared value further.
- **Fast-track convention:** small one-line data tweaks in `scenes.ts`/`createViewer.ts`
  (hotspot coordinates, arrivalView angles, transition speed) get committed and pushed
  straight to `master` — no PR — since auto-deploy handles the rest. Run `pnpm build` +
  `pnpm lint` in `apps/tour` first regardless; it's cheap and catches typos in yaw/pitch
  strings. This fast-track is specific to this class of low-risk tour data change, not a
  blanket "skip review" rule for the repo.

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

`forma-tour` and `forma-landing` are separate Vercel projects with **different deploy
triggers** — don't assume they behave the same way:

- **`forma-tour`** (project ID `prj_6dWjVGnyPRFCwOATtyn771FMYtjG`, team
  `team_8KM8xHqvwYeQ6rgrTkA7OLed` / `valenolivero94-gmailcoms-projects`) **is connected to
  GitHub's git integration** (Root Directory set to `apps/tour`). Pushing to `master`
  auto-builds and deploys to production (`forma-tour.vercel.app`) — no manual step needed.
  Verify with `npx vercel ls` from `apps/tour` (look for a recent `Ready`/`Production` row);
  the Vercel MCP's `list_deployments` tool 403s on this project/team, so use the CLI instead.
  If a push doesn't show up as a new deployment, suspect the GitHub connection broke rather
  than assuming a manual deploy is required. A manual deploy should basically never be
  needed; if one ever is, use the Vercel dashboard's redeploy button, not the CLI — the
  repo root's own `.vercel/project.json` points at an unrelated third project literally
  named `forma`, so running `vercel --prod` from the repo root (or with the wrong cwd)
  deploys the wrong thing.
- **`forma-landing`** — never confirmed to have the same GitHub auto-deploy wired up; treat
  it as manual until checked. To ship a change:
  ```
  cd apps/landing && npx vercel --prod   # forma-landing-theta.vercel.app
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
