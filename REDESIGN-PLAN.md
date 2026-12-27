# Homepage redesign plan

Working notes for replacing the homepage with the 3D "career flight". Written December 2026 from a prototype round plus four audits (current site, SEO, 3D world, content gap). Update this file as items are done.

## Decision

- **Direction chosen (Dec 2026): "Aurora".** Editorial typography over one continuous stream of fine-line ribbons. Each role re-braids the stream into a structure that means something for that role; the home screen fans out all eight career strands from a 2015 origin. No 3D props, no particles, no bloom.
- **"What I built" per role:** a full-screen view where the strands straighten into a request/return loop with glyph nodes, a travelling pulse, step captions, named flows and a case-study panel. Data-driven from `details.json`.
- **Rejected along the way:** 3D set pieces on a road ("old blurry video game"), then a hairline/glass restyle of the same objects ("objects still look odd"), dust and particle fields, a long raw-text landing. Other directions explored and not chosen: Spatial interface (DOM panels in depth), Liquid glass, Soft isometric, Data sculpture (point clouds), and Signal field variants Ribbons in depth and Contour terrain. Saved in `prototypes/explorations/`.
- **Why a rebuild at all:** the profile page has no WebGL (the deployed `js/three-scene.js` is never loaded; the "depth" is CSS card tilt), and the drivable world is mostly Bruno Simon's folio-2025 art, so neither shows original front-end or back-end ability.

## Prototype

- `prototypes/aurora/index.html` is the current prototype (what the artifact shows): single file, raw WebGL2 fragment shader, no libraries.
- It is generated: `build.py` fills `page.tpl.html` (content came from the earlier flight prototype), then `/*DETAILS-DATA*/ null` is replaced with `details.json`. Edit the template and the JSON, not `index.html`. `SPEC.md` has the details schema; `validate.js` checks it.
- Test hook: `window.__aurora` (`jumpTo(n)`, `openDetail(id)`, `closeDetail()`, `state()`).
- `prototypes/career-flight/` is the superseded three.js version, kept for its vetted content.
- Role ids: `picari`, `tg-em`, `tg-lead`, `hopin`, `vueai`, `weinvest`, `freshworks`, `cognizant`, `site`.

## Released (27 Dec 2026)

- `/` is the Aurora page: `sources/index.html`, a single self-contained file (inline CSS, one classic inline script, raw WebGL2). **Edit that file directly from now on**; the generator in `prototypes/aurora/` is kept only as history. `?go=world` and `?go=profile` still redirect.
- `/world.html` is the optional 3D "play" mode, linked from the top bar, the home links and the final screen. Stale and non-Naresh content removed (OnlyFans point, Metal Gear screen, joke achievements, wrong certifications in noscript); own title, canonical and JSON-LD; "Back to main site" link; folio-2025 credit; failed-load overlay; boards derive pages from `resume.json`; loader follows real progress.
- `/profile.html` is the résumé page, with a Home link. Picari role in `resume.json` is now "Founding Engineer / Engineering Manager".
- Fixed: pre-commit hook no longer overwrites the prerendered profile; sitemap puts `/` first; robots no longer blocks favicons; lint ignores `prototypes/`.
- Release build was made by hand (`sync-profile`, `prerender-profile`, `vite build`) because the full `prebuild` needs API keys and `ai/` dependencies not available in the build session.
- Still open: content of the homepage is not generated from `resume.json` (monthly refresh does not touch it; counts 850+/42 are static); AI chat is not on the homepage; fonts come from Google Fonts; real-GPU, real-phone and touch checks; world WebGPU path and phone start untested in automation; asset pruning (~184 MB) not done; `scripts/generateCareerTextures.js` and `sources/LoadingScreen.js` are dead code; profile page overflows 27 px on a 390 px phone (AI section, pre-existing).

## Round 2 (released 27 Dec 2026; details in `IMPROVEMENT-PLAN.md`)

- Homepage data regions are generated from `resume.json` (`npm run generate-home`, in `prebuild` and the monthly refresh); a drift test guards role company/title/dates.
- Fonts are self-hosted (`static/fonts/home/`); the homepage loads nothing from third parties.
- Layout: phone career strip is a grid, portrait tablets stack strands over text, stop text hands over at the midpoint without overlap.
- "What I built" captions were reworded to résumé wording; the inferred Picari step is gone.
- New share image; résumé page titles use the slash title; one `Person` `@id` on all three pages; sitemap dates change only when a page changes; the monthly refresh runs tests and redeploys.
- Résumé page no longer scrolls sideways on phones.
- 3D world: `static/` cut from 216 MB to 36 MB, dead code removed (`src/`, `LoadingScreen.js`, career-texture script), Tweakpane only with `#debug`, short taps now start the world.
- Supersedes the "Still open" items above that these cover. Still open: real-device checks, diagram confirmation by Naresh, Search Console tokens, AI chat keys, résumé PDF (a print of the résumé page was unusable), email on the homepage, GLB mesh pruning, sound preload.

## Content rules

- Only facts from `resume.json` (or confirmed by Naresh). No invented numbers, users, latencies, star counts or team sizes. Simulations are labelled as simulations.
- Picari title on the site: **Founding Engineer / Engineering Manager** (Naresh, Dec 2026; Engineering Manager is the target role). `resume.json` and LinkedIn currently say "Founding Engineer": make them consistent before launch.
- Journey order is newest first: Picari → TestGorilla EM → TestGorilla Lead → Hopin → Vue.ai → WeInvest → Freshworks → Cognizant.
- A stop's text stays on screen until the next stop's text replaces it; no text-free stretches.
- Calm scene: no ground specks, drifting dust or light pillars; about 140 static stars in the sky only; few, ordered particles (9 agents at Picari); tight glow.
- No long raw-text section after the flight. Skills are tech chips on each stop; leadership principles sit behind "How I lead" on the TestGorilla EM stop; About is three chips on the home screen; education is the origin of the road; writing, open source, certifications and contact are four 3D objects on one final screen, each opening a side sheet. Sheet text stays in the page source for search.
- Do not claim Three.js/WebGL as past-job experience. Do not use "scaling teams from 5 to 30+" (`resume.json:176`) until confirmed.
- System-view wiring is an illustrative reading of the resume. **Naresh to check each role's diagram against the real design.**
- Open question: show email on the homepage (the live profile has `mailto:`; the prototype omits email and phone).

## Not yet verified

- Frame rate and feel on a real GPU, real phones, touch drag and pinch. All testing so far used software rendering and stills.
- Phone address-bar resize behaviour.
- Windows around 1024 px and upright tablets: automated overlap check only.

## Integration steps

1. **Homepage entry.** Put the page in `sources/index.html` (Vite root), never directly in `docs/` (`vite.config.js:22` empties `docs/` each build). Split the single file into modules; add any new page to Vite `input`.
2. **Generate content from `resume.json` at build** (stops, "Career in detail", skills, certs, repos, articles, counts 850 / 42) so the monthly refresh keeps working. Keep the text as static HTML in the built page.
3. **Self-host fonts**; start the shader after the text paints (the Aurora page needs no three.js).
4. **Timers.** Count from `2015-06-30T00:00:00Z` and `2023-08-01T00:00:00Z` ("leading human + AI teams"), format `Ny Nm Nd` + `HH:MM:SS` (as `js/app.js:695-778`).
5. **AI chat.** Build with `VITE_PROXY_URL` set (committed bundle has empty proxy URLs at `js/naresh-ai.mjs:1929,1940`, so only the 30 cached answers work). Deploy `proxy/worker.js` (Groq, then Gemini); move the 10/day limit server-side (worker limit is in-memory, client limit is localStorage). Regenerate `ai-cache.json`; remap source chips to new section ids. Until then, label it honestly; remove "naresh.ai · live".
6. **Parity items to carry over** (from the gap analysis): contact block, EM people-management evidence, six leadership principles, three About cards, 12 repos with source/demo links and screenshots, 12 articles, book with Amazon link, 11 certifications, education, company links, X / npm / PyPI / RubyGems links, link to the 3D world, day/night theme (prototype is dark only), ⌘K palette, sound (optional), skip link.
7. **New, not on the live site either:** resume PDF download (could come from `resume-builder`), analytics, copy-email, share.
8. **Decide the old pages.** Make `/` primary; retitle `profile.html` as a résumé page or redirect it; keep `?go=world` / `?go=profile` working or redirect.

## SEO fixes (repo and pipeline)

1. `.githooks/pre-commit:15-17` copies raw `profile.html` over the prerendered one in `static/` and `docs/`, so the deployed profile has empty career/skills/repo containers. Remove the copy or prerender after it. `npm ci` installs the hook, so the monthly bot is affected too.
2. `sources/world.html:20,45`: canonical and `og:url` point to `/`; give it a self canonical, its own title and description.
3. `static/robots.txt`: remove `Disallow: /favicons/`.
4. `static/sitemap.xml` + `scripts/update-sitemap.js`: `/` first with top priority; `lastmod` only on real change.
5. One `Person` `@id` (`/#naresh-sekar`) on every page, all `sameAs` links, `worksFor` Picari; keep ProfilePage, Book and credential markup.
6. New share image for the new homepage (`static/social/share-image.jpg`, 1200×630); full favicon set and manifest.
7. `update-content.yml`: bot pushes do not trigger `deploy.yml`; make the refresh deploy.
8. Add Search Console / Bing verification (token from Naresh) and submit the sitemap.
9. Fix stale strings: `sources/boot.js:201` ("engineering manager · ai adoption"), `scripts/generate-ai-cache.js:94`, `static/js/resume-loader.js:668,764`, theme-color mismatch (`profile.html:24` vs `resume.json:24`), nav anchors in `resume.json` that do not match page ids, footer "built with vanilla html, css".

## 3D world

Recommendation: keep as a credited "play" mode linked from the homepage, after a slim-down (about 2–4 days). If that time is not available, retire it and redirect `/world.html` rather than leave it as is. A deep rework with original art (4–8+ weeks) is not worth it next to the new homepage.

Slim-down list:
- Remove the OnlyFans statue/interaction (`sources/Game/World/Areas/SocialArea.js:322-330`), the Metal Gear Solid screen (`TimeMachine.js:43`), Bruno-era achievement jokes (`sources/data/achievements.js`), and Bruno's unreferenced client/lab images (`static/projects/images`, `static/lab/images`).
- Restore Bruno Simon's MIT notice in `LICENSE`; label the world "built on Bruno Simon's folio-2025".
- Project boards: page counts are hardcoded (`sources/data/projects.js:5-13`), hiding five resume sections; pages truncate to 3 points × 2 lines (`TerminalCanvasRenderer.js:19-20`). Derive from `resume.json`.
- Career lane has no interactive detail; contact copy still says "engineering management".
- Load: prune 179 orphaned meshes from the areas GLB (about half of 2.86 MB); set sound effects to `preload: false` (`Audio.js:74`); make Tweakpane and node polyfills conditional; delete ~184 MB unused in `docs/` (136 MB WAVs, PNG twins, `draco_decoder.js`, `drivethrough.png`).
- Drop the forced 5 s loader (`Intro.js:372-374`); add a no-WebGL / failed-asset screen linking to the homepage; add `?spawn=career`.
- No smoke tests exist for the world; add one for load-to-first-frame.

## Housekeeping

- `CLAUDE.md` is stale: `src/` is dead code (no imports), the live world is `sources/Game/`, `three-scene.js` and `sources/LoadingScreen.js` are unused.
- Assets are duplicated across `static/`, `docs/`, `public/`; `.git` is ~210 MB.
- Coverage threshold applies to four files only; do not advertise "100% coverage".
- Career textures omit Picari (`scripts/generateCareerTextures.js:18-19`).
