// Validates data/checklists/sets/*.json: schema shape, unique numbers/ids,
// counts against each set's official total, resolvable source/variant ids,
// and that image fields stay null until the media-rights policy allows images.
import fs from 'node:fs';
import path from 'node:path';

const dir = path.join(process.cwd(), 'data/checklists/sets');
// Official totals, kept here independently of the data files on purpose.
// Sources: WotC archived checklists (base 102, jungle 64, fossil 62, team rocket 82 + secret #83);
// Topps set sizes from nslists / Bulbapedia / Trader Cracks / TCDB (90, 72, 72).
const OFFICIAL = {
  'base-set': { total: 102, secret: 0 },
  jungle: { total: 64, secret: 0 },
  fossil: { total: 62, secret: 0 },
  'team-rocket': { total: 82, secret: 1 },
  'topps-tv-series-1': { total: 90, secret: 0 },
  'topps-tv-series-2': { total: 72, secret: 0 },
  'topps-tv-series-3': { total: 72, secret: 0 },
  'world-challenge-summer-2000': { total: null, secret: 0 },
};
const errors = [];
const fail = (set, msg) => errors.push(`${set}: ${msg}`);
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
const report = [];

for (const file of files) {
  const id = file.replace(/\.json$/, '');
  let d;
  try { d = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')); } catch (e) { fail(id, `invalid JSON (${e.message})`); continue; }
  if (d.schemaVersion !== 1) fail(id, 'schemaVersion must be 1');
  if (d.status !== 'final') fail(id, `status must be "final", got ${d.status}`);
  const s = d.set || {};
  if (s.id !== id) fail(id, `set.id "${s.id}" must match file name`);
  for (const k of ['name', 'language', 'publisher', 'releaseDate']) if (!s[k]) fail(id, `set.${k} missing`);
  if (!(id in OFFICIAL)) fail(id, 'no official total registered in validator');
  const off = OFFICIAL[id];
  const srcIds = new Set((d.sources || []).map((x) => x.id));
  if (srcIds.size !== (d.sources || []).length) fail(id, 'duplicate source ids');
  for (const src of d.sources || []) {
    if (!/^https:\/\//.test(src.url || '')) fail(id, `source ${src.id} needs an https url`);
    if (!src.accessed) fail(id, `source ${src.id} needs an accessed date`);
  }
  const varIds = new Set((s.printVariants || []).map((v) => v.id));
  const varNames = new Set();
  for (const v of s.printVariants || []) {
    if (!v.name || v.name.length > 24) fail(id, `variant ${v.id} name must be 1-24 chars (checkbox label)`);
    if (varNames.has(v.name)) fail(id, `duplicate variant name ${v.name}`);
    varNames.add(v.name);
  }
  for (const v of s.printVariants || []) for (const sx of v.sources || []) if (!srcIds.has(sx)) fail(id, `variant ${v.id} cites unknown source ${sx}`);
  const ids = new Set();
  const mainNums = new Set();
  let main = 0;
  for (const c of d.cards || []) {
    if (ids.has(c.id)) fail(id, `duplicate card id ${c.id}`);
    ids.add(c.id);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(c.id)) fail(id, `card id not slug-safe: ${c.id}`);
    for (const k of ['number', 'name', 'section']) if (!c[k]) fail(id, `card ${c.id} missing ${k}`);
    if (c.printedNumber && c.printedNumber.length > 16) fail(id, `card ${c.id}: printedNumber longer than 16 chars`);
    if (c.image !== null) fail(id, `card ${c.id}: image must be null (media-rights policy)`);
    if (!Array.isArray(c.sources) || c.sources.length < 2) fail(id, `card ${c.id} needs at least two sources`);
    for (const sx of c.sources || []) if (!srcIds.has(sx)) fail(id, `card ${c.id} cites unknown source ${sx}`);
    for (const v of c.variants || []) if (!varIds.has(v)) fail(id, `card ${c.id} uses undefined variant ${v}`);
    if (c.section === 'main') {
      main++;
      if (mainNums.has(c.number)) fail(id, `duplicate main number ${c.number}`);
      mainNums.add(c.number);
    }
    const key = `${c.section}:${c.number}`;
    if (ids.has(key)) fail(id, `duplicate ${key}`);
    ids.add(key);
  }
  if (off && off.total !== null) {
    const expected = off.total + off.secret;
    if (main !== expected) fail(id, `main cards ${main} != official ${off.total} + secret ${off.secret}`);
    if (s.totalCards !== off.total) fail(id, `set.totalCards ${s.totalCards} != official ${off.total}`);
    // Numeric sets must be contiguous 1..N for the numbered cards.
    if (['base-set', 'jungle', 'fossil', 'team-rocket'].includes(id)) {
      for (let n = 1; n <= expected; n++) if (!mainNums.has(String(n))) fail(id, `missing card number ${n}`);
      const secret = (d.cards || []).filter((c) => c.secret).length;
      if (secret !== off.secret) fail(id, `secret cards ${secret} != ${off.secret}`);
    }
  }
  report.push(`${id.padEnd(30)} main ${String(main).padStart(3)}  total cards ${String((d.cards || []).length).padStart(3)}  official ${off?.total ?? 'n/a'}${off?.secret ? ` + ${off.secret} secret` : ''}`);
}
console.log(report.join('\n'));
if (errors.length) { console.error(`\n${errors.length} problem(s):\n- ${errors.join('\n- ')}`); process.exit(1); }
console.log(`\nOK: ${files.length} checklist files valid.`);
