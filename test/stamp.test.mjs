// Every script and stylesheet must carry an up-to-date version tag, or browsers may mix old and new files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { current, stamped } from '../tools/stamp.mjs';

test('version tags in index.html are up to date', () => {
  assert.ok(current() === stamped(), 'Run "npm run stamp" to update the version tags in index.html.');
  const local = [...current().matchAll(/(?:src|href|data-moves)="((?:js|css)\/[^"]+)"/g)].map(m => m[1]);
  assert.ok(local.length >= 11 && local.every(f => /\?v=[0-9a-f]{8}$/.test(f)), 'every local file is tagged');
});
