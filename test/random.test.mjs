import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RG, check } from '../tools/check.mjs';

test('random seeds work, and aces match their gym', () => {
  let off = 0, total = 0;
  for (let i = 0; i < 100; i++) {
    const g = RG.generate({ seed: 's' + i, starters: i % 2 ? 'any' : 'official', unused: i % 3 === 0 });
    check(g, 's' + i);
    if (i % 3 === 0) assert.ok(!g.base.used);
    for (const t of [...g.gyms, ...g.elite]) { assert.ok(g.typesOf(t.team.at(-1).id).includes(t.type), `s${i}: ${t.name}'s ace is off type`); for (const m of t.team) { total++; if (!g.typesOf(m.id).includes(t.type)) off++; } }
  }
  console.log(`off-type team members: ${off} of ${total}`);
  assert.ok(off / total < .05);
});
