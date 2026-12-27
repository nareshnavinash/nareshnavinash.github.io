# Aurora homepage: build spec (two builders in parallel)

Naresh chose the **Aurora** look (`/tmp/claude-0/s/920090422858/scratchpad/proto/field2/aurora/module.html`, shots in `field2/aurora/shots/`) for his whole portfolio homepage. We now build the full page in it. Folder: `/tmp/claude-0/s/920090422858/scratchpad/proto/aurora-site/`.

History you must respect (his words, earlier rounds): no dust/particles swirling; nothing that looks like "an old blurry video game" (no bloom haze, no chunky boxes/props); text must stay on screen until the next stop's text replaces it (minimal text-less gap); newest role first; Picari title is exactly "Founding Engineer / Engineering Manager" (Engineering Manager is his target role); no long raw-text section at the bottom; a home screen with a high-level career timeline and live timers; the "what I built" view per company must be clear and good (he called the old one "really bad").

Truth rules: only facts present in the source files named below. No invented numbers, metrics, names, star counts. Illustrations labelled "illustration, not live data". No email, no phone.

## Split
- **Builder A (page)** writes `page.html`: the complete single-file page, containing the marker line `/*DETAILS-DATA*/` exactly once inside its main module script where `const DETAILS = /*DETAILS-DATA*/ null;` is declared. If DETAILS is null the page uses a built-in sample for `picari` only (so A can develop alone).
- **Builder B (details)** writes `details.json`: the per-role "what I built" data in the schema below, for all nine ids. I merge by replacing the marker with the JSON.

## Details schema (fixed; both builders code to this)
```jsonc
{
  "<roleId>": {                      // picari, tg-em, tg-lead, hopin, vueai, weinvest, freshworks, cognizant, site
    "kicker": "Picari / 2026 / Founding Engineer · Engineering Manager",
    "headline": "Three core services, from scratch",
    "summary": "one sentence",
    "nodes": [                       // 3–7 nodes, drawn as glyph nodes on the aurora strands
      { "id": "assistant", "label": "Customer's AI assistant", "tag": "Customer side",
        "glyph": "spark|lock|server|rank|grid|queue|db|user|screen|code|cloud|gear|doc|phone|chart",
        "lane": "request",           // request = top lane (left→right), return = bottom lane (right→left), branch = hangs off another node, outside = before the platform boundary
        "at": 0.0,                   // 0..1 position along its lane (left→right on screen)
        "from": "backend"            // only for lane "branch": id of the node it branches from
      }
    ],
    "base": "AWS · Terraform · single Node.js backend",   // optional base band label, "" if none
    "flows": [                       // 1–3 named flows; first is default
      { "name": "A recommendation",
        "steps": [ { "node": "assistant", "caption": "A customer asks their own AI assistant." } ],  // 3–7 steps; node may repeat; optional "path": "request"|"return" to say which lane the pulse travels to reach this node; optional "state": "fail" to tint the step as a failure (used for the HubSpot outage flow)
      }
    ],
    "panel": {
      "groups": [ { "label": "Services", "items": [ { "title": "Recommendation engine", "text": "optional one line" } ] } ],  // 1–4 groups, each 1–5 items
      "chips": ["Node.js", "AWS"]
    }
  }
}
```
Rendering contract for A: strands straighten into a loop/lanes as in Aurora's detail; nodes placed by lane + `at`; pulse travels node to node per step; captions with step counter, prev / play-pause / next, flow tabs when more than one flow; right-hand case-study panel from `panel`; `kicker`/`headline`/`summary` in the panel header. A handles any node count 3–7 and any flow count 1–3 gracefully on desktop and phone.

## Sources of facts
- Role text for stops (dates, titles, headline stat, fact lines, chips, "more about this role", company URLs), home content, and the sheets (How I lead, Writing, Open source, Certifications + education, Say hello), meta/JSON-LD: the static HTML in `/tmp/claude-0/s/920090422858/scratchpad/proto/career-flight/index.html` (already vetted against his public resume). Reuse its HTML content verbatim where possible.
- Per-role system components, flows and captions: the `ROLES` data in `/tmp/claude-0/s/920090422858/scratchpad/proto/system-map/index.html` (already vetted). B condenses each role to the schema: keep the clearest 1–3 flows per role (must include for `tg-em` the HubSpot outage: product emits event → Amazon SQS → HubSpot sync worker → HubSpot; when HubSpot is down events wait in the dead-letter queue and are replayed), and for `site` how the live site is built.
