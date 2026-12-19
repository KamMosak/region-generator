// Randomises single parts of a finished region.
//
// An edit is a short key: "R1" is the whole of Route 1, "R1.text" its description, "R1.w2" its third wild Pokémon.
// Edits are applied in order on top of the seed, so seed + options + edits always give the same region.
//
//   NM region name          PR professor           S0-S2 starters        F0-F3 regional forms (.type)   L0.. legendaries
//   T# R# D# PL X places    .name .text .weather .wild .w# .gift .special .event
//   T#.gym T#.type          gym leader / gym type  E0-E3 Elite Four      CH champion  RV rival  VT villains
//   A0 A1 villain admins    G0 G1 grunt squads (.m#)
//   <trainer>.who .team .m# the person, the whole team, one team member (gyms use T#)
{
const RG = (globalThis.RG ??= {});
const MAX_EDITS = 1000; // keeps links to a sane length

// "R1.w2*3_T4" <-> ['R1.w2', 'R1.w2', 'R1.w2', 'T4']
RG.packEdits = list => {
  const out = [];
  for (const k of list) out.at(-1)?.[0] === k ? out.at(-1)[1]++ : out.push([k, 1]);
  return out.map(([k, n]) => n > 1 ? `${k}*${n}` : k).join('_');
};
RG.unpackEdits = text => (text ?? '').split('_').flatMap(t => {
  const m = /^([A-Z]+\d*(?:\.[a-z]+\d*)?)(?:\*(\d+))?$/.exec(t);
  return m ? Array(Math.min(MAX_EDITS, +(m[2] ?? 1))).fill(m[1]) : [];
}).slice(0, MAX_EDITS);

RG.makeRoller = (g, h) => {
  const { dex, TX, typesOf, rootOf, words, fill, cap } = h, { TYPES } = RG;
  const keyOf = p => p.type === 'rift' ? 'X' : p.code;
  g.places.forEach(p => { p.key = keyOf(p); });
  const place = new Map(g.places.map(p => [p.key, p]));
  const other = (rng, list, now) => { const rest = list.filter(x => x !== now); return rest.length ? rng.pick(rest) : now; };

  // ---------- What can be rolled right now ----------
  const trainers = () => [...g.gyms.map(y => [y.town.key, y]), ...g.elite.map((e, i) => ['E' + i, e]), ['CH', g.champion], ['RV', g.rival], ['VT', g.villains], ...g.admins.map((a, i) => ['A' + i, a])];
  const keys = () => {
    const out = ['NM', 'PR', 'S0', 'S1', 'S2', 'CH', 'RV', 'VT', ...g.elite.flatMap((_, i) => [`E${i}`, `E${i}.type`]), ...g.formLines.flatMap((_, i) => [`F${i}`, `F${i}.type`]), ...g.legends.map((_, i) => 'L' + i), ...g.admins.map((_, i) => 'A' + i), ...g.squads.flatMap((s, i) => ['G' + i, ...s.paths.map((_, n) => `G${i}.m${n}`)])];
    for (const p of g.places) {
      if (p.kind === 'league') continue;
      const add = (part, when) => { if (when) out.push(`${p.key}.${part}`); };
      out.push(p.key, p.key + '.text');
      add('name', p.kind === 'town' || (p.kind === 'dungeon' && TX.dungeons[p.type]));
      add('weather', p.kind === 'route'); add('wild', p.wild.length); p.wild.forEach((_, i) => add('w' + i, true));
      add('gift', p.gift); add('special', p.special); add('event', p.kind === 'route' && p.event);
      add('gym', p.gym); add('type', p.gym);
    }
    for (const [k, t] of trainers()) { out.push(`${k}.who`, `${k}.team`); t.team.forEach((m, i) => { if (!(t === g.rival && i === t.team.length - 1)) out.push(`${k}.m${i}`); }); }
    return new Set(out);
  };

  // ---------- People and teams ----------
  const freshName = rng => {
    const used = new Set([...trainers().filter(([, t]) => !t.crew).map(([, t]) => t.name), g.villains.boss]), free = words(TX.first).filter(n => !used.has(n));
    for (;;) { const name = rng.pick(free); if (!g.admins.some(a => a.name === name)) return name; }
  };
  const freshQuirk = rng => { const used = new Set([...g.gyms, ...g.elite].map(t => t.quirk)), free = TX.quirks.filter(q => !used.has(q)); return rng.pick(free.length ? free : TX.quirks); };
  const varied = (id, out) => typesOf(id).some(t => out.some(o => typesOf(o).includes(t))) ? .08 : 1;
  const wanted = t =>
    t === g.champion ? (id, out) => varied(id, out) * (dex.get(id).rare ? 3 : 1) :
    t === g.villains || t.crew ? id => typesOf(id).some(x => g.villains.shade.includes(x)) ? 1 : .02 :
    id => typesOf(id).includes(t.type) ? 1 : 0;
  // Trainers pick from the region's Pokédex; a type that is scarce there may borrow from outside it.
  const candidates = t => {
    const list = h.battlers(); if (!t.type) return list;
    const lines = new Set(list.filter(id => typesOf(id).includes(t.type) && dex.get(id).min <= t.level).map(rootOf));
    if (lines.size >= t.team.length + 2) return list;
    return [...new Set([...list, ...h.wildRoots.flatMap(p => h.lineOf(p.id)).filter(id => typesOf(id).includes(t.type))])];
  };
  const levelOf = t => t.level;
  const newTeam = (t, rng) => {
    if (t === g.rival) return h.story.newRivalTeam(rng);
    const old = new Set(t.team.map(m => m.id)), want = wanted(t), n = t.team.length;
    const ids = h.team(levelOf(t), n, (id, out) => want(id, out) * (old.has(id) ? .08 : 1), rng, [], candidates(t));
    if (ids.length) t.team = h.lineUp(ids, levelOf(t), t.type);
  };
  const newMember = (t, i, rng) => {
    if (t === g.rival) return h.story.newRivalMember(i, rng);
    const was = t.team[i], rest = t.team.filter((_, k) => k !== i).map(m => m.id), want = wanted(t);
    const ids = h.team(was.level, 1, (id, out) => rootOf(id) === rootOf(was.id) ? 0 : want(id, out), rng, [...rest], candidates(t));
    if (ids.length > rest.length && ids.at(-1) !== was.id) was.id = ids.at(-1);
  };
  const newPerson = (t, rng) => {
    if (t === g.villains) {
      const old = t.name; t.name = 'Team ' + rng.pick(words(TX.teams).filter(x => 'Team ' + x !== old && !g.name.includes(x)));
      for (const p of g.places) if (p.event) p.event = p.event.replaceAll(old, t.name);
      t.boss = freshName(rng); t.goal = fill(rng.pick(TX.teamGoals), { '': h.coverName() }); t.style = other(rng, TX.teamStyles, t.style);
      h.storyEvents();
      return;
    }
    t.name = freshName(rng);
    if (t === g.champion) t.about = other(rng, TX.champions, t.about);
    else if (t === g.rival) t.about = other(rng, TX.rivals, t.about);
    else if (t.crew) t.about = other(rng, TX.admins.filter(x => !g.admins.some(a => a.about === x)), t.about);
    else { t.job = other(rng, TX.gymJobs[t.type], t.job); t.quirk = freshQuirk(rng); if (t.puzzle) t.puzzle = other(rng, TX.puzzles, t.puzzle); }
  };
  const newType = (t, rng) => {
    const used = new Set([...g.gyms, ...g.elite].map(x => x.type)), fit = t.town ? h.gymFit(t.town) : [];
    t.type = rng.weighted(TYPES, y => used.has(y) ? 0 : fit.includes(y) ? 4 : 1) ?? t.type;
    t.job = rng.pick(TX.gymJobs[t.type]);
    if (t.town) { t.town.gymType = t.type; t.badge = `${TX.badges[t.type]} Badge`; }
  };
  // After a form changes type, typed trainers replace anyone who no longer fits.
  const keepTeamsOnType = rng => { for (const t of [...g.gyms, ...g.elite]) t.team.forEach((m, i) => { if (!typesOf(m.id).includes(t.type)) newMember(t, i, rng); }); };

  // ---------- Places ----------
  const formAt = (p, w) => g.formLines.findIndex(f => f.place === p && h.lineOf(f.root).includes(w.id));
  const newName = (p, rng) => {
    if (p.kind === 'town') {
      const i = g.towns.indexOf(p), free = h.townWords.filter(w => !g.towns.some(t => t.name.startsWith(w)));
      p.name = h.nameTown(p.biome, i, rng.pick(free.length ? free : h.townWords), rng);
      if (p.urban) p.name = p.name.replace(/(Town|Village)$/, 'City');
    } else {
      const free = words(TX.dungeonWords).filter(w => !g.places.some(q => q.name.includes(w)));
      p.name = fill(rng.pick(TX.dungeons[p.type].names), { '': rng.pick(free) });
    }
  };
  const newText = (p, rng) => {
    const plain = p.kind === 'town' ? (p === g.towns[0] ? TX.startTown.map(t => t.replace(/\.$/, '')) : TX.towns[p.urban ? 'urban' : p.biome]) : p.kind === 'route' ? TX.routes[p.biome] : p.type === 'victory' ? TX.victory : p.type === 'rift' ? TX.rift : TX.dungeons[p.type].text;
    const taken = new Set(g.places.map(q => q.real)), real = p.postgame || p.type === 'victory' || p === g.towns[0] ? [] : h.realFor(p).filter(r => !taken.has(r.real));
    const inUse = new Set(g.places.map(q => q.text)), all = [...plain.map(text => ({ text })), ...real].filter(o => o.text !== p.text), fresh = all.filter(o => !inUse.has(o.text));
    const pick = rng.pick(fresh.length ? fresh : all);
    if (pick) { p.text = pick.text; p.real = pick.real; }
  };
  const newSpecial = (p, rng) => {
    const id = h.special(p, p.level + 5, rng);
    if (id) p.special = { id: h.grow(id, p.level, rng), level: p.level + 5, text: other(rng, TX.statics, p.special.text) };
  };
  const newGift = (p, rng) => {
    if (p.gift.fossil) { const rest = h.fossils.filter(f => !p.gift.ids.includes(f.id)); if (rest.length > 1) p.gift.ids = rng.shuffle(rest).slice(0, 2).map(f => f.id); return; }
    const id = h.special(p, h.levelAt(p.stage), rng);
    if (id) p.gift = { ids: [id], text: other(rng, TX.gifts, p.gift.text) };
  };
  const newSlot = (p, i, rng) => {
    const w = p.wild[i], form = formAt(p, w);
    if (form >= 0) return newForm(form, rng); // this slot is where a regional form lives, so swap the form itself
    const root = h.wildFor(p, w.how, rng, rootOf(w.id));
    if (root) p.wild[i] = h.slot(p, root, w.how, w.rate, rng);
  };

  // ---------- Forms and legendaries ----------
  function newForm(i, rng) {
    const old = g.formLines[i], at = old.place.wild.findIndex(w => rootOf(w.id) === old.root);
    const next = h.makeForm(old.place, old.finalOnly, rng, new Set(old.place.wild.map(w => rootOf(w.id))), old);
    if (!next) return;
    g.formLines[i] = next;
    const slot = h.slot(old.place, next.root, at >= 0 ? old.place.wild[at].how : 'Tall grass', at >= 0 ? old.place.wild[at].rate : 5, rng);
    if (at >= 0) old.place.wild[at] = slot; else old.place.wild.push(slot);
    keepTeamsOnType(rng);
  }
  const newLegend = (i, rng) => {
    const l = g.legends[i], used = new Set(g.legends.map(x => x.id)), myth = dex.get(l.id).kind === 'm';
    const list = h.pool.filter(p => p.kind === (myth ? 'm' : 'l') && !used.has(p.id) && p.bst >= (myth ? 300 : 570));
    if (!list.length) return;
    const was = l.id, before = dex.get(was).name;
    l.id = rng.pick(list).id; l.lore = other(rng, TX.legends, l.lore);
    l.place.legends.find(x => x.id === was).id = l.id;
    if (i === 0) { // the villains are after this one
      const now = dex.get(l.id).name;
      g.villains.goal = g.villains.goal.replace(before, now);
      for (const p of g.places) if (p.event) p.event = p.event.replace(before, now);
    }
  };

  // ---------- One roll ----------
  const roll = (key, rng) => {
    const [who, part] = key.split('.'), n = +(/\d+$/.exec(part ?? who)?.[0] ?? 0), kind = who.replace(/\d+$/, '');
    if (who === 'NM') {
      const old = g.adjective, was = g.name;
      for (let i = 0; i < 9 && g.name === was; i++) g.name = h.makeName(rng);
      g.adjective = h.adjectiveOf(g.name);
      for (const p of g.places) { if (p.kind === 'league') p.name = `${g.name} Pokémon League`; if (p.type === 'rift') p.name = p.name.replace(old, g.adjective); }
    } else if (who === 'PR') Object.assign(g.professor, { name: 'Professor ' + other(rng, words(TX.trees), g.professor.name.slice(10)), field: other(rng, TX.profFields, g.professor.field), quirk: other(rng, TX.profQuirks, g.professor.quirk) });
    else if (kind === 'S') {
      const was = g.starters[n], busy = new Set([...g.places.flatMap(p => p.wild.map(w => rootOf(w.id))), ...g.places.flatMap(p => p.gift?.ids ?? []), ...g.rival.team.map(m => rootOf(m.id)), ...g.starters]);
      g.starters[n] = h.pickStarter(['grass', 'fire', 'water'][n], rng, busy) ?? was;
      if (g.rival.starter === was) { g.rival.starter = g.starters[n]; g.rival.team.at(-1).id = h.grow(g.starters[n], 60, rng, 1); }
    } else if (kind === 'G') part ? h.story.swapLine(+who.slice(1), n, rng) : h.story.newSquad(n, rng);
    else if (kind === 'F') { if (part) { h.retype(g.formLines[n], rng); keepTeamsOnType(rng); } else newForm(n, rng); }
    else if (kind === 'L') newLegend(n, rng);
    else {
      const t = trainers().find(([k]) => k === who)?.[1], p = place.get(who);
      if (part === 'who') newPerson(t, rng);
      else if (part === 'team') newTeam(t, rng);
      else if (/^m\d/.test(part)) newMember(t, n, rng);
      else if (part === 'type') { newType(t, rng); newTeam(t, rng); }
      else if (t && (!p || part === 'gym')) { if (t.type) newType(t, rng); newPerson(t, rng); if (t === g.villains) t.shade = h.shades(rng); newTeam(t, rng); if (t === g.villains) { g.admins.forEach(a => newTeam(a, rng)); g.squads.forEach((_, i) => h.story.newSquad(i, rng)); } }
      else if (part === 'name') newName(p, rng);
      else if (part === 'text') newText(p, rng);
      else if (part === 'weather') p.weather = other(rng, [undefined, ...TX.weather[p.biome]], p.weather);
      else if (part === 'wild') h.repopulate(p, rng);
      else if (/^w\d/.test(part)) newSlot(p, n, rng);
      else if (part === 'gift') newGift(p, rng);
      else if (part === 'special') newSpecial(p, rng);
      else if (part === 'event') p.event = fill(other(rng, TX.events.filter(e => fill(e, { team: g.villains.name.slice(5), legend: h.coverName() }) !== p.event)), { team: g.villains.name.slice(5), legend: h.coverName() });
      else if (p) { // the whole place
        if (keys().has(who + '.name')) newName(p, rng);
        newText(p, rng);
        if (p.kind === 'route') p.weather = rng.chance(.45) ? rng.pick(TX.weather[p.biome]) : undefined;
        if (p.wild.length) h.repopulate(p, rng);
        if (p.special) newSpecial(p, rng);
        if (p.gift) newGift(p, rng);
        if (t) { newType(t, rng); newPerson(t, rng); newTeam(t, rng); }
      }
    }
    g.pokedex = h.buildDex(); // also updates which Pokémon can be caught
    h.story.keepRivalHonest(rng);
    h.story.refresh();
    g.pokedex = h.buildDex();
  };

  g.rolls = keys();
  g.edits = g.options.edits = [];
  const count = {};
  // Applies one more edit in place. The result is the same as generating afresh with the longer list.
  return key => {
    if (!g.rolls.has(key) || g.edits.length >= MAX_EDITS) return false;
    count[key] = (count[key] ?? 0) + 1;
    roll(key, RG.rng(g.seed, 'edit', key, count[key]));
    g.edits = g.options.edits = [...g.edits, key]; g.rolls = keys();
    return true;
  };
};
}
