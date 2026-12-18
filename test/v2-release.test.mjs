import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';

import { LATEST_URL, onRequest, validLatest } from '../lib/v2-release.js';

const originalFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = originalFetch;
});

const BUILD = '2.0.0-dev.20261218.21';
const BASE = `https://downloads.freesense.org/v2/releases/devel/${BUILD}/`;
const cloud = [];
for (const filesystem of ['ufs', 'zfs']) {
  for (const format of ['raw', 'qcow2', 'vmdk']) {
    const file = `FreeSense-${BUILD}-amd64-${filesystem}.${format}.xz`;
    cloud.push({ file, kind: 'cloud', filesystem, format, compression: 'xz', sha256: 'c'.repeat(64), size: 3e8, url: BASE + file });
  }
}
const iso = `FreeSense-${BUILD}-amd64.iso`;
const latest = {
  schema: 'freesense.v2-latest/v1',
  build_id: BUILD,
  line: '2.0',
  published_at: '2026-12-18T22:40:00Z',
  architecture: 'amd64',
  support_tier: 'development',
  experimental: true,
  url: BASE,
  checksums_url: `${BASE}SHA256SUMS`,
  changes_url: `${BASE}CHANGES.md`,
  manifest_url: `${BASE}manifest.json`,
  files: [{ file: iso, kind: 'installer', format: 'iso', sha256: 'a'.repeat(64), size: 1649799168, url: BASE + iso }, ...cloud],
  sources: {
    freesense: '1'.repeat(40),
    'freesense-system-ports': '2'.repeat(40),
    'freesense-packages': '3'.repeat(40),
    'freesense-builder': '4'.repeat(40),
  },
};

const request = (method = 'GET') => ({ request: new Request('https://freesense.org/releases/2.0-devel.json', { method }) });

test('a coherent pointer is valid', () => {
  assert.equal(validLatest(latest), true);
  assert.equal(validLatest({ ...latest, files: latest.files.slice(0, 1) }), true, 'an ISO alone is enough');
});

test('anything outside the build folder or incoherent is refused', () => {
  const file = (change) => ({ ...latest, files: [{ ...latest.files[0], ...change }, ...cloud] });
  for (const broken of [
    { ...latest, schema: 'freesense.download/v4' },
    { ...latest, build_id: '1.2.0-dev.20261218.21' },
    { ...latest, line: '2.1' },
    { ...latest, architecture: 'arm64' },
    { ...latest, support_tier: 'supported' },
    { ...latest, experimental: false },
    { ...latest, published_at: 'soon' },
    { ...latest, url: 'https://example.com/' },
    { ...latest, changes_url: `${BASE}../CHANGES.md` },
    { ...latest, files: cloud },
    { ...latest, files: [] },
    { ...latest, files: [latest.files[0], latest.files[0]] },
    file({ url: `https://example.com/${iso}` }),
    file({ sha256: 'x' }),
    file({ size: 0 }),
    file({ file: '../FreeSense.iso', url: `${BASE}../FreeSense.iso` }),
    { ...latest, files: [latest.files[0], { ...cloud[0], compression: 'none' }] },
    { ...latest, files: [latest.files[0], { ...cloud[0], filesystem: 'zfs' }] },
    { ...latest, sources: { ...latest.sources, 'freesense-builder': 'main' } },
    { ...latest, sources: undefined },
  ]) {
    assert.equal(validLatest(broken), false, JSON.stringify(broken).slice(0, 120));
  }
});

test('the function passes the canonical pointer through', async () => {
  let asked;
  globalThis.fetch = async (url) => {
    asked = url;
    return new Response(JSON.stringify(latest), { headers: { ETag: '"abc"' } });
  };
  const response = await onRequest(request());
  assert.equal(asked, LATEST_URL);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('X-FreeSense-Release-Source'), 'canonical');
  assert.equal(response.headers.get('ETag'), '"abc"');
  assert.deepEqual(await response.json(), latest);
  assert.equal(await (await onRequest(request('HEAD'))).text(), '');
  assert.equal((await onRequest(request('POST'))).status, 405);
});

test('no pointer yet, an outage and an invalid pointer are told apart', async () => {
  globalThis.fetch = async () => new Response('', { status: 404 });
  assert.equal((await onRequest(request())).status, 404);
  globalThis.fetch = async () => new Response('', { status: 503 });
  assert.equal((await onRequest(request())).status, 502);
  globalThis.fetch = async () => new Response('{"schema":"x"}');
  const invalid = await onRequest(request());
  assert.equal(invalid.status, 502);
  assert.equal(invalid.headers.get('X-FreeSense-Release-Source'), 'invalid');
  globalThis.fetch = async () => { throw new Error('offline'); };
  assert.equal((await onRequest(request())).status, 502);
});
