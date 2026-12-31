// Checks every file in content/ before the build. Exit 1 = the deploy stops and the live site stays as it was.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'content';
const CLASSES = ['warrior', 'paladin', 'hunter', 'rogue', 'priest', 'shaman', 'mage', 'warlock', 'druid'];
const errors = [];
const warnings = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);

for (const f of walk(ROOT)) {
  const src = fs.readFileSync(f, 'utf8');
  if (f.endsWith('.json')) {
    let j;
    try { j = JSON.parse(src); } catch (e) { errors.push(`${f}: JSON non valido — ${e.message}`); continue; }
    if (f.endsWith('loot.json')) (j.seasons || []).forEach((s, i) => {
      const names = new Set((s.roster || []).map((p) => p.name));
      (s.roster || []).forEach((p) => { if (!CLASSES.includes(p.class)) errors.push(`${f}: season ${i + 1}, classe sconosciuta "${p.class}" (${p.name})`); });
      (s.raids || []).forEach((r) => (r.awards || []).forEach((a) => {
        if (!names.has(a.player)) errors.push(`${f}: "${a.player}" non è nel roster della season ${s.season}`);
        if (![0, 1, 2].includes(a.cost)) errors.push(`${f}: costo ${a.cost} non valido per ${a.player} (0, 1 o 2)`);
      }));
    });
    if (f.endsWith('roster.json')) (j.players || []).forEach((p) => {
      if (!CLASSES.includes(p.class)) errors.push(`${f}: classe sconosciuta "${p.class}" (${p.name})`);
      if (!['tank', 'healer', 'dps'].includes(p.role)) errors.push(`${f}: ruolo "${p.role}" non valido (${p.name})`);
    });
    if (f.endsWith('recruitment.json')) (j.positions || []).forEach((p) => {
      const c = (j.classes || []).find((k) => k.class === p.class);
      if (!c) errors.push(`${f}: positions, classe sconosciuta "${p.class}"`);
      else if (p.spec != null && !c.specs.some((s) => s.name === p.spec)) errors.push(`${f}: positions, "${p.spec}" non è una spec di ${p.class}`);
      if (!Number.isInteger(p.count) || p.count < 1) errors.push(`${f}: positions, count deve essere un numero da 1 in su (${p.class})`);
    });
  }
  if (f.endsWith('.md') && f.includes(path.sep + 'lore' + path.sep) && /\d\d-/.test(path.basename(f))) {
    if (!src.replace(/\r\n/g, '\n').startsWith('---\n')) errors.push(`${f}: manca il frontmatter (--- … ---) in cima`);
    for (const k of ['id', 'title', 'kind']) if (!new RegExp('^' + k + ':', 'm').test(src)) errors.push(`${f}: manca il campo "${k}" nel frontmatter`);
  }
  if (f.endsWith(path.join('lore', 'libro.json'))) {
    const b = JSON.parse(src);
    if (!b.title) errors.push(`${f}: manca "title"`);
  }
  // Images not generated yet do not stop the deploy: the page shows its fallback. Listed so nothing is forgotten.
  for (const m of src.matchAll(/["\s(]((?:media)\/[^"\s)]+\.(?:webp|avif|png|jpe?g|svg))/g)) {
    if (!fs.existsSync(path.join('public', m[1]))) warnings.push(`${f}: ${m[1]} non c’è ancora in public/`);
  }
}

if (warnings.length) console.warn('⚠ Immagini mancanti (il sito mostra un riempimento):\n  ' + [...new Set(warnings)].join('\n  '));
if (errors.length) { console.error('✖ Contenuti non validi:\n  ' + errors.join('\n  ')); process.exit(1); }
console.log('✓ Contenuti validi');
