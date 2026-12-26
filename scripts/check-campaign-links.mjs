// After npm run build, run: node --experimental-strip-types scripts/check-campaign-links.mjs
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import middleware from '../middleware.ts';

const origin = 'https://hanparkdesign.com';
const request = path => middleware(new Request(new URL(path, origin)));

function checkRedirect(path, destination) {
  const response = request(path);
  assert.equal(response.status, 302, path);
  assert.equal(response.headers.get('location'), origin + destination, path);
}

const projects = readdirSync(new URL('../dist/posts/', import.meta.url), { withFileTypes: true })
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name);
assert.ok(projects.length, 'No built project pages found');

for (const slug of projects) {
  for (const source of ['linkedin', 'instagram']) {
    checkRedirect(`/go/${source}/${slug}`, `/posts/${slug}?utm_source=${source}`);
  }
}

checkRedirect('/go/linkedin', '/?utm_source=linkedin');
checkRedirect('/go/remember/260326%20Kijibae/', '/posts/kijibae?utm_source=remember');
checkRedirect('/go/email/olive-young?analytics=off', '/posts/oliveyoung?utm_source=email&analytics=off');
for (const path of ['/go/linkedin/no-such-project', '/go/unknown', '/go/linkedin/a/b']) {
  assert.equal(request(path).status, 404, path);
}
console.log(`Verified campaign links for ${projects.length} projects.`);
