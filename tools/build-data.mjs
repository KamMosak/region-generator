// Rebuilds js/data/pokemon.js, js/data/moves.js (and any missing sprites) from PokeAPI's open data.
// Usage: node tools/build-data.mjs
import { writeFile, access, mkdir } from 'node:fs/promises';
import { HABITATS, RARE } from './habitats.mjs';

const CSV = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/';
const SPRITE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
const root = new URL('../', import.meta.url);
const LAST = 1025;

function parseCsv(text) {
  const rows = []; let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const head = rows.shift();
  return rows.filter(r => r.length === head.length).map(r => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}
async function table(name) {
  const res = await fetch(CSV + name + '.csv');
  if (!res.ok) throw new Error(`${name}.csv: HTTP ${res.status}`);
  return parseCsv(await res.text());
}

const [species, names, ptypes, types, stats, evos, sizes, itemNames, pforms, moves, moveNames, machines, items, learned] = await Promise.all(
  ['pokemon_species', 'pokemon_species_names', 'pokemon_types', 'types', 'pokemon_stats', 'pokemon_evolution', 'pokemon', 'item_names', 'pokemon_forms', 'moves', 'move_names', 'machines', 'items', 'pokemon_moves'].map(table));

const typeName = Object.fromEntries(types.map(t => [t.id, t.identifier]));
const by = new Map(species.filter(s => +s.id <= LAST).map(s => [+s.id, {
  id: +s.id, slug: s.identifier, chain: s.evolution_chain_id, prev: +s.evolves_from_species_id || 0, gen: +s.generation_id,
  kind: +s.is_mythical ? 'm' : +s.is_legendary ? 'l' : '', types: [], bst: 0,
}]));
for (const n of names) if (n.local_language_id === '9' && by.has(+n.pokemon_species_id)) by.get(+n.pokemon_species_id).name = n.name;
for (const t of [...ptypes].sort((a, b) => a.slot - b.slot)) by.get(+t.pokemon_id)?.types.push(typeName[t.type_id]);
for (const s of stats) if (by.has(+s.pokemon_id)) by.get(+s.pokemon_id).bst += +s.base_stat;

// Level at which each species can plausibly exist.
const levelOf = new Map();
for (const e of evos) {
  const id = +e.evolved_species_id, lv = +e.minimum_level;
  if (lv && !e.region_id && !levelOf.has(id)) levelOf.set(id, lv);
}
const minLevel = id => {
  const p = by.get(id);
  if (!p.prev) return 1;
  const before = minLevel(p.prev);
  return Math.max(levelOf.get(id) ?? (before > 1 ? Math.max(before + 10, 36) : 24), before + 1);
};

// ---------- How each species evolves, in words ----------
const english = (list, key) => new Map(list.filter(n => n.local_language_id === '9').map(n => [n[key], n.name]));
const itemName = english(itemNames, 'item_id'), moveName = english(moveNames, 'move_id');
const formOf = new Map(pforms.map(f => [f.id, f.form_identifier]));
const FORM_WORD = { galar: 'Galarian', hisui: 'Hisuian', paldea: 'Paldean', alola: 'Alolan', 'white-striped': 'White-Striped' };
const TRIGGER = {
  4: 'Lv. 20 with a spare slot and Poké Ball', 5: 'Spin while holding a Sweet', 6: 'Tower of Darkness', 7: 'Tower of Waters', 8: '3 critical hits in one battle', 9: 'Take 49+ damage, then visit the stone arch', 10: 'Lv. 25, after a battle',
  13: 'Lose 294+ HP to recoil', 15: 'Defeat 3 Bisharp holding a Leader’s Crest', 16: 'Collect 999 Gimmighoul Coins', 17: '400 Meltan Candy (Pokémon GO)',
};
function describe(e) {
  const bits = [], item = itemName.get(e.trigger_item_id), held = itemName.get(e.held_item_id), t = e.evolution_trigger_id;
  if (t === '2') bits.push(e.trade_species_id ? `Trade for ${by.get(+e.trade_species_id).name}` : 'Trade');
  else if (t === '3') bits.push(item ?? 'Use item');
  else if (['11', '12', '14'].includes(t)) bits.push(`Use ${moveName.get(e.used_move_id)} ${e.minimum_move_count || 20} times`);
  else if (TRIGGER[t]) bits.push(TRIGGER[t]);
  else if (e.minimum_level) bits.push(`Lv. ${e.minimum_level}`);
  if (e.minimum_happiness || e.minimum_affection) bits.push('high friendship');
  if (e.minimum_beauty) bits.push('high Beauty');
  if (e.minimum_steps) bits.push(`walk ${e.minimum_steps} steps together`);
  if (e.known_move_id) bits.push(`knowing ${moveName.get(e.known_move_id)}`);
  if (e.known_move_type_id) bits.push(`knowing a ${typeName[e.known_move_type_id]} move`);
  if (held && t !== '5') bits.push(`holding ${held}`);
  if (e.party_species_id) bits.push(`with ${by.get(+e.party_species_id).name} in party`);
  if (e.party_type_id) bits.push(`with a ${typeName[e.party_type_id]} type in party`);
  if (e.location_id && t !== '9') bits.push('at a special location');
  if (e.relative_physical_stats) bits.push({ 1: 'Attack above Defense', '-1': 'Defense above Attack', 0: 'Attack equals Defense' }[e.relative_physical_stats]);
  if (e.gender_id) bits.push(e.gender_id === '1' ? 'female' : 'male');
  if (e.needs_overworld_rain === '1') bits.push('in rain');
  if (e.turn_upside_down === '1') bits.push('console upside down');
  if (e.needs_multiplayer === '1') bits.push('in a multiplayer group');
  if (e.time_of_day && t !== '5') bits.push(`at ${e.time_of_day.replace('full-moon', 'full moon').replace(/^day$/, 'daytime')}`.replace('at daytime', 'in the day'));
  if (t === '1' && !e.minimum_level) bits.unshift('Level up');
  const form = FORM_WORD[formOf.get(e.required_pokemon_form_id)];
  return (form ? `${form} form: ` : '') + bits.join(', ');
}
const evolvesBy = id => {
  let rows = evos.filter(e => +e.evolved_species_id === id);
  const keep = test => { const some = rows.filter(test); if (some.length) rows = some; };
  keep(e => !e.region_id && !(+e.required_pokemon_form_id > 10000)); // the ordinary form, when there is one
  keep(e => !(+e.evolved_pokemon_form_id > 10000));
  keep(e => !['24', '30', '31'].includes(e.version_group_id)); // Legends games have their own rules
  keep(e => !e.location_id);
  return [...new Set(rows.map(describe))].slice(0, 2).join(' or ');
};
for (const s of sizes) if (by.has(+s.id)) Object.assign(by.get(+s.id), { height: +s.height, weight: +s.weight });

const bySlug = new Map([...by.values()].map(p => [p.slug, p]));
const unknown = [], tagsOf = {}, rare = new Set();
for (const [biome, list] of Object.entries(HABITATS))
  for (const slug of list.trim().split(/\s+/)) {
    const p = bySlug.get(slug);
    if (!p) { unknown.push(`${biome}: ${slug}`); continue; }
    const t = (tagsOf[p.chain] ??= []); if (!t.includes(biome)) t.push(biome);
  }
for (const slug of RARE.trim().split(/\s+/)) { const p = bySlug.get(slug); p ? rare.add(p.chain) : unknown.push('rare: ' + slug); }
const untagged = [...by.values()].filter(p => !p.prev && !p.kind && !tagsOf[p.chain]).map(p => p.slug);
if (unknown.length) console.warn('Unknown names in habitats.mjs:', unknown.join(', '));
if (untagged.length) console.warn('Lines with no habitat:', untagged.join(', '));

const rows = [...by.values()].map(p => {
  const best = Math.max(...[...by.values()].filter(q => q.chain === p.chain).map(q => q.bst));
  return [p.id, p.name, p.types.join('/'), p.bst, p.prev, minLevel(p.id), p.gen,
    p.kind, (rare.has(p.chain) || best >= 600) ? 1 : 0, (tagsOf[p.chain] ?? []).join(' '), p.height, p.weight, p.prev ? evolvesBy(p.id) : ''];
});
await writeFile(new URL('js/data/pokemon.js', root),
  `// Generated by tools/build-data.mjs from PokeAPI data. Do not edit by hand.
// [id, name, types, base stat total, evolves from, min level, generation, l(egendary)/m(ythical), rare, habitats, height in dm, weight in hg, how it evolves]
(globalThis.RG ??= {}).POKEMON = [\n${rows.map(r => JSON.stringify(r)).join(',\n')}\n];\n`);
console.log(`Wrote ${rows.length} Pokémon.`);

// ---------- Learnsets, from the newest main game that has each species ----------
const GAMES = { 25: 'Scarlet and Violet', 20: 'Sword and Shield', 23: 'Brilliant Diamond and Shining Pearl', 18: 'Ultra Sun and Ultra Moon', 16: 'Omega Ruby and Alpha Sapphire' };
const sets = new Map(); // "species:game" -> { method: [[level, move]] }
for (const r of learned) {
  if (!by.has(+r.pokemon_id) || !GAMES[r.version_group_id] || !['1', '2', '4'].includes(r.pokemon_move_method_id)) continue;
  const key = r.pokemon_id + ':' + r.version_group_id; if (!sets.has(key)) sets.set(key, { 1: [], 2: [], 4: [] });
  sets.get(key)[r.pokemon_move_method_id].push([+r.level, r.move_id, +r.order || 0]);
}
const tmItem = new Map(items.map(i => [i.id, i.identifier])), tmLabel = {};
for (const m of machines) if (GAMES[m.version_group_id]) (tmLabel[m.version_group_id] ??= {})[m.move_id] = (tmItem.get(m.item_id) ?? 'tm' + String(m.machine_number).padStart(2, '0')).toUpperCase();
const usedMoves = new Set(), learnsets = {}, noMoves = [];
for (const p of by.values()) {
  const game = ['25', '20', '23', '18', '16'].find(g => sets.get(p.id + ':' + g)?.[1].length);
  if (!game) { noMoves.push(p.name); continue; }
  const own = sets.get(p.id + ':' + game);
  let parent = p.id; // evolved Pokémon inherit egg moves from the stage that hatches
  while (parent && !sets.get(parent + ':' + game)?.[2].length) parent = by.get(parent).prev;
  const egg = parent ? sets.get(parent + ':' + game)[2].map(m => m[1]) : [];
  const unique = list => [...new Set(list)], level = own[1].sort((a, b) => a[0] - b[0] || a[2] - b[2]);
  const byName = (a, b) => moveName.get(a).localeCompare(moveName.get(b));
  const tms = unique(own[4].map(m => m[1])).sort((a, b) => (tmLabel[game][a] ?? 'Z').localeCompare(tmLabel[game][b] ?? 'Z', 'en', { numeric: true }));
  learnsets[p.id] = [+game, unique(level.map(m => m[0] + '.' + m[1])).join(' '), tms.join(' '), unique(egg).sort(byName).join(' '), parent && parent !== p.id ? parent : 0];
  for (const m of [...level.map(m => m[1]), ...tms, ...egg]) usedMoves.add(m);
}
const moveRows = moves.filter(m => usedMoves.has(m.id)).map(m => [m.id, [moveName.get(m.id), typeName[m.type_id], +m.damage_class_id, +m.power || 0, +m.accuracy || 0]]);
const lines = entries => entries.map(([k, v]) => `${k}:${JSON.stringify(v)}`).join(',\n');
await writeFile(new URL('js/data/moves.js', root), `// Generated by tools/build-data.mjs from PokeAPI data. Do not edit by hand. Loaded when a Pokémon is first opened.
globalThis.RG.LEARN = {
games: ${JSON.stringify(GAMES)},
// TM or TR label of each move, per game
machines: ${JSON.stringify(tmLabel)},
// move id: [name, type, 1 status / 2 physical / 3 special, power, accuracy]
moves: {\n${lines(moveRows)}\n},
// species id: [game, "level.move ...", machine moves, egg moves, species the egg moves come from (0 = itself)]
sets: {\n${lines(Object.entries(learnsets))}\n} };\n`);
console.log(`Wrote ${Object.keys(learnsets).length} learnsets.` + (noMoves.length ? ` None for: ${noMoves.join(', ')}` : ''));

await mkdir(new URL('assets/sprites/', root), { recursive: true });
const queue = rows.map(r => r[0]); let got = 0; const failed = [];
await Promise.all(Array.from({ length: 12 }, async () => {
  for (let id; (id = queue.shift());) {
    const file = new URL(`assets/sprites/${id}.png`, root);
    if (await access(file).then(() => true, () => false)) continue;
    const res = await fetch(SPRITE + id + '.png').catch(() => null);
    if (!res?.ok) { failed.push(id); continue; }
    await writeFile(file, Buffer.from(await res.arrayBuffer())); got++;
  }
}));
console.log(`Downloaded ${got} sprites.` + (failed.length ? ` Failed: ${failed.join(', ')} (run again to retry)` : ''));
