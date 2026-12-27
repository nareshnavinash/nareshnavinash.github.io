# Homepage redesign plan

Working notes for replacing the homepage with the 3D "career flight". Written December 2026 from a prototype round plus four audits (current site, SEO, 3D world, content gap). Update this file as items are done.

## Decision

- **Direction chosen:** the scroll-driven *Career flight*, with a per-role 3D *system view* opened from each company stop ("See the system I built").
- **Not chosen:** the "Built city" diorama and the standalone "Living system map" (its system views were folded into the flight).
- **Why a rebuild at all:** the profile page has no WebGL (the deployed `js/three-scene.js` is never loaded; the "depth" is CSS card tilt), and the drivable world is mostly Bruno Simon's folio-2025 art, so neither shows original front-end or back-end ability.

## Prototype

- Source is saved in `prototypes/career-flight/`:
  - `index.html` — merged page (what the artifact shows).
  - `flight.src.html` — the flight alone, with `<!-- SYSMAP-STYLE -->`, `<!-- SYSMAP-ROOT -->`, `<!-- SYSMAP-SCRIPT -->` markers.
  - `system-map.src.html` — the system views, as three `EMBED BLOCK n of 3` blocks plus a test harness.
  - `merge.py` — pastes the three blocks into the markers.
- Single file, plain modules, three.js 0.183.1 from jsDelivr via import map, `WebGLRenderer`, everything procedural (no models, textures or fetches).
- Overlay contract: `window.SystemMap.open(roleId, { accent })`, `close()`, `isOpen()`; events `sysmap:close` and `sysmap:role` (`detail.roleId`). Role ids: `picari`, `tg-em`, `tg-lead`, `hopin`, `vueai`, `weinvest`, `freshworks`, `cognizant`, `site`.
- Test hook: `window.__flight` (`renderAt`, `probe`) for deterministic frames and the overlap check.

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
3. **Self-host three.js and fonts**; lazy-load the 3D after the text paints.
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
