# BUS MANAGER INDONESIA

Fase 1 prototype of **BUS MANAGER INDONESIA — developed by DIMZS STUDIO**.

## Run locally

```sh
npm install
npm run dev
```

Create a static production build with `npm run build`; Vite writes it to `dist/`. The included `vercel.json` enables SPA routing.

The `phase-1-pages-preview` branch deploys to GitHub Pages through `.github/workflows/pages.yml`.

## Fase 1

- 3D night-pool lobby and isometric Level 1 terminal, using rounded procedural geometry.
- Landscape-first interface, portrait rotation prompt, live PO name, initial-capital selection, settings, credits, and loading screen.
- Four bus classes with cash/financing purchase and resale; Indonesian driver recruitment, contract options, and bus assignment.
- Starter terminal, persisted local game state, dynamic livery/PO labels, basic order chat, PO profile, and notification banner.

Game progress and settings persist in browser local storage. No keyboard events are used for gameplay; game interaction uses touch and mouse controls and on-screen buttons.

## CC0 asset downloads

The procedural rounded models are the built-in fallback. To download direct GLB files with verified CC0-compatible licensing, set `CC0_ASSET_URLS` to comma-separated HTTPS `.glb` URLs and run:

```sh
npm run assets:download
```

Only use direct model URLs whose license permits redistribution. Without URLs, the script exits successfully and the game continues to use its procedural fallback models.
