// Shared checks: a generated region must be complete and playable.
import assert from 'node:assert/strict';
for (const f of ['data/pokemon', 'data/regions', 'data/text', 'map', 'edits', 'generator']) await import(`../js/${f}.js`);
export const RG = globalThis.RG, { DEX } = RG;

export function check(g, tag) {
  const ok = (cond, msg) => assert.ok(cond, `${tag}: ${msg}`);
  ok(/^[\p{Lu}][\p{L}]{2,}$/u.test(g.name), `odd name "${g.name}"`);
  ok(g.towns.length === 12, `${g.towns.length} towns`);
  ok(g.gyms.length === 8 && new Set(g.gyms.map(x => x.type)).size === 8, 'needs 8 distinct gyms');
  ok(g.elite.length === 4 && g.elite.every(e => !g.gyms.some(y => y.type === e.type)), 'elite types overlap');
  ok(g.champion.team.length === 6, 'champion team');
  ok(g.dungeons.length >= 4, `${g.dungeons.length} dungeons`);
  ok(new Set(g.places.map(p => p.code)).size === g.places.length, 'duplicate codes');
  ok(new Set(g.places.map(p => p.name)).size === g.places.length, 'duplicate names');
  // Every town must be reachable from towns visited earlier.
  const seen = new Set([0]);
  for (const p of g.places) if (p.kind === 'route' && p.road.kind !== 'extra') { ok(seen.has(p.road.from), `${p.code} starts somewhere unvisited`); if (p.road.part === p.road.parts - 1) seen.add(p.road.to); }
  ok(seen.size === 12, 'unreachable town');
  const gens = g.options.gens, inDex = new Set(g.pokedex.map(e => e.id));
  ok(inDex.size === g.pokedex.length, 'duplicate dex entries');
  for (const p of g.places) {
    ok(p.x > 0 && p.y > 0 && p.x < g.map.W && p.y < g.map.H, `${p.code} off the map`);
    ok(p.text && !/undefined|\{/.test(p.text + p.name + (p.event ?? '')), `${p.code} text: ${p.text} ${p.event}`);
    if (p.kind === 'route' || p.kind === 'dungeon') ok(p.wild.length >= 3, `${p.code} has ${p.wild.length} wild Pokémon`);
    for (const how of new Set(p.wild.map(w => w.how))) ok(p.wild.filter(w => w.how === how).reduce((s, w) => s + w.rate, 0) === 100, `${p.code} ${how} rates`);
    for (const w of p.wild) { ok(inDex.has(w.id), `wild ${w.id} missing from dex`); ok(w.min <= w.max && DEX.get(w.id).min <= w.max, `${p.code} ${DEX.get(w.id).name} Lv ${w.min}-${w.max}`); ok(!DEX.get(w.id).kind, 'wild legendary'); }
  }
  for (const e of g.pokedex) ok(gens.includes(DEX.get(e.id).gen), `${DEX.get(e.id).name} is from an excluded generation`);
  const trainers = [...g.gyms, ...g.elite, g.champion, g.rival, g.villains];
  ok(new Set([...g.gyms, ...g.elite, g.champion, g.rival].map(t => t.name)).size === 14, 'duplicate trainer names');
  for (const t of trainers) { ok(t.team.length >= 2, `${t.name} team of ${t.team.length}`); ok(new Set(t.team.map(m => m.id)).size === t.team.length, 'duplicate team member'); for (const m of t.team) ok(m.level > 0 && inDex.has(m.id), 'bad team member'); }
  ok(g.starters.length === 3 && new Set(g.starters).size === 3, 'starters');
  ok(!/undefined|NaN|\{\}/.test(RG.toText(g)), 'export text has holes');
}
