// node validate.js [details.json]  — checks details.json against the SPEC schema
const fs = require('fs'), path = require('path');
const file = process.argv[2] || path.join(__dirname, 'details.json');
const IDS = ['picari', 'tg-em', 'tg-lead', 'hopin', 'vueai', 'weinvest', 'freshworks', 'cognizant', 'site'];
const GLYPHS = ['spark', 'lock', 'server', 'rank', 'grid', 'queue', 'db', 'user', 'screen', 'code', 'cloud', 'gear', 'doc', 'phone', 'chart'];
const LANES = ['request', 'return', 'branch', 'outside'];
const errs = [];
const E = (id, m) => errs.push(id + ': ' + m);
const str = (v) => typeof v === 'string' && v.trim().length > 0;
let D;
try { D = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { console.error('INVALID JSON: ' + e.message); process.exit(1); }
const keys = Object.keys(D);
if (JSON.stringify(keys) !== JSON.stringify(IDS)) errs.push('ids/order: expected ' + IDS.join(', ') + ' got ' + keys.join(', '));
for (const id of keys) {
  const r = D[id] || {};
  for (const k of ['kicker', 'headline', 'summary']) if (!str(r[k])) E(id, k + ' missing');
  if (typeof r.base !== 'string') E(id, 'base must be a string ("" if none)');
  const allowedTop = ['kicker', 'headline', 'summary', 'nodes', 'base', 'flows', 'panel'];
  for (const k of Object.keys(r)) if (!allowedTop.includes(k)) E(id, 'unknown key ' + k);
  const nodes = Array.isArray(r.nodes) ? r.nodes : [];
  if (nodes.length < 3 || nodes.length > 7) E(id, 'nodes count ' + nodes.length + ' not in 3..7');
  const nid = new Set();
  for (const n of nodes) {
    if (!str(n.id)) E(id, 'node without id'); else if (nid.has(n.id)) E(id, 'duplicate node id ' + n.id);
    nid.add(n.id);
    if (!str(n.label)) E(id, n.id + ' label missing');
    if (typeof n.tag !== 'string') E(id, n.id + ' tag missing');
    if (!GLYPHS.includes(n.glyph)) E(id, n.id + ' glyph "' + n.glyph + '" not allowed');
    if (!LANES.includes(n.lane)) E(id, n.id + ' lane "' + n.lane + '" not allowed');
    if (typeof n.at !== 'number' || !(n.at >= 0 && n.at <= 1)) E(id, n.id + ' at not in 0..1');
    for (const k of Object.keys(n)) if (!['id', 'label', 'tag', 'glyph', 'lane', 'at', 'from'].includes(k)) E(id, n.id + ' unknown key ' + k);
  }
  for (const n of nodes) {
    if (n.lane === 'branch') {
      if (!nid.has(n.from)) E(id, n.id + ' branch.from "' + n.from + '" does not exist');
      else if (n.from === n.id) E(id, n.id + ' branches from itself');
      else if (nodes.find((x) => x.id === n.from).lane === 'branch') E(id, n.id + ' branches from another branch');
    } else if ('from' in n) E(id, n.id + ' has "from" but is not a branch');
  }
  for (const lane of LANES) {
    const on = nodes.filter((n) => n.lane === lane).sort((a, b) => a.at - b.at);
    for (let i = 1; i < on.length; i++) if (on[i].at - on[i - 1].at < 0.12 - 1e-9) E(id, on[i - 1].id + ' and ' + on[i].id + ' on lane ' + lane + ' are within 0.12');
  }
  const flows = Array.isArray(r.flows) ? r.flows : [];
  if (flows.length < 1 || flows.length > 3) E(id, 'flows count ' + flows.length + ' not in 1..3');
  for (const f of flows) {
    if (!str(f.name)) E(id, 'flow without name');
    const steps = Array.isArray(f.steps) ? f.steps : [];
    if (steps.length < 3 || steps.length > 7) E(id, 'flow "' + f.name + '" steps ' + steps.length + ' not in 3..7');
    steps.forEach((s, i) => {
      const w = 'flow "' + f.name + '" step ' + (i + 1);
      if (!nid.has(s.node)) E(id, w + ' node "' + s.node + '" does not exist');
      if (!str(s.caption)) E(id, w + ' caption missing');
      if ('path' in s && !['request', 'return'].includes(s.path)) E(id, w + ' path "' + s.path + '" not allowed');
      if ('state' in s && s.state !== 'fail') E(id, w + ' state "' + s.state + '" not allowed');
      for (const k of Object.keys(s)) if (!['node', 'caption', 'path', 'state'].includes(k)) E(id, w + ' unknown key ' + k);
    });
  }
  const p = r.panel || {};
  const groups = Array.isArray(p.groups) ? p.groups : [];
  if (groups.length < 1 || groups.length > 4) E(id, 'panel groups ' + groups.length + ' not in 1..4');
  for (const g of groups) {
    if (!str(g.label)) E(id, 'group without label');
    const items = Array.isArray(g.items) ? g.items : [];
    if (items.length < 1 || items.length > 5) E(id, 'group "' + g.label + '" items ' + items.length + ' not in 1..5');
    for (const it of items) { if (!str(it.title)) E(id, 'group "' + g.label + '" item without title'); if ('text' in it && !str(it.text)) E(id, 'item "' + it.title + '" empty text'); }
  }
  if (!Array.isArray(p.chips) || !p.chips.length || !p.chips.every(str)) E(id, 'panel.chips missing');
}
const em = D['tg-em'];
if (em) {
  const out = (em.flows || []).find((f) => (f.steps || []).some((s) => s.state === 'fail'));
  if (!out) errs.push('tg-em: no flow with a "fail" step (HubSpot outage)');
  else { const ns = out.steps.map((s) => s.node); for (const need of ['sqs', 'hubspot', 'dlq']) if (!ns.includes(need)) errs.push('tg-em: outage flow does not visit ' + need); }
}
if (D.picari && D.picari.kicker !== 'Picari / 2026 / Founding Engineer · Engineering Manager') errs.push('picari: kicker text wrong');
const txt = JSON.stringify(D);
if (/@[a-z0-9-]+\.[a-z]{2,}|\+?\d[\d ()-]{8,}\d/i.test(txt)) errs.push('possible email or phone number in text');
if (errs.length) { console.error('FAIL (' + errs.length + ')\n - ' + errs.join('\n - ')); process.exit(1); }
console.log('OK ' + keys.map((k) => k + ' ' + D[k].nodes.length + 'n/' + D[k].flows.length + 'f').join(', '));
