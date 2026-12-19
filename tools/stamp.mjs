// Adds a version tag to every script and stylesheet in index.html, such as js/app.js?v=1a2b3c4d.
// The tag is made from the file's contents, so browsers can never mix a new page with old saved files.
// Usage: npm run stamp   (run it after editing anything in js/ or css/; the tests fail if you forget)
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url), page = new URL('index.html', root);
const read = file => readFileSync(new URL(file, root), 'utf8').replace(/\r\n/g, '\n');
const version = file => createHash('sha256').update(read(file)).digest('hex').slice(0, 8);

export const current = () => readFileSync(page, 'utf8');
export const stamped = () => current().replace(/((?:src|href|data-moves)=")((?:js|css)\/[\w./-]+)(?:\?v=\w+)?"/g, (_, attr, file) => `${attr}${file}?v=${version(file)}"`);

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const next = stamped();
  if (next === current()) console.log('Version tags are already up to date.');
  else { writeFileSync(page, next); console.log('Updated the version tags in index.html.'); }
}
