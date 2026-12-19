// Randomising single parts must work for every part, stay repeatable and leave the rest alone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RG, check } from '../tools/check.mjs';

const make = (seed, edits = [], more = {}) => RG.generate({ seed, edits, ...more });

test('every single part can be rolled, and the region stays valid', () => {
  for (const [seed, base] of [['e1', 'iceland'], ['e2', 'nusantara'], ['e3', 'arabia']]) {
    const g = make(seed, [], { base }), same = [];
    for (const key of [...g.rolls]) {
      if (!g.rolls.has(key)) continue; // an earlier roll may have shortened a list
      const before = RG.toText(g) + JSON.stringify([g.gyms, g.elite].map(l => l.map(t => [t.job, t.quirk])));
      assert.ok(g.edit(key)); check(g, seed + ' ' + key);
      if (RG.toText(g) + JSON.stringify([g.gyms, g.elite].map(l => l.map(t => [t.job, t.quirk]))) === before) same.push(key);
    }
    assert.ok(same.length <= 2, 'no visible change: ' + same.join(' '));
  }
});

test('an edit only touches its own part', () => {
  const a = make('solo'), b = make('solo', ['R3.text']), c = make('solo', ['R1.w0']), strip = p => [p.name, p.text, p.weather, p.event, p.wild];
  a.places.forEach((p, i) => { if (p.code !== 'R3') assert.deepEqual(strip(b.places[i]), strip(p)); if (p.code !== 'R1') assert.deepEqual(strip(c.places[i]), strip(p)); });
  const r = g => g.places.find(p => p.code === 'R1').wild.map(w => w.id);
  assert.notEqual(r(a)[0], r(c)[0]); assert.deepEqual(r(a).slice(1), r(c).slice(1));
});

test('long random edit chains stay valid and repeatable', () => {
  for (let i = 0; i < 12; i++) {
    const seed = 'chain' + i, more = { starters: i % 2 ? 'any' : 'official', gens: i % 4 === 3 ? [1 + i % 9] : [1, 2, 3, 4, 5, 6, 7, 8, 9] }, rng = RG.rng(seed), keys = [...make(seed, [], more).rolls];
    const edits = Array.from({ length: 60 }, () => rng.pick(keys)), g = make(seed, edits, more);
    check(g, seed);
    assert.equal(RG.toText(make(seed, RG.unpackEdits(RG.packEdits(g.options.edits)), more)), RG.toText(g));
    const step = make(seed, [], more); for (const k of g.options.edits) step.edit(k);
    assert.equal(RG.toText(step), RG.toText(g), 'one by one or all at once');
    for (const t of [...g.gyms, ...g.elite]) if (more.gens.length === 9) assert.ok(t.team.filter(m => !g.typesOf(m.id).includes(t.type)).length <= 1, seed + ' off type: ' + t.name);
  }
});

test('bad edits in a link are ignored', () => {
  assert.deepEqual(RG.unpackEdits('R1*2_<b>_T3.type_zz_*_R1.w0*9999').slice(0, 4), ['R1', 'R1', 'T3.type', 'R1.w0']);
  assert.deepEqual(make('x', ['R99', 'constructor', 'T1.gym', 'R1.text']).options.edits, ['R1.text']);
});
