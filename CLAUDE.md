# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Portfolio site for Naresh Sekar: a self-contained homepage, an optional driveable 3D world built on Bruno Simon's folio-2025 (Three.js WebGPU + Rapier physics), and a static résumé page (`profile.html`).

## Current layout (Dec 2026, overrides stale notes below)

- `/` homepage: `sources/index.html`, a single self-contained "Aurora" page (inline CSS + one inline script, raw WebGL2, no imports). Edit it directly, except regions between `gen:NAME` markers: those are rewritten from `resume.json` by `npm run generate-home` (part of `prebuild`), so change `resume.json` or `scripts/generate-home.js` instead.
- `/world.html`: optional 3D world, code in `sources/Game/`.
- `/talk.html`: voice conversation page, `sources/talk.html` (markup and styles; third Vite input). The conversation itself is `js/talk-engine.js` (`NareshTalk.create()`), a classic script synced to `static/js/`; at runtime it imports `js/naresh-ai.mjs` and calls `createAsk()` (`ai/src/headless.js`), the chat pipeline without its DOM.
- "Talk to me" on the homepage: the icon at the origin of the home fan, the rotating question under it and the TALK pill open a chat pane (`#pv`, markup and styles inline in `sources/index.html`). The pane loads the same `js/talk-engine.js` on first use (`create({ root, prefix: 'p-', pane: true })`), so behaviour changes go in that one file. `layoutHome()` places the icon and moves the fan's origin to it.
- `/profile.html`: résumé page (`profile.html`, `js/`, `css/`), prerendered from `resume.json`.
- See `REDESIGN-PLAN.md` for decisions and `IMPROVEMENT-PLAN.md` for the second round and open items.

## Commands

| Task                   | Command                                                         |
| ---------------------- | --------------------------------------------------------------- |
| Dev server             | `npm run dev` (runs at localhost with Vite, auto-opens browser) |
| Production build       | `npm run build` (outputs to `docs/`)                            |
| Preview build          | `npm run preview`                                               |
| Tests                  | `npm test` (vitest with 100% coverage thresholds)               |
| Lint                   | `npm run lint`                                                  |
| Format                 | `npm run format`                                                |
| Fetch GitHub repos     | `npm run fetch-repos` (requires `VITE_GITHUB_TOKEN` in `.env`)  |
| Compress static assets | `npm run compress`                                              |

## Architecture

Three front ends share this repo; `vite.config.js` sets `root: 'sources/'`, `publicDir: '../static/'` and builds into `docs/` (deployed to GitHub Pages).

### 1. Homepage

- `sources/index.html` (see "Current layout").

### 2. 3D world

- **Entry:** `sources/world.html` → `sources/index.js` → `sources/Game/Game.js`
- Built on folio-2025: singleton subsystems (Physics, Rendering, Inputs, World, Audio, etc.) in `sources/Game/`, portfolio areas in `sources/Game/World/Areas/`, content adapters in `sources/data/`, styles in `sources/style/`.
- Project and lab boards are drawn on canvas from `resume.json` (`sources/Game/TerminalCanvasRenderer.js`); there are no board images.
- `#debug` in the URL enables the Tweakpane panel (loaded only then).
- Textures are committed as `.ktx` / `.webp` only. `npm run compress` needs the PNG originals, which are in git history.

### 3. Résumé page

- **Files:** `profile.html`, `js/`, `css/` (standalone, no Vite bundling)
- Prerendered from `resume.json` (`scripts/prerender-profile.js`) and rendered client-side by `js/profile-render.js`.
- Synced to `static/` (for dev) and `docs/` (for deploy) via `npm run sync-profile`. `js/three-scene.js` is still copied but not loaded by the page.

## Key Data Files

- **`resume.json`** - Single source of truth for portfolio content (personal info, career history, skills, publications, certifications, SEO metadata). The 3D world and the résumé page read it (`static/data/resume.json` is the synced copy).

## Testing

- Framework: Vitest with jsdom environment
- Test files: `tests/**/*.test.js`
- Setup file: `tests/setup.js`
- Coverage: 100% threshold on the files listed in `vitest.config.js` (`js/profile-render.js` and three `sources/Game/utilities/` modules)
- 3D/WebGL code is excluded from coverage - requires GPU context

## Pre-commit Hook

The `.githooks/pre-commit` hook runs tests, builds, syncs profile files to `static/` and `docs/`, and stages the results. Commits will fail if tests fail.

## Build Pipeline

`npm run build` triggers `prebuild` which: fetches GitHub repos → syncs profile files → prerenders profile page → runs Vite build to `docs/`.

## Environment Variables

- `VITE_GITHUB_TOKEN` - GitHub PAT for fetching repo data (in `.env`, not committed)
- `VITE_LOG` - Enable console logging in dev
- `VITE_GAME_PUBLIC` - Expose game instance on `window.game`
