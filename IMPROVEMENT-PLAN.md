# Improvement plan (round 2, after the Aurora release)

Working document. The orchestrator updates the Status column; anyone resuming after a context reset starts here.
Background and earlier decisions: `REDESIGN-PLAN.md`. Layout: `CLAUDE.md` "Current layout".

## Ground rules

- Branch `claude/cool-ritchie-7df7ns`; release = fast-forward `main` (owner authorised autonomous release for this round). No PR.
- Facts only from `resume.json`. No invented numbers, titles or claims. No email or phone added to the homepage. Private `resume-builder` data is never published.
- Picari title: "Founding Engineer / Engineering Manager".
- Workers do not commit, do not write to `docs/`, do not run `npm run build`/`npm ci`. Scratch builds go to `a scratch directory outside the repo`. The orchestrator integrates, builds `docs/` (`npm run sync-profile && npm run prerender-profile && npx vite build --mode production`), tests and releases.
- Browser tests: Playwright Chromium with `--use-gl=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`. Homepage hook: `window.__aurora` (`jumpTo(0..9)`, `openDetail(id)`, `closeDetail()`, `state()`).
- Sizes to test: 1920×1080, 1440×900, 1280×720, 1024×768, 820×1180, 768×1024, 430×932, 390×844, 360×640, 844×390; plus reduced motion, no WebGL, JS off. Touch contexts for widths under 900.

## Work packages

| WP | Scope | Owner files | Status |
|----|-------|-------------|--------|
| A | Homepage data from `resume.json` | `sources/index.html`, `scripts/generate-home.js`, `package.json`, `tests/home*.test.js` | done |
| B | Search and link previews | `resume.json` (seo block only), `profile.html` head, `static/social/*`, `static/sitemap.xml`, `scripts/update-sitemap.js`, `.github/workflows/update-content.yml`, `css/*` (overflow fix) | done (PDF not shipped: print was 18 mostly blank pages; run `npm run update-sitemap` before final build) |
| C | Homepage weight and completeness | `sources/index.html`, `static/fonts/home/*` | done |
| D | Homepage layout polish | `sources/index.html` | done |
| E | 3D world slim-down and dead code | `static/**` (except `static/fonts/home`, `static/social`, `static/data`, profile files), `sources/Game/**`, `src/`, dead scripts, `vitest.config.js`/`eslint.config.js` if they reference removed paths | done (static 216M → 36M; phone tap-start fixed in Pointer.js; GLB pruning and sound preload skipped) |
| F | Integration, full test matrix, release | orchestrator | built; matrix clean at 10 sizes + variants; critic: no blockers, 2 fixes applied; releasing |

### A. Homepage data from `resume.json`

Problem: homepage text is hand-written; the monthly refresh never touches it, counts drift, a résumé edit must be made twice.

- `scripts/generate-home.js` rewrites marked regions of `sources/index.html` in place (`<!-- gen:NAME -->…<!-- /gen:NAME -->`), idempotent, no other bytes changed. Regions: post and repo counts, writing sheet (book + articles), open-source sheet (repos + registries), certifications sheet, per-role company / title / dates / link, JSON-LD.
- Curated copy (role headline, three bullets, strand labels, detail diagrams) stays hand-written. A vitest test fails if a role's company, title or dates on the page differ from `resume.json`, or if generator output is not idempotent.
- Wire into `prebuild` (before `vite build`) and into `update-content.yml` so the monthly refresh regenerates and commits `sources/index.html`.
- Keep coverage thresholds passing (generator logic in a testable module, or excluded with a stated reason).

### B. Search and link previews

- New share image 1200×630 from the live homepage look (`static/social/share-image.jpg` and `.png`), under 300 KB for the JPG; alt text matches.
- `resume.json` seo block and `profile.html` head: title, description, schema job title use "Founding Engineer / Engineering Manager"; profile keeps its own canonical. One `Person` `@id` (`https://nareshnavinash.github.io/#naresh-sekar`) across `/`, `/profile.html`, `/world.html`.
- `update-content.yml`: after the bot commit, trigger `deploy.yml` (`workflow_dispatch` via `gh workflow run`, with `actions: write`), since bot pushes do not trigger it.
- `scripts/update-sitemap.js`: change `lastmod` only for pages whose built content changed (or stop rewriting dates on every build).
- Résumé page: fix the 27 px sideways scroll at 390 px (`.ai-section__*`).
- Not doable here: Search Console / Bing verification (needs the owner's token).

### C. Homepage weight and completeness

- Self-host Outfit 200/300/400, Inter 300–600, JetBrains Mono 400/500 as woff2 (latin subset) from the `@fontsource` npm packages into `static/fonts/home/`; `@font-face` with `font-display: swap`; preload the two faces used above the fold; remove the Google Fonts links. Licence files kept.
- No layout shift regressions with fallback fonts.
- Needs the owner, not done here: résumé PDF download (source is the private repo; may contain phone/email), email on the homepage, AI chat (needs proxy + API keys).

### D. Homepage layout polish

- Phone home screen: career-at-a-glance strip is cramped; make it legible (e.g. two-row or scrollable strip with years).
- Tablet portrait (820×1180, 768×1024): too much empty space; rebalance type and strand area.
- Mid-transition: outgoing and incoming stop text overlap; shorten the overlap or offset so two texts are never both above ~0.5 opacity, while keeping "never blank".
- Phone final screen: strand labels sit too close to the strands.
- Keep every guarantee in "Ground rules".

### E. 3D world slim-down and dead code

- Delete files under `static/` that nothing references (expected ~184 MB: WAV twins of compressed sounds, PNG twins of KTX/WebP, `draco_decoder.js`, `drivethrough.png`, Bruno client/lab images, unused career PNGs, MGS image). Prove each deletion with a reference search across `sources/`, `js/`, `css/`, `profile.html`, `static/**/*.json|html|js|css`, and by loading the world with request logging (no 404s).
- Sound effects `preload: false` where safe; Tweakpane and node polyfills only when needed, if low-risk.
- GLB mesh pruning only if it can be done and verified in under an hour; otherwise leave and note.
- Remove dead code: `src/`, `sources/LoadingScreen.js`, `scripts/generateCareerTextures.js`, and their references in configs/docs. Update `CLAUDE.md` to match.
- World must still load, drive, open menus and boards with no errors or 404s on desktop; phone start investigated (emulated taps did not start it before or after the last release).

### F. Integration and release (orchestrator)

1. Integrate A–E; `npm test`, `npm run lint`.
2. Build `docs/`; serve locally; run the full matrix on `/`, plus `/profile.html` (desktop + phone), `/world.html` (desktop load + drive, 404 log), redirects, sitemap, robots, share image.
3. Independent review of the diff by a critic; fix; repeat until clean.
4. Commit, push branch, fast-forward `main`, wait for Deploy + Test, re-check the live site.
5. Update `REDESIGN-PLAN.md` "Released" and this file.

## Critic amendments (binding; override the text above where they differ)

1. Orchestrator commits with `git -c core.hooksPath=/dev/null commit` after its own manual build + tests (the hook runs the full networked prebuild and ignores its exit code).
2. Monthly workflow and pre-commit hook must also diff/stage `sources/index.html`; workflow runs `npm test` before committing. (WP A owns the generator wiring in `package.json`; WP B owns the workflow and hook edits.)
3. Redeploy step: `permissions: actions: write`, `env: GH_TOKEN: ${{ github.token }}`, `gh workflow run deploy.yml --ref main`, only when `changed == 'true'`.
4. Ownership: WP E owns `sources/world.html`, `sources/data/**`, `sources/index.js`, `sources/Game/**`. WP A owns everything in `sources/index.html` including JSON-LD (`@id` `https://nareshnavinash.github.io/#naresh-sekar`). WP B owns `profile.html` and the profile's JSON-LD; E applies the same `@id` reference in `world.html`.
5. WP E must not touch `static/sitemap.xml`, `static/robots.txt`, `static/social`, `static/fonts/home`, `static/data`, or sync-generated `static/{css,js,assets,profile.html}`.
6. Generator markers: HTML comments in markup, `/* gen:NAME */…/* /gen:NAME */` inside scripts; role titles duplicated in JS are generated or covered by the drift test. WP A reads only non-seo parts of `resume.json`, so it does not depend on B.
7. Résumé PDF: WP B tries a PDF printed from the public résumé page (public `resume.json` data only). Ship it at `/naresh-sekar-resume.pdf` and link it only if it reads as a proper résumé; otherwise report and leave it as an owner decision.
8. Fonts: no `npm install`. `npm pack @fontsource/<name>` into scratch, copy only the needed woff2 files and licences. `package-lock.json` must not change.
9. Item 7: WP A audits every detail-view step, node and panel line against `resume.json`; anything unsupported is removed or reworded to what the résumé says (including the inferred Picari step). Only architecture confirmation stays with the owner.
10. Sitemap: `lastmod` changes only when a hash of that page's source inputs changes (hashes stored in a small committed json); test that a second run changes nothing.
11. Acceptance: zero third-party font requests on `/`; automated check at every listed size that no two stop texts are both above 0.5 opacity and at least one is above 0.5 at every scroll position sampled; profile `scrollWidth <= innerWidth` at 390; share image is exactly 1200×630 and under 300 KB. WebKit/Firefox are not installed here (and must not be installed), so item 1 stays with the owner.
12. WP B also fixes the stale strings in `REDESIGN-PLAN.md` "SEO fixes" item 9 that still exist (theme-color mismatch, footer text, `scripts/generate-ai-cache.js` strings, nav anchors).

## Needs the owner (cannot be closed here)

- Real GPU, real phone and touch check; whether the 3D world starts on a phone.
- Confirm each "what I built" diagram against the real architecture; the Picari step "customer gets the answer in their own AI assistant" is inferred.
- Search Console / Bing tokens; AI chat proxy keys; résumé PDF (public or not); email on the homepage; LinkedIn title alignment.

## Log

- 2026-12-27: plan written; critic review folded in; workers A+C+D, B, E started.
- 2026-12-27: all workers done; integrated; matrix clean; second critic "clean to release"; generator now throws on missing fields.
