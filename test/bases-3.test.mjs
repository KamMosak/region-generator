import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RG, check } from '../tools/check.mjs';

const PART = 2; // split so the parts run in parallel
test(`every real-world base works (part ${PART + 1} of 3)`, () => {
  for (const b of RG.BASES.filter((_, i) => i % 3 === PART)) for (const s of ['x', 'y']) { const g = RG.generate({ seed: s, base: b.key }); assert.equal(g.base.key, b.key); check(g, `${b.key}/${s}`); }
});
