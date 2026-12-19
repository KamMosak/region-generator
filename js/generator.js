// Turns a seed and options into a complete region: places, wild Pokémon, trainers, forms and a Pokédex.
{
const RG = (globalThis.RG ??= {});
const TYPES = RG.TYPES = ['normal', 'fire', 'water', 'grass', 'electric', 'ice', 'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'];
const ALL_GENS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const OFFICIAL = ['kanto', 'johto', 'hoenn', 'sinnoh', 'unova', 'kalos', 'alola', 'galar', 'hisui', 'paldea', 'kitakami', 'orre', 'almia', 'fiore', 'oblivia', 'ransei'];

// Terrain on the map -> habitats used in tools/habitats.mjs.
const HABITAT = {
  grass: { grass: 1 }, savanna: { grass: .6, badland: .25, desert: .15 }, forest: { forest: 1 }, taiga: { forest: .55, snow: .45 }, jungle: { jungle: .85, forest: .15 },
  swamp: { swamp: 1 }, desert: { desert: 1 }, badland: { badland: 1 }, mountain: { mountain: 1 }, volcano: { volcano: 1 }, snow: { snow: .85, mountain: .15 }, beach: { beach: 1 }, sea: { sea: 1 }, fresh: { fresh: 1 },
};
// Types that suit a gym in each kind of town.
const GYM_FIT = {
  grass: 'normal grass bug flying fairy electric', savanna: 'ground fire fighting normal', forest: 'grass bug ghost fairy dark', taiga: 'ice grass steel', jungle: 'grass poison bug', swamp: 'poison ghost water', desert: 'ground fire psychic',
  badland: 'rock ground dragon', mountain: 'rock fighting steel flying dragon', volcano: 'fire rock dragon', snow: 'ice steel fairy', beach: 'water electric flying', fresh: 'water fairy psychic', urban: 'electric steel dark poison psychic normal',
};
const MARK_FIT = { volcano: ['crater'], haunted: ['ruins', 'manor'], cave: ['cave'], mountain: ['cave'], snow: ['icecave'], sea: ['seacave'], beach: ['seacave'], forest: ['woods'], jungle: ['ruins', 'woods'], swamp: ['marsh'], desert: ['ruins'], badland: ['cave', 'ruins'], urban: ['factory'] };
const RATES = { 1: [100], 2: [70, 30], 3: [60, 30, 10], 4: [40, 30, 20, 10], 5: [35, 25, 20, 15, 5], 6: [30, 20, 20, 15, 10, 5], 7: [25, 20, 20, 15, 10, 5, 5], 8: [20, 20, 20, 15, 10, 5, 5, 5], 9: [20, 20, 15, 15, 10, 5, 5, 5, 5] };

const LEGENDS = {
  pairs: [[249, 250], [382, 383], [483, 484], [643, 644], [716, 717], [791, 792], [888, 889], [1007, 1008], [380, 381]],
  groups: [[144, 145, 146], [243, 244, 245], [377, 378, 379], [480, 481, 482], [638, 639, 640], [641, 642, 645], [785, 786, 787, 788], [1001, 1002, 1003, 1004], [1014, 1015, 1016], [894, 895], [896, 897]],
  solo: [150, 384, 486, 487, 488, 485, 646, 718, 800, 890, 898, 1017, 1024],
};

const cap = s => s[0].toUpperCase() + s.slice(1);
const fill = (text, map) => text.replace(/\{(\w*)\}/g, (_, k) => map[k] ?? map[''] ?? '');
const words = s => s.split(' ');
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

RG.DEX = new Map((RG.POKEMON ?? []).map(([id, name, types, bst, prev, min, gen, kind, rare, tags, height, weight, evolves]) =>
  [id, { id, name, types: types.split('/'), bst, prev, min, gen, kind, rare: !!rare, tags: tags ? words(tags) : [], height, weight, evolves }]));

RG.newSeed = () => Array.from({ length: 7 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join('');

RG.generate = (options = {}) => {
  const opt = { seed: RG.newSeed(), base: '', gens: ALL_GENS, starters: 'official', unused: false, edits: [], ...options };
  const gens = ALL_GENS.filter(g => opt.gens.includes(g)); if (!gens.length) gens.push(...ALL_GENS);
  const R = name => RG.rng(opt.seed, name), TX = RG.TEXT;

  // ---------- Base and name ----------
  const rBase = R('base');
  const randomBase = rBase.pick(RG.BASES.filter(b => !opt.unused || !b.used));
  const base = RG.BASES.find(b => b.key === opt.base) ?? randomBase;
  const rName = R('name');
  const makeName = rng => { let name;
  for (let i = 0; i < 30; i++) {
    const s = rng.pick(base.starts); let e = rng.pick(base.ends);
    if (s.at(-1).toLowerCase() === e[0]) e = e.slice(1);
    name = s + e;
    const low = name.toLowerCase();
    if (low.length > 3 && !OFFICIAL.includes(low) && !RG.BASES.some(b => b.name.toLowerCase().includes(low)) && ![...base.cities, ...base.marks].some(p => p.real.toLowerCase() === low)) break;
  }
  return name; };
  const adjectiveOf = name => /a$/.test(name) ? name + 'n' : /e$/.test(name) ? name.slice(0, -1) + 'ian' : /[iouy]$/.test(name) ? name + 'an' : name + 'ian';
  const name = makeName(rName), adjective = adjectiveOf(name);

  // ---------- Which Pokémon exist here ----------
  const dex = RG.DEX, allowed = p => p && gens.includes(p.gen);
  const pool = [...dex.values()].filter(allowed);
  const prevOf = id => { const p = dex.get(dex.get(id).prev); return allowed(p) ? p.id : 0; };
  const nextOf = new Map(pool.map(p => [p.id, []]));
  for (const p of pool) if (prevOf(p.id)) nextOf.get(prevOf(p.id)).push(p.id);
  const rootOf = id => { while (prevOf(id)) id = prevOf(id); return id; };
  const lineOf = root => [root, ...nextOf.get(root).flatMap(lineOf)];
  const depth = root => 1 + Math.max(0, ...nextOf.get(root).map(depth));
  const roots = pool.filter(p => !prevOf(p.id) && !p.kind);
  const is = (p, tag) => p.tags.includes(tag);
  const wildRoots = roots.filter(p => !is(p, 'starter') && !is(p, 'rift') && !is(p, 'fossil'));
  const forms = {};
  const typesOf = id => forms[id]?.types ?? dex.get(id).types;

  // ---------- Map and the order of the journey ----------
  const map = RG.makeMap(R('map'), base, 12);
  const rPlace = R('places'), theme = rPlace.pick(Object.keys(TX.townThemes));
  const townWords = rPlace.shuffle(words(TX.townThemes[theme])), dungeonWords = rPlace.shuffle(words(TX.dungeonWords));
  const places = [], lastTown = map.towns.length - 1;
  const levelAt = stage => Math.round(3 + 45 * clamp(stage / (lastTown - 1), 0, 1.05) ** 1.05);

  const usedText = new Set();
  const say = (list, rng = rPlace) => { const fresh = list.filter(t => !usedText.has(t)); const t = rng.pick(fresh.length ? fresh : list); usedText.add(t); return t; };

  const townStem = (biome, word, rng) => {
    const ends = [...words(TX.townEnds.any), ...words(TX.townEnds[biome] ?? ''), ...words(TX.townEnds[biome] ?? '')].filter(Boolean);
    return word.length < 7 && rng.chance(.6) ? word + rng.pick(ends) : word;
  };
  const townSuffix = (i, rng) => i === 0 ? 'Town' : i > 4 && rng.chance(.65) ? 'City' : rng.pick(['Town', 'Town', 'City', 'Village']);
  const nameTown = (biome, i, word, rng) => `${townStem(biome, word, rng)} ${townSuffix(i, rng)}`;
  const towns = map.towns.map((t, i) => {
    const word = townWords[i % townWords.length], league = i === lastTown, stem = townStem(t.biome, word, rPlace);
    return {
      kind: league ? 'league' : 'town', x: t.x, y: t.y, biome: t.biome, stage: i,
      name: league ? `${name} Pokémon League` : `${stem} ${townSuffix(i, rPlace)}`,
      text: league ? 'The end of the road: four elite trainers and the Champion wait inside' : i === 0 ? rPlace.pick(TX.startTown).replace(/\.$/, '') : say(TX.towns[t.biome] ?? TX.towns.grass),
    };
  });

  const routes = map.routes.map((r, i) => {
    const stage = r.kind === 'main' ? r.to - 1 + (r.parts > 1 ? r.part * .5 : 0) : r.kind === 'extra' ? lastTown - 1.2 : lastTown - .6;
    return { kind: 'route', name: `Route ${i + 1}`, x: r.x, y: r.y, cells: r.cells, biome: r.biome, mix: r.mix, stage, level: levelAt(stage), road: r, optional: r.kind === 'extra', text: say(TX.routes[r.biome]) };
  });

  // Dungeons hang off routes, spread across the journey.
  const dungeons = [], usedKinds = {};
  const mainRoutes = routes.filter(r => r.road.kind === 'main'), wanted = 6;
  for (let i = 0; i < wanted; i++) {
    const at = clamp(Math.round((i + .55) / wanted * (mainRoutes.length - 1)), 0, mainRoutes.length - 1);
    let spot = null, host = null;
    for (const k of [at, at + 1, at - 1, at + 2]) { host = mainRoutes[k]; if (host && !dungeons.some(d => d.host === host) && (spot = map.spotNear(host.road))) break; }
    if (!spot) continue;
    const kind = rPlace.weighted(Object.keys(TX.dungeons), k => (words(TX.dungeons[k].at).includes(spot.biome) ? (k === 'crater' ? 8 : 1) : 0) / (1 + 8 * (usedKinds[k] ?? 0))) ?? 'cave';
    usedKinds[kind] = (usedKinds[kind] ?? 0) + 1;
    const info = TX.dungeons[kind];
    dungeons.push({ kind: 'dungeon', type: kind, label: info.label, name: fill(rPlace.pick(info.names), { '': dungeonWords.pop() }), text: say(info.text), x: spot.x, y: spot.y, biome: spot.biome, spur: spot.spur, host, stage: host.stage + .3, level: host.level + 3, habitat: info.biomes });
  }
  const leagueRoute = routes.findLast(r => r.road.kind === 'league');
  const victory = { kind: 'dungeon', type: 'victory', label: 'Victory Road', name: 'Victory Road', text: rPlace.pick(TX.victory), biome: 'mountain', host: leagueRoute, stage: lastTown - .3, level: 52, habitat: { cave: .7, mountain: .3 }, spur: [] };
  { // Victory Road sits on the road, close to the league.
    const path = leagueRoute.road.cells, end = map.towns[lastTown], gap = (c, p) => Math.hypot(c % map.W - p.x, ((c / map.W) | 0) - p.y);
    const clear = c => Math.min(5, gap(c, end)) + Math.min(3.4, gap(c, leagueRoute)) - gap(c, end) * .05;
    const c = path.reduce((best, k) => clear(k) > clear(best) ? k : best);
    victory.x = c % map.W; victory.y = (c / map.W) | 0;
  }
  const riftLines = roots.filter(p => is(p, 'rift'));
  const rift = riftLines.length >= 3 ? (() => {
    const s = map.remoteSpot();
    return { kind: 'dungeon', type: 'rift', label: 'Post-game', name: `The ${adjective} Rift`, text: rPlace.pick(TX.rift), x: s.x, y: s.y, biome: s.biome, spur: [], stage: lastTown + 1, level: 65, postgame: true };
  })() : null;

  // Journey order: the roads into each town, their dungeons, then the town itself.
  places.push(towns[0]);
  const addRoutes = list => list.forEach(r => { places.push(r); places.push(...dungeons.filter(d => d.host === r)); });
  for (let i = 1; i < lastTown; i++) { addRoutes(routes.filter(r => r.road.kind === 'main' && r.road.to === i)); places.push(towns[i]); }
  addRoutes(routes.filter(r => r.road.kind === 'extra'));
  addRoutes(routes.filter(r => r.road.kind === 'league'));
  places.push(victory, towns[lastTown]); if (rift) places.push(rift);
  const count = { town: 0, route: 0, dungeon: 0, league: 0 }, letter = { town: 'T', route: 'R', dungeon: 'D' };
  places.forEach((p, i) => { p.i = i; p.code = p.kind === 'league' ? 'PL' : p.type === 'rift' ? '??' : letter[p.kind] + ++count[p.kind]; });
  routes.forEach(r => { r.name = 'Route ' + r.code.slice(1); });

  // ---------- Real-world inspiration ----------
  const same = (a, b) => (a === 'lake' ? 'fresh' : a) === b;
  const rReal = R('real');
  const cityFits = (city, t) => same(city.biome, t.biome) ? 6 : ['urban', 'haunted'].includes(city.biome) && t.stage > 2 ? 1 : 0;
  const markFits = (mark, p) => {
    const biome = mark.biome === 'lake' ? 'fresh' : mark.biome;
    return p.kind === 'dungeon' ? (MARK_FIT[biome]?.includes(p.type) ? 3 : 0) : same(mark.biome, p.biome) ? 3 : (p.mix[biome] ?? 0) > .2 ? 1 : 0;
  };
  for (const city of rReal.shuffle(base.cities)) {
    const free = towns.slice(1, lastTown).filter(t => !t.real);
    const t = rReal.weighted(free, t => cityFits(city, t));
    if (t) { t.text = city.text; t.real = city.real; if (city.biome === 'urban') { t.urban = true; t.name = t.name.replace(/(Town|Village)$/, 'City'); } }
  }
  for (const mark of rReal.shuffle(base.marks)) {
    const spot = rReal.weighted([...routes, ...dungeons].filter(p => !p.real), p => markFits(mark, p));
    if (spot) { spot.text = mark.text; spot.real = mark.real; }
  }
  if (!towns.some(t => t.urban)) { const t = rReal.pick(towns.slice(4, lastTown).filter(t => !t.real)) ?? towns[5]; if (!t.real) t.text = say(TX.towns.urban); t.urban = true; t.name = t.name.replace(/(Town|Village)$/, 'City'); }
  const rWeather = R('weather');
  for (const r of routes) if (rWeather.chance(.45)) r.weather = rWeather.pick(TX.weather[r.biome]);

  // ---------- Starters ----------
  const rStart = R('starters');
  const pickStarter = (type, rng, busy) => {
    const official = roots.filter(p => is(p, 'starter') && p.types[0] === type);
    const any = roots.filter(p => p.types.includes(type) && depth(p.id) >= 3 && !is(p, 'rift') && Math.max(...lineOf(p.id).map(i => dex.get(i).bst)) < 600);
    const list = opt.starters === 'any' && any.length ? any : official.length ? official : any;
    return rng.pick(busy ? list.filter(p => !busy.has(p.id)) : list)?.id;
  };
  const starters = ['grass', 'fire', 'water'].map(type => pickStarter(type, rStart));

  // ---------- Regional forms ----------
  const rForm = R('forms'), formLines = [];
  // Gives a line its new types; a second call rolls different ones.
  const retype = (f, rng) => {
    const native = new Set(f.line.flatMap(id => dex.get(id).types)), fresh = t => !native.has(t) && t !== f.twist;
    const twist = rng.pick(words(TX.formTypes[f.place.biome]).filter(fresh)) ?? rng.pick(TYPES.filter(fresh));
    const keep = rng.chance(.6), hue = rng.int(5, 31) * 10;
    f.twist = twist;
    for (const id of f.changed) {
      const was = dex.get(id).types, last = !nextOf.get(id).length;
      forms[id] = { types: keep || last ? [twist, was[0] === 'normal' && was[1] ? was[1] : was[0]] : [twist], was, hue };
    }
  };
  // Picks a line from some other habitat that settled here. `replacing` is the form it takes over from.
  const makeForm = (where, finalOnly, rng, busy, replacing) => {
    const habitats = Object.keys(HABITAT[where.biome]);
    const root = rng.weighted(wildRoots, p => p.rare || nextOf.get(p.id).length !== 1 || formLines.some(f => f.root === p.id) || starters.includes(p.id) || busy?.has(p.id) || p.bst > 300 + 6 * where.level ? 0 : habitats.some(h => is(p, h)) ? .1 : 1);
    if (!root) return null;
    const line = lineOf(root.id), form = { root: root.id, line, changed: finalOnly ? line.filter(id => !nextOf.get(id).length) : line, place: where, finalOnly, reason: TX.formReasons[where.biome] };
    for (const id of replacing?.changed ?? []) delete forms[id];
    retype(form, rng);
    return form;
  };
  const landRoutes = routes.filter(r => r.biome !== 'sea' && r.road.kind !== 'league');
  for (let i = 0; i < 4; i++) {
    const where = rForm.weighted(landRoutes, r => formLines.some(f => f.place === r) ? 0 : formLines.some(f => f.place.biome === r.biome) ? .3 : 1);
    const form = where && makeForm(where, i === 3, rForm);
    if (!form) break;
    formLines.push(form);
  }

  // ---------- Gyms and Elite Four types ----------
  const rGym = R('gyms'), inner = towns.slice(1, lastTown);
  const skip = new Set(rGym.shuffle(inner.slice(0, -1)).slice(0, inner.length - 8));
  const gymTowns = inner.filter(t => !skip.has(t)), usedTypes = new Set();
  const gymFit = t => words(GYM_FIT[t.urban ? 'urban' : t.biome]);
  for (const t of gymTowns) {
    const fit = gymFit(t);
    const type = rGym.weighted(TYPES, y => usedTypes.has(y) ? 0 : fit.includes(y) ? 6 : .6);
    usedTypes.add(type); t.gymType = type;
  }
  const eliteTypes = rGym.shuffle(TYPES.filter(t => !usedTypes.has(t))).slice(0, 4);

  // ---------- Wild Pokémon ----------
  const rWild = R('wild'), uses = new Map();
  const blend = mix => { const out = {}; for (const [t, w] of Object.entries(mix)) for (const [h, k] of Object.entries(HABITAT[t])) out[h] = (out[h] ?? 0) + w * k; return out; };
  const fits = (p, hab) => { let s = 0; for (const h in hab) if (is(p, h)) s += hab[h]; return s / Math.sqrt(p.tags.length || 1); };
  const tooStrong = (p, level) => p.bst > 305 + 6 * level;
  const wildWeight = (p, place, hab, boost) => starters.includes(p.id) || tooStrong(p, place.level) ? 0
    : (fits(p, hab) ** 1.4 + .00004) * (p.rare ? .22 : 1) / (1 + 1.7 * (uses.get(p.id) ?? 0)) * (boost?.(p) ?? 1);
  const choose = (place, hab, n, how, boost, rng, avoid) => {
    place.picks ??= [];
    for (let i = 0; i < n; i++) {
      const p = rng.weighted(wildRoots, p => place.picks.some(q => q.root === p.id) ? 0 : wildWeight(p, place, hab, boost) * (avoid?.has(p.id) ? .02 : 1));
      if (!p) break;
      uses.set(p.id, (uses.get(p.id) ?? 0) + 1); place.picks.push({ root: p.id, how });
    }
  };
  const SHALLOWS = { sea: .7, beach: .3 };
  const landOf = p => { const land = { ...p.mix }; delete land.sea; if (p.biome !== 'fresh') delete land.fresh; return blend(Object.keys(land).length ? land : { [p.biome]: 1 }); };
  // The first routes favour common, gentle Pokémon.
  const earlyBoost = p => p.stage < 2 ? q => (q.types.includes('normal') || q.types.includes('flying') || q.types.includes('bug') ? 2.5 : 1) * (q.bst < 290 ? 1.5 : .6) : undefined;
  const populate = (p, rng, avoid) => {
    const add = (hab, n, how, boost) => choose(p, hab, n, how, boost, rng, avoid);
    if (p.kind === 'route') {
      const hasSea = (p.mix.sea ?? 0) > .08, hasFresh = (p.mix.fresh ?? 0) > .08;
      for (const f of formLines) if (f.place === p) { p.picks = [{ root: f.root, how: 'Tall grass' }]; uses.set(f.root, 1); }
      if (p.biome === 'sea') { add({ sea: 1 }, rng.int(5, 6), 'Surfing'); if (p.mix.beach > .1) add({ beach: 1 }, 2, 'Shore'); }
      else {
        const how = { desert: 'Sand', beach: 'Sand', snow: 'Snow', volcano: 'Ash', mountain: 'Rocky ground', badland: 'Rocky ground', swamp: 'Mud' }[p.biome] ?? 'Tall grass';
        p.picks?.forEach(q => { q.how = how; });
        add(landOf(p), rng.int(5, 7) - (p.stage < 1 ? 1 : 0) - (p.picks?.length ?? 0), how, earlyBoost(p));
        if (hasSea) add(SHALLOWS, 2, 'Fishing'); else if (hasFresh && p.biome !== 'fresh') add({ fresh: 1 }, 2, 'Fishing');
      }
    } else if (p.postgame) p.picks = rng.shuffle(riftLines).slice(0, 6).map(p => ({ root: p.id, how: 'Rift' }));
    else if (p.kind === 'dungeon') add(p.habitat, rng.int(5, 7), p.type === 'seacave' ? 'Surfing' : 'Walking');
  };
  for (const p of places) populate(p, rWild);

  // Every gym and Elite Four type needs enough Pokémon for a themed team.
  const placedRoots = () => new Set(places.filter(p => !p.postgame).flatMap(p => p.picks ?? []).map(q => q.root));
  for (const type of [...usedTypes, ...eliteTypes]) {
    const home = gymTowns.find(t => t.gymType === type), before = home ? home.stage + .01 : lastTown;
    const usable = p => lineOf(p.id).some(id => typesOf(id).includes(type) && dex.get(id).min <= (home ? levelAt(home.stage) + 10 : 60));
    for (let guard = 0; guard < 5; guard++) {
      const here = placedRoots();
      const early = new Set(places.filter(p => p.stage < before && !p.postgame).flatMap(p => p.picks ?? []).map(q => q.root));
      if ([...early].filter(r => usable(dex.get(r))).length >= (home ? Math.min(4, 2 + (home.stage >> 1)) : 5)) break;
      const spots = places.filter(p => p.picks && !p.postgame && p.stage < before && p.picks.length < 9);
      const options = wildRoots.filter(p => !here.has(p.id) && !starters.includes(p.id) && usable(p)).flatMap(p => spots.filter(s => !tooStrong(p, s.level)).map(s => ({ p, s })));
      const best = rWild.weighted(options, o => (fits(o.p, o.s.kind === 'route' ? blend(o.s.mix) : o.s.habitat) ** 1.4 + .002) * (o.p.rare ? .3 : 1) / o.s.picks.length);
      if (!best) break;
      const wet = /^(sea|fresh|beach)$/.test(best.p.tags[0]) && best.p.types.includes('water') && best.s.kind === 'route' && (best.s.mix.sea || best.s.mix.fresh);
      best.s.picks.push({ root: best.p.id, how: wet && best.s.biome !== 'sea' ? 'Fishing' : best.s.picks[0]?.how ?? 'Walking' });
    }
  }

  // A Pokémon of this line as it would look at this level.
  const grow = (root, level, rng, eager = .8) => {
    let id = root;
    for (;;) {
      const ready = nextOf.get(id).filter(n => dex.get(n).min <= level);
      if (!ready.length) return id;
      const overdue = ready.some(n => dex.get(n).min <= level - 12); // no Lv. 46 Metapod
      if (!rng.chance(overdue ? Math.max(eager, .94) : eager)) return id;
      id = rng.pick(ready);
    }
  };
  const slot = (p, root, how, rate, rng) => {
    const lv = p.level, formed = formLines.some(f => f.root === root && f.place === p);
    const id = p.postgame || formed ? root : grow(root, lv, rng, .75), min = clamp(Math.max(lv - 1, dex.get(id).min), 2, 90);
    return { id, how, rate, min, max: Math.max(min + 1, lv + (lv > 10 ? 3 : 1)) };
  };
  const finish = (p, rng) => {
    p.wild = [];
    const groups = new Map();
    for (const q of p.picks ?? []) groups.set(q.how, [...(groups.get(q.how) ?? []), q.root]);
    for (const [how, list] of groups) {
      list.sort((a, b) => dex.get(a).rare - dex.get(b).rare);
      const rates = RATES[Math.min(9, list.length)];
      list.forEach((root, i) => p.wild.push(slot(p, root, how, rates[i] ?? 5, rng)));
    }
    delete p.picks;
  };
  for (const p of places) finish(p, rWild);
  // For edits: refill a whole place, or find one newcomer for a slot.
  const countUses = () => { uses.clear(); for (const p of places) for (const w of p.wild) uses.set(rootOf(w.id), (uses.get(rootOf(w.id)) ?? 0) + 1); };
  const repopulate = (p, rng) => { countUses(); const old = new Set(p.wild.map(w => rootOf(w.id))); populate(p, rng, old); finish(p, rng); };
  const wildFor = (p, how, rng) => {
    countUses();
    const here = new Set(p.wild.map(w => rootOf(w.id)));
    if (p.postgame) return rng.pick(riftLines.filter(q => !here.has(q.id)))?.id;
    const hab = p.kind === 'dungeon' ? p.habitat : how === 'Surfing' ? { sea: 1 } : how === 'Shore' ? { beach: 1 } : how === 'Fishing' ? ((p.mix.sea ?? 0) > .08 ? SHALLOWS : { fresh: 1 }) : landOf(p);
    return rng.weighted(wildRoots, q => here.has(q.id) ? 0 : wildWeight(q, p, hab, how === 'Fishing' ? undefined : earlyBoost(p)))?.id;
  };

  // ---------- Gifts, fossils and one-off encounters ----------
  const rGift = R('gifts');
  const spareRoots = () => { const here = new Set(places.flatMap(p => p.wild.map(w => rootOf(w.id)))); return wildRoots.filter(p => !here.has(p.id) && !starters.includes(p.id)); };
  const usedOnce = new Set();
  const special = (place, level, rng) => {
    const hab = place.mix ? blend(place.mix) : HABITAT[place.biome] ?? {};
    const p = rng.weighted(spareRoots(), p => usedOnce.has(p.id) || p.bst > 330 + 7 * level ? 0 : (p.rare ? 4 : 1) * (.15 + fits(p, hab)));
    if (p) usedOnce.add(p.id);
    return p?.id;
  };
  for (const t of rGift.shuffle(towns.slice(1, lastTown)).slice(0, 4)) { const id = special(t, levelAt(t.stage), rGift); if (id) t.gift = { ids: [id], text: rGift.pick(TX.gifts) }; }
  const fossils = roots.filter(p => is(p, 'fossil'));
  if (fossils.length > 1) {
    const t = rGift.pick(towns.slice(3, lastTown).filter(t => !t.gift)), two = rGift.shuffle(fossils).slice(0, 2).map(p => p.id);
    if (t) t.gift = { ids: two, fossil: true, text: 'A lab here revives a fossil: choose {}.' };
  }
  for (const r of rGift.shuffle(routes.filter(r => r.stage > 2)).slice(0, 3)) { const id = special(r, r.level + 5, rGift); if (id) r.special = { id: grow(id, r.level, rGift), level: r.level + 5, text: rGift.pick(TX.statics) }; }

  // ---------- Legendaries ----------
  const rLeg = R('legends'), ok = ids => ids.every(id => allowed(dex.get(id)));
  const lair = rLeg.shuffle(dungeons.filter(d => d.stage > lastTown * .35));
  const legends = [];
  const pair = rLeg.pick(LEGENDS.pairs.filter(ok)), group = rLeg.pick(LEGENDS.groups.filter(ok)), solo = rLeg.pick(LEGENDS.solo.filter(id => ok([id])));
  const mythical = rLeg.pick(pool.filter(p => p.kind === 'm'))?.id;
  const lore = rLeg.shuffle(TX.legends);
  const settle = (id, place, level, role) => { if (!id || !place) return; legends.push({ id, place, level, role, lore: lore[legends.length % lore.length] }); (place.legends ??= []).push({ id, level }); };
  const cover = pair ? rLeg.shuffle(pair) : [solo ?? mythical].filter(Boolean);
  const finalLair = lair.sort((a, b) => b.stage - a.stage)[0] ?? victory;
  settle(cover[0], finalLair, 50, 'Box legendary');
  settle(cover[1], rift ?? victory, 70, 'Its counterpart, after the credits');
  const others = rLeg.shuffle([...lair.slice(1), ...routes.filter(r => r.stage > lastTown * .55 && !r.special)]);
  (group ?? []).forEach((id, i) => settle(id, others[i % Math.max(1, others.length)] ?? victory, 45, 'Roaming group'));
  if (pair && solo) settle(solo, victory, 70, 'Post-game');
  if (mythical && mythical !== cover[0]) settle(mythical, rLeg.pick(towns.slice(1, lastTown)), 30, 'Mythical, event only');

  // ---------- The Pokédex ----------
  let battlers = [], crews = () => []; // crews: every trainer, once they exist
  const buildDex = () => {
  const entries = new Map();
  const addLine = id => { for (const m of lineOf(rootOf(id))) if (!entries.has(m)) entries.set(m, { id: m, found: [] }); };
  starters.forEach(addLine);
  starters.forEach(id => entries.get(id).found.push({ place: towns[0], how: 'Starter' }));
  for (const p of places) {
    if (p.postgame) continue;
    for (const w of p.wild) { addLine(w.id); entries.get(w.id).found.push({ place: p, how: w.how }); }
    for (const id of p.gift?.ids ?? []) { addLine(id); entries.get(id).found.push({ place: p, how: p.gift.fossil ? 'Fossil' : 'Gift' }); }
    if (p.special) { addLine(p.special.id); entries.get(p.special.id).found.push({ place: p, how: 'One-off encounter' }); }
  }
  battlers = [...entries.keys()];
  for (const t of crews()) for (const m of t.team) addLine(m.id);
  if (rift) for (const w of rift.wild) { addLine(w.id); entries.get(w.id).found.push({ place: rift, how: w.how }); }
  for (const l of legends) { if (!entries.has(l.id)) entries.set(l.id, { id: l.id, found: [] }); entries.get(l.id).found.push({ place: l.place, how: l.role }); }
  return [...entries.values()].map((e, i) => ({ ...e, no: i + 1, final: !nextOf.get(e.id)?.length, legendary: !!dex.get(e.id).kind }));
  };
  const pokedex = buildDex();

  // ---------- Trainers ----------
  const rPeople = R('people'), names = rPeople.shuffle(words(TX.first)), quirks = rPeople.shuffle(TX.quirks), onTeams = new Map();
  const team = (level, size, weight, rng = rPeople, out = [], from = battlers) => {
    const fit = (id, loose) => {
      const p = dex.get(id), next = nextOf.get(id);
      if (out.some(o => rootOf(o) === rootOf(id)) || p.min > level + (loose ? 6 : 0)) return 0;
      if (!loose && next.length && next.every(n => dex.get(n).min <= level - 5)) return 0;
      if (p.bst > 345 + 5.4 * level) return 0;
      return (p.bst / 400) ** (level > 40 ? 5 : 3) / (1 + 2.5 * (onTeams.get(id) ?? 0));
    };
    for (let i = 0; i < size; i++) {
      const id = rng.weighted(from, id => fit(id) * weight(id, out)) ?? rng.weighted(from, id => fit(id, true) * weight(id, out)) ?? rng.weighted(from, id => fit(id) * .5);
      if (id === undefined) break;
      out.push(id); onTeams.set(id, (onTeams.get(id) ?? 0) + 1);
    }
    return out;
  };
  const byType = type => id => typesOf(id).includes(type) ? 1 : 0;
  // Ace last: the strongest Pokémon that matches the leader's type.
  const lineUp = (ids, level, type) => {
    const power = id => dex.get(id).bst + (type && !typesOf(id).includes(type) ? -1000 : 0);
    return ids.sort((a, b) => power(a) - power(b)).map((id, i, all) => ({ id, level: level - Math.min(4, all.length - 1 - i) }));
  };
  const gyms = gymTowns.map((t, i) => {
    const level = [13, 18, 23, 29, 34, 39, 44, 49][i] ?? 49, who = names.pop(), type = t.gymType;
    return t.gym = { i: i + 1, name: who, type, level, town: t, badge: `${TX.badges[type]} Badge`, job: rPeople.pick(TX.gymJobs[type]), quirk: quirks.pop(), puzzle: rPeople.pick(TX.puzzles), team: lineUp(team(level, [2, 3, 3, 4, 4, 5, 5, 6][i] ?? 5, byType(type)), level, type) };
  });
  const elite = eliteTypes.map((type, i) => ({ name: names.pop(), type, level: 55 + i, job: rPeople.pick(TX.gymJobs[type]), quirk: quirks.pop(), team: lineUp(team(55 + i, 5, byType(type)), 55 + i, type) }));
  const varied = (id, out) => typesOf(id).some(t => out.some(o => typesOf(o).includes(t))) ? .08 : 1;
  const champion = { name: names.pop(), about: rPeople.pick(TX.champions), level: 62, team: lineUp(team(62, 6, (id, out) => varied(id, out) * (dex.get(id).rare ? 3 : 1)), 62) };
  const rivalPick = rPeople.pick(starters), rivalFinal = grow(rivalPick, 60, rPeople, 1);
  onTeams.set(rivalFinal, 99);
  const rival = { name: names.pop(), about: rPeople.pick(TX.rivals), starter: rivalPick, team: [...lineUp(team(50, 4, (id, out) => rootOf(id) === rootOf(rivalPick) ? 0 : varied(id, out)), 54), { id: rivalFinal, level: 56 }], level: 54 };
  const tree = rPeople.pick(words(TX.trees));
  const professor = { name: `Professor ${tree}`, field: rPeople.pick(TX.profFields), quirk: rPeople.pick(TX.profQuirks) };
  const shades = rng => rng.shuffle(['dark', 'poison', 'steel', 'ghost', 'fire', 'psychic']).slice(0, 2), shade = shades(rPeople);
  const teamName = rPeople.pick(words(TX.teams).filter(t => !name.includes(t)));
  const hideout = rPeople.pick(dungeons.filter(d => d !== finalLair && d.stage > 2)) ?? finalLair;
  const bossLevel = Math.max(47, finalLair.level + 3);
  const villains = {
    level: bossLevel,
    name: `Team ${teamName}`, boss: names.pop(), goal: fill(rPeople.pick(TX.teamGoals), { '': dex.get(cover[0])?.name ?? 'an ancient power' }), style: rPeople.pick(TX.teamStyles),
    shade, hideout, showdown: finalLair, team: lineUp(team(47, 5, id => typesOf(id).some(t => shade.includes(t)) ? 1 : .02), bossLevel),
  };
  const storyEvents = () => {
    hideout.event = `${villains.name} runs its hideout here.`;
    finalLair.event = `The showdown with ${villains.boss}, boss of ${villains.name}, happens here.`;
  };
  storyEvents();

  const g = {
    options: { ...opt, gens }, seed: opt.seed, name, adjective, base, map, places, towns, routes, dungeons, starters, forms, formLines, gyms, elite, champion, rival, professor, villains, legends, pokedex,
    typesOf, nameOf: id => (forms[id] ? `${g.adjective} ` : '') + dex.get(id).name,
    family: id => lineOf(rootOf(id)), theme,
  };
  // Single parts the user rolled again, on top of the seed. See js/edits.js.
  const tools = {
    // Picks a team without counting it as "already used", so other trainers choose as they did before.
    quietly: fn => { const before = new Map(onTeams), out = fn(); onTeams.clear(); before.forEach((n, id) => onTeams.set(id, n)); return out; },
    dex, TX, nextOf, prevOf, typesOf, rootOf, lineOf, words, fill, pool, wildRoots, fossils, townWords, makeName, adjectiveOf, nameTown, pickStarter, makeForm, retype, gymFit, wildFor, repopulate, slot,
    special, grow, levelAt, team, lineUp, shades, storyEvents, buildDex, battlers: () => battlers,
    coverName: () => dex.get(legends[0]?.id)?.name ?? 'an ancient power',
    realFor: p => p.kind === 'town' ? base.cities.filter(c => cityFits(c, p)) : base.marks.filter(m => markFits(m, p)),
  };
  tools.story = RG.makeStory(g, tools);
  crews = () => [...gyms, ...elite, champion, rival, villains, ...tools.story.crews()];
  g.edit = RG.makeRoller(g, tools);
  opt.edits.forEach(g.edit);
  return g;
};

// ---------- Plain-text export ----------
RG.toText = g => {
  const n = g.nameOf, out = [], types = id => g.typesOf(id).map(cap).join('/');
  const team = t => t.map(m => `${n(m.id)} (Lv. ${m.level})`).join(', ');
  out.push(`THE ${g.name.toUpperCase()} REGION`, `Loosely based on ${g.base.name}. Seed: ${g.seed}`, '');
  out.push('CHARACTERS', `${g.professor.name} studies ${g.professor.field} and ${g.professor.quirk}.`, `Starters: ${g.starters.map(n).join(', ')}`,
    `Rival: ${g.rival.name}, ${g.rival.about}. Starts with ${n(g.rival.starter)}.`,
    `${g.villains.name}, led by ${g.villains.boss}, ${g.villains.goal}. Uniform: ${g.villains.style}.`,
    ...g.admins.map(a => `Admin ${a.name}, ${a.about}.`), 'All rival and villain battles are listed where they happen.', '', 'THE JOURNEY');
  for (const p of g.places) {
    out.push('', `[${p.code}] ${p.name}${p.optional ? ' (optional)' : ''}`, `  ${p.text}${p.real ? ` (based on ${p.real})` : ''}.`);
    if (p.weather) out.push(`  Weather: ${p.weather}`);
    if (p.gym) out.push(`  Gym ${p.gym.i}: ${p.gym.name} (${cap(p.gym.type)}), ${p.gym.badge}. Team: ${team(p.gym.team)}`);
    for (const how of new Set(p.wild.map(w => w.how))) out.push(`  ${how}: ${p.wild.filter(w => w.how === how).map(w => `${n(w.id)} ${w.rate}% Lv. ${w.min}-${w.max}`).join(', ')}`);
    if (p.gift) out.push(`  Gift: ${fill(p.gift.text, { '': p.gift.ids.map(n).join(' or ') })}`);
    if (p.special) out.push(`  One-off: ${fill(p.special.text, { '': n(p.special.id) })} (Lv. ${p.special.level})`);
    if (p.event) out.push(`  Story: ${p.event}`);
    for (const b of p.battles) out.push(`  ${b.title}: ${b.text}`, ...b.teams.map(t => `    ${t.label}: ${team(t.team)}`), ...b.teams.flatMap(t => t.team).filter(m => m.isNew && m.from).map(m => `    New: ${n(m.id)}, caught at ${m.from.name}`));
    for (const l of p.legends ?? []) out.push(`  Legendary: ${n(l.id)} (Lv. ${l.level})`);
  }
  out.push('', 'ELITE FOUR', ...g.elite.map(e => `${e.name} (${cap(e.type)}): ${team(e.team)}`), `Champion ${g.champion.name}, ${g.champion.about}: ${team(g.champion.team)}`);
  out.push('', 'REGIONAL FORMS', ...g.formLines.flatMap(f => f.changed.map(id => `${n(id)}: ${types(id)} (was ${g.forms[id].was.map(cap).join('/')})`)));
  out.push('', `POKÉDEX (${g.pokedex.length})`, ...g.pokedex.map(e => `${String(e.no).padStart(3, '0')} ${n(e.id)} [${types(e.id)}]`));
  return out.join('\n') + '\n';
};
RG.fill = fill; RG.cap = cap;
}
