// Sync armory roster → content/games/wow-forever/recruitment.json (classes[].wanted + rosterSync.counts)
// Runs in GitHub Actions. Source: the GraphQL endpoint the WoW Forever armory page itself uses
// (not the official Battle.net API, so it can change without notice: on any doubt we exit without writing).
// Counts characters in ranks 1–5 as the armory shows them (rankId 0–4, Master included); max MAX per class.
import { writeFile, readFile } from 'node:fs/promises';

const OUT = 'content/games/wow-forever/recruitment.json';
const GUILD = { nameSlug: 'nebulah', region: 'eu' };
const PAGE = 'https://worldofwarcraft.blizzard.com/it-it/forever/eu/armory/guild/' + GUILD.nameSlug;
const RANKS = [0, 1, 2, 3, 4];
const MAX = 10;
// The endpoint only runs persisted queries: this is the armory's own GetGuildRoster document.
// If Blizzard ships a new armory build the id can change → error here; take the new one from the
// armory JS bundle (the documentId right after `query GetGuildRoster(`).
const ROSTER_DOC = '5f32b85faa248d321a08645d470fb38b82be64b9abd8b5b5fd2816620546794b';

try {
  const r = await fetch('https://worldofwarcraft.blizzard.com/it-it/graphql', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json', 'accept-language': 'it-IT', referer: PAGE, 'user-agent': 'Mozilla/5.0 (nebula-community roster sync)' },
    body: JSON.stringify({
      operationName: 'GetGuildRoster',
      variables: { guild: GUILD, showMessageOfTheDay: false, showRoles: false },
      extensions: { persistedQuery: { version: 1, sha256Hash: ROSTER_DOC } }
    })
  });
  if (!r.ok) throw new Error('graphql → ' + r.status + ' ' + (await r.text()).slice(0, 300));
  const { data, errors } = await r.json();
  if (errors && errors.length) throw new Error('graphql: ' + errors.map((e) => e.message).join('; '));
  const roster = data && data.Guild && data.Guild.roster;
  if (!Array.isArray(roster) || !roster.length) throw new Error('roster vuoto o assente: non tocco il file');

  // found: ranks 1–5 (they fill the MAX slots) · all: the whole guild, every rank (for the chart)
  const found = {}, all = {};
  for (const m of roster) {
    const c = m.character && m.character.class && m.character.class.slug;
    if (!c) continue;
    all[c] = (all[c] || 0) + 1;
    if (RANKS.includes(m.rank && m.rank.rankId)) found[c] = (found[c] || 0) + 1;
  }

  const prev = (await readFile(OUT, 'utf8')).replace(/\r\n/g, '\n');
  const rec = JSON.parse(prev);
  const counts = Object.fromEntries(rec.classes.map((k) => [k.class, found[k.class] || 0]));
  const totals = Object.fromEntries(rec.classes.map((k) => [k.class, all[k.class] || 0]));
  for (const k of rec.classes) k.wanted = Math.max(0, MAX - counts[k.class]);
  console.log(`membri: ${roster.length} · rank 1–5 per classe:`, counts, '· tutti i rank:', totals);

  // syncedAt moves only when the numbers do: no daily commit when nothing changed
  const S = rec.rosterSync;
  const same = S && JSON.stringify(S.counts) === JSON.stringify(counts) && JSON.stringify(S.totals) === JSON.stringify(totals) && S.max === MAX;
  if (!same) rec.rosterSync = { source: 'armory', ranks: '1–5', max: MAX, syncedAt: new Date().toISOString(), members: roster.length, counts, totals };
  const next = JSON.stringify(rec, null, 2) + '\n';
  if (next === prev) { console.log('= nessun cambiamento'); process.exit(0); }
  await writeFile(OUT, next);
  console.log('✓ aggiornato', OUT, rec.classes.map((k) => `${k.class}=${k.wanted}`).join(' '));
} catch (e) {
  console.error('✖', e.message);
  process.exitCode = 1;
}
