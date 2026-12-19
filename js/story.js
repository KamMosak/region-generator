// The story battles: where you meet your rival and the villain team, and what they bring each time.
//
// Rival    five battles. Every early team is a younger version of the final team, and the rival
//          only ever has Pokémon that live wild somewhere before the battle they first appear in.
// Grunts   two squads met again and again. Same Pokémon, but they level up, evolve and gain team-mates.
// Admins   two minibosses, fought once each. One of them guards the hideout.
// Boss     fought once, at the showdown.
{
const RG = (globalThis.RG ??= {});
const RIVAL_AT = [.2, .45, .75];   // how far through the journey the middle rival battles are
const GRUNTS_AT = [.12, .4, .62];  // same for grunts, measured up to the showdown
const SQUAD_SIZE = 3;

RG.makeStory = (g, h) => {
  const { dex, TX, fill, rootOf, lineOf, typesOf, nextOf, prevOf } = h, rng = RG.rng(g.seed, 'battles');
  const { hideout, showdown } = g.villains, victory = g.places.find(p => p.type === 'victory');
  const levelAt = p => p.level ?? h.levelAt(p.stage);

  // A Pokémon's line up to its final stage, and which stage it has reached at a level.
  const pathTo = id => { const path = [id]; while (prevOf(path[0])) path.unshift(prevOf(path[0])); return path; };
  const stageAt = (path, level) => path.findLast(id => dex.get(id).min <= level) ?? path[0];

  // ---------- Where the battles are ----------
  const taken = new Set([hideout, showdown]);
  const near = (goal, kinds) => {
    const list = g.places.filter(p => kinds.includes(p.kind) && p.i > 1 && p.i < victory.i && !p.optional && !taken.has(p));
    const spot = rng.pick(list.sort((a, b) => Math.abs(a.i - goal) - Math.abs(b.i - goal)).slice(0, 3));
    if (spot) taken.add(spot);
    return spot;
  };
  const inOrder = list => list.filter(Boolean).sort((a, b) => a.i - b.i);
  const gruntSpots = inOrder([...GRUNTS_AT.map(f => near(f * showdown.i, ['route'])), hideout, hideout === showdown ? null : showdown]);
  const rivalSpots = inOrder(RIVAL_AT.map(f => near(f * victory.i, ['route', 'town'])));
  const halfway = hideout === showdown || hideout.i < showdown.i / 2 ? .75 : .3;
  const adminSpots = inOrder([near(halfway * showdown.i, ['route', 'town', 'dungeon']), hideout === showdown ? near(.5 * showdown.i, ['route', 'town', 'dungeon']) : hideout]);
  // Later spots can have lower wild levels, but the same people should never come back weaker.
  const climbing = (spots, plus) => { let last = 0; return spots.map(p => last = Math.max(levelAt(p) + plus, last + 2)); };
  const gruntLevels = climbing(gruntSpots, 0), rivalLevels = climbing(rivalSpots, 3);
  const deal = (list, n) => { const all = rng.shuffle(list); return Array.from({ length: n }, (_, i) => all[i % all.length]); };
  const lines = { rival: deal(TX.battles.rival, rivalSpots.length), grunts: deal(TX.battles.grunts, gruntSpots.length), admin: deal(TX.battles.admin, 2), first: rng.pick(TX.battles.rivalFirst), last: rng.pick(TX.battles.rivalLast), boss: rng.pick(TX.battles.boss) };

  // ---------- The rival catches a team along the way ----------
  // One new Pokémon joins before each battle after the first, so the k-th must be catchable before battle k.
  const deadlines = [...rivalSpots, victory];
  // The first place where this exact Pokémon, or something that evolves into it, lives wild.
  const caughtAt = id => { const path = pathTo(id); return g.places.find(p => !p.postgame && p.wild.some(w => path.includes(w.id))); };
  const friends = () => g.rival.team.slice(0, -1).map((m, i) => ({ id: m.id, i, from: caughtAt(m.id) })).sort((a, b) => (a.from?.i ?? 999) - (b.from?.i ?? 999));
  const catchFor = (k, others, rng, avoid = []) => {
    const list = h.battlers().filter(id => caughtAt(id)?.i < deadlines[k].i && !avoid.includes(rootOf(id)) && rootOf(id) !== rootOf(g.rival.starter));
    const varied = (id, out) => typesOf(id).some(t => out.some(o => typesOf(o).includes(t))) ? .08 : 1;
    const out = h.quietly(() => h.team(g.rival.level, 1, varied, rng, [...others], list));
    return out.length > others.length ? out.at(-1) : null;
  };
  const setFriends = ids => { g.rival.team = [...h.lineUp(ids, g.rival.level), g.rival.team.at(-1)]; };
  // Replaces only the Pokémon the rival could not have by then.
  const keepRivalHonest = rng => {
    const team = friends(), late = deadlines.map((d, k) => k).filter(k => !(team[k]?.from?.i < deadlines[k].i));
    if (!late.length) return;
    const ids = deadlines.map((_, k) => late.includes(k) ? null : team[k].id);
    for (const k of late) ids[k] = catchFor(k, ids.filter(Boolean), rng);
    setFriends(ids.filter(Boolean));
  };
  const newRivalTeam = rng => {
    const old = friends().map(f => rootOf(f.id)), ids = [];
    deadlines.forEach((_, k) => { const id = catchFor(k, ids, rng, old) ?? catchFor(k, ids, rng); if (id) ids.push(id); });
    if (ids.length) setFriends(ids);
  };
  const newRivalMember = (i, rng) => {
    const team = friends(), k = team.findIndex(f => f.i === i), id = catchFor(k, team.filter(f => f.i !== i).map(f => f.id), rng, [rootOf(team[k].id)]);
    if (id) setFriends(team.map(f => f.i === i ? id : f.id));
  };
  keepRivalHonest(rng.fork('rival'));

  // ---------- Grunts ----------
  const squads = [{ paths: [] }, { paths: [] }];
  const newLine = (rng, avoid) => {
    const level = levelAt(gruntSpots[0]), busy = new Set([...squads.flatMap(s => s.paths.map(p => p[0])), ...g.starters, ...(avoid ?? [])]);
    const strongest = id => Math.max(...lineOf(id).map(i => dex.get(i).bst));
    const root = rng.weighted([...new Set(h.battlers().map(rootOf))], id => busy.has(id) || dex.get(id).bst > 305 + 6 * level ? 0
      : (typesOf(id).some(t => g.villains.shade.includes(t)) ? 1 : .03) * (dex.get(id).rare ? .05 : 1) * (strongest(id) > 525 ? .25 : 1) * (nextOf.get(id).length ? 1 : .3));
    if (!root) return null;
    const path = [root];
    while (nextOf.get(path.at(-1)).length) path.push(rng.pick(nextOf.get(path.at(-1))));
    return path;
  };
  const newSquad = (i, rng) => {
    const old = squads[i].paths.map(p => p[0]), paths = squads[i].paths = [];
    while (paths.length < SQUAD_SIZE) { const path = newLine(rng, old) ?? newLine(rng); if (!path) break; paths.push(path); }
  };
  const swapLine = (i, n, rng) => { const path = newLine(rng); if (path) squads[i].paths[n] = path; };
  squads.forEach((_, i) => newSquad(i, rng));

  // ---------- Admins ----------
  const spare = rng.shuffle(h.words(TX.first).filter(n => ![...g.gyms, ...g.elite, g.champion, g.rival].some(t => t.name === n) && n !== g.villains.boss));
  const styles = rng.shuffle(TX.admins);
  const isCrew = id => typesOf(id).some(t => g.villains.shade.includes(t)) ? 1 : .02;
  g.admins = adminSpots.map((place, i) => {
    const level = levelAt(place) + 3;
    return { crew: true, place, level, name: spare[i], about: styles[i], team: h.lineUp(h.quietly(() => h.team(level, level < 24 ? 3 : 4, isCrew, rng)), level) };
  });
  g.squads = squads;

  // ---------- Quiet moments on routes without a battle ----------
  const calm = g.routes.filter(r => r.road.kind === 'main' && r.stage > .5 && !taken.has(r));
  const names = () => ({ team: g.villains.name.slice(5), legend: h.coverName() });
  deal(TX.events, 3).forEach((text, i) => { const r = calm[Math.floor((i + .5) / 3 * calm.length)]; if (r && !r.event) r.event = fill(text, names()); });

  // ---------- Every battle, worked out from the teams as they are now ----------
  const refresh = () => {
    const { rival, villains, admins } = g, list = [], say = (text, more) => fill(text, { ...names(), rival: rival.name, boss: villains.boss, ...more });
    const add = (kind, place, title, text, teams) => list.push({ kind, place, title, text, teams });

    const last = rival.team.at(-1), partner = pathTo(last.id), starter = 'S' + g.starters.indexOf(rival.starter);
    const joined = friends().map(f => ({ path: pathTo(f.id), from: f.from, roll: 'RV.m' + f.i }));
    const total = rivalSpots.length + 2, rivalTitle = n => `Rival battle ${n} of ${total}`;
    add('rival', g.towns[0], rivalTitle(1), say(lines.first), [{ label: rival.name, team: [{ id: partner[0], level: 5, roll: starter }] }]);
    rivalSpots.forEach((place, k) => {
      const level = rivalLevels[k], along = joined.slice(0, k + 1);
      const team = along.map((f, i) => ({ id: stageAt(f.path, level - 1), level: Math.max(2, level - Math.min(3, along.length - i)), roll: f.roll, from: f.from, isNew: i === k }));
      add('rival', place, rivalTitle(k + 2), say(lines.rival[k]), [{ label: rival.name, team: [...team, { id: stageAt(partner, level), level, roll: starter }] }]);
    });
    add('rival', victory, rivalTitle(total), say(lines.last), [{ label: rival.name, roll: 'RV.team', team: rival.team.map((m, i) => { const f = joined.find(x => x.roll === 'RV.m' + i); return m === last ? { ...m, roll: starter } : { ...m, roll: 'RV.m' + i, from: f.from, isNew: f === joined[deadlines.length - 1] }; }) }]);

    gruntSpots.forEach((place, k) => {
      const level = gruntLevels[k], size = level < 14 ? 1 : level < 30 ? 2 : SQUAD_SIZE;
      const text = place === hideout ? TX.battles.hideout : place === showdown ? TX.battles.showdown : lines.grunts[k];
      add('grunts', place, 'Grunts', say(text), squads.map((s, i) => ({ label: `Grunt ${'AB'[i]}`, roll: 'G' + i, team: s.paths.slice(0, size).map((path, n) => { const lv = Math.max(2, level - n); return { id: stageAt(path, lv), level: lv, roll: `G${i}.m${n}` }; }) })));
    });
    admins.forEach((a, i) => add('admin', a.place, `Miniboss: Admin ${a.name}`, say(lines.admin[i], { admin: a.name }), [{ label: a.name, roll: `A${i}.team`, team: a.team.map((m, n) => ({ ...m, roll: `A${i}.m${n}` })) }]));
    add('boss', showdown, `Boss: ${villains.boss}`, say(lines.boss), [{ label: villains.boss, roll: 'VT.team', team: villains.team.map((m, n) => ({ ...m, roll: 'VT.m' + n })) }]);

    const rank = ['grunts', 'admin', 'boss', 'rival'];
    g.battles = list.sort((a, b) => a.place.i - b.place.i || rank.indexOf(a.kind) - rank.indexOf(b.kind));
    for (const p of g.places) p.battles = list.filter(b => b.place === p);
  };
  refresh();
  return { refresh, keepRivalHonest, newRivalTeam, newRivalMember, newSquad, swapLine, crews: () => [...g.admins, ...squads.map(s => ({ team: s.paths.flat().map(id => ({ id })) }))] };
};
}
