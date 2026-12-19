// Shared checks: a generated region must be complete and playable.
import assert from 'node:assert/strict';
for (const f of ['data/pokemon', 'data/regions', 'data/text', 'map', 'story', 'edits', 'generator']) await import(`../js/${f}.js`);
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
  const trainers = [...g.gyms, ...g.elite, g.champion, g.rival, g.villains, ...g.admins];
  ok(new Set([...g.gyms, ...g.elite, g.champion, g.rival, ...g.admins].map(t => t.name)).size === 16, 'duplicate trainer names');
  for (const t of trainers) { ok(t.team.length >= 2, `${t.name} team of ${t.team.length}`); ok(new Set(t.team.map(m => m.id)).size === t.team.length, 'duplicate team member'); for (const m of t.team) ok(m.level > 0 && inDex.has(m.id), 'bad team member'); }
  // Story battles
  const fights = kind => g.battles.filter(b => b.kind === kind), power = b => b.teams.flatMap(t => t.team).reduce((s, m) => s + m.level * DEX.get(m.id).bst, 0), root = id => { while (DEX.get(id).prev && gens.includes(DEX.get(DEX.get(id).prev).gen)) id = DEX.get(id).prev; return id; };
  const rises = (list, what) => list.forEach((b, i) => { if (!i) return; ok(b.place.i > list[i - 1].place.i, what + ' order'); ok(power(b) > power(list[i - 1]), `${what} battle ${i + 1} is not stronger`); ok(b.teams.every((t, k) => list[i - 1].teams[k].team.every(m => t.team.some(x => root(x.id) === root(m.id)))), what + ' dropped a Pokémon'); });
  ok(fights('rival').length === 5 && fights('rival')[0].place === g.towns[0] && fights('rival')[0].teams[0].team.length === 1, 'rival battles');
  ok(fights('rival').every(b => b.teams[0].team.some(m => root(m.id) === g.rival.starter)), 'rival lost the starter');
  ok(fights('grunts').length >= 4 && fights('grunts').every(b => b.teams.length === 2 && b.teams.every(t => t.team.length)), 'grunt battles');
  ok(g.admins.length === 2 && fights('admin').length === 2 && fights('boss').length === 1, 'admins and boss');
  // The rival may only use what lives wild, as itself or an earlier stage, before that battle.
  const line = id => { const out = [id]; while (DEX.get(out[0]).prev) out.unshift(DEX.get(out[0]).prev); return out; };
  for (const b of fights('rival')) for (const m of b.teams[0].team) if (root(m.id) !== g.rival.starter)
    ok(g.places.some(p => p.i < b.place.i && !p.postgame && p.wild.some(w => line(m.id).includes(w.id) || line(w.id).includes(m.id))), `rival has ${DEX.get(m.id).name} too early, at ${b.place.code}`);
  ok(gens.length < 9 || fights('rival').every((b, i) => b.teams[0].team.length === i + 1), 'rival team sizes ' + fights('rival').map(b => b.teams[0].team.length));
  rises(fights('rival'), 'rival'); rises(fights('grunts'), 'grunt');
  for (const b of g.battles) { ok(b.place.battles.includes(b) && !/undefined|\{/.test(b.text + b.title), 'battle text ' + b.text); for (const m of b.teams.flatMap(t => t.team)) ok(inDex.has(m.id) && (root(m.id) === m.id || DEX.get(m.id).min <= m.level + 6) && g.rolls.has(m.roll), `battle member ${DEX.get(m.id).name} Lv ${m.level} ${m.roll}`); }
  ok(g.starters.length === 3 && new Set(g.starters).size === 3, 'starters');
  ok(!/undefined|NaN|\{\}/.test(RG.toText(g)), 'export text has holes');
}
