import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RG, check } from '../tools/check.mjs';

test('the same seed always gives the same region', () => {
  assert.equal(RG.toText(RG.generate({ seed: 'abc' })), RG.toText(RG.generate({ seed: 'abc' })));
  assert.notEqual(RG.toText(RG.generate({ seed: 'abc' })), RG.toText(RG.generate({ seed: 'abd' })));
});
