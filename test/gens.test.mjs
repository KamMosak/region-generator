import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RG, check } from '../tools/check.mjs';

test('limited generations work', () => {
  for (let gen = 1; gen <= 9; gen++) for (let i = 0; i < 4; i++) check(RG.generate({ seed: 'g' + i, gens: [gen] }), `gen ${gen}/${i}`);
});
