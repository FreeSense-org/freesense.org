// Copyright (c) 2026 The FreeSense Project. SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { onRequest as stable } from '../functions/releases/stable.json.js';
import { onRequest as devel } from '../functions/releases/devel.json.js';

const digest = 'a'.repeat(64);
const revision = 'b'.repeat(40);
function feed(schema, channel, arch = 'amd64') {
  const version = '1.2.0';
  const release_id = channel === 'stable' ? version : version + '-dev.20261121.4';
  const base = `https://downloads.freesense.org/v1/releases/${channel}/${release_id}`;
  const document = { schema_version: 'freesense.download/v' + schema, channel, version, release_id,
    support_tier: channel === 'stable' ? 'supported' : 'development', generation: 4,
    published_at: '2026-11-21T00:00:00Z', system: digest,
    provenance: Object.fromEntries(['source', 'ports', 'os_definition', 'freebsd'].map(k => [k, revision])) };
  const iso = `FreeSense-${release_id}-amd64.iso`;
  const marker = `https://pkg.freesense.org/v1/artifacts/iso/${digest}/complete.json`;
  if (schema === 1) {
    return { ...document, iso, fingerprint: digest, sha256: digest, size: 16, marker_url: marker, url: base + '/' + iso };
  }
  const installer = arch === 'arm64' ? 'img' : 'iso';
  const file = arch === 'amd64' ? iso : `FreeSense-${release_id}-arm64.img.xz`;
  Object.assign(document, { bundle_fingerprint: digest, architecture: arch, package_arch: arch === 'arm64' ? 'aarch64' : 'amd64',
    platform: 'generic-' + arch, firmware: ['uefi'], capabilities: { cloud_init: false } });
  const artifact = { kind: 'installer', format: installer, filesystem: null, sha256: digest, size: 16,
    file, url: base + '/' + file, marker_url: marker, build_fingerprint: digest };
  if (schema === 4) {
    Object.assign(artifact, { platform: document.platform, target_models: [], compression: 'none', partition_scheme: 'gpt',
      firmware: [], capabilities: {}, boot_inputs: {}, artifact_fingerprint: digest, hardware_verification: 'verified' });
  }
  document.artifacts = [artifact];
  if (schema === 2) {
    for (const format of ['qcow2', 'raw']) {
      const file = `FreeSense-${release_id}-ufs.${format}.xz`;
      document.artifacts.push({ ...artifact, file, url: base + '/' + file, kind: 'cloud', format,
        filesystem: 'ufs', compression: 'xz', virtual_size: 16 * 1024 ** 3 });
    }
  }
  return document;
}

function invoke(channel, query = '', method = 'GET') {
  const request = new Request('https://site.invalid/releases/' + channel + '.json' + query, { method });
  return (channel === 'stable' ? stable : devel)({ request });
}

for (const [schema, channel, arch] of [[1, 'stable', 'amd64'], [2, 'devel', 'amd64'],
  [3, 'stable', 'arm64'], [4, 'devel', 'arm64']]) {
  test(`${channel} v${schema} ${arch} preserves body and cache validators`, async t => {
    const body = JSON.stringify(feed(schema, channel, arch), null, 2) + '\n';
    let requested;
    t.mock.method(globalThis, 'fetch', async (url, options) => {
      requested = String(url);
      assert.equal(options.headers.Accept, 'application/json');
      return new Response(body, { headers: { ETag: '"fixture"', 'Last-Modified': 'Sun, 01 Nov 2026 00:00:00 GMT' } });
    });
    const response = await invoke(channel, '?verify=sample&architecture=' + arch);
    assert.equal(requested, `https://pkg.freesense.org/v1/releases/${channel}${arch === 'arm64' ? '.arm64' : ''}.json`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('x-freesense-release-source'), 'canonical');
    assert.equal(response.headers.get('etag'), '"fixture"');
    assert.ok(response.headers.has('last-modified'));
    assert.equal(response.headers.get('cache-control'), 'public, max-age=60, must-revalidate, stale-if-error=300');
    assert.equal(await response.text(), body);
    assert.equal(await (await invoke(channel, '?architecture=' + arch, 'HEAD')).text(), '');
  });
}

test('unsupported method and architecture use no upstream request', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new Error('unexpected fetch'); });
  const method = await invoke('devel', '', 'POST');
  assert.equal(method.status, 405);
  assert.equal(method.headers.get('allow'), 'GET, HEAD');
  const arch = await invoke('stable', '?architecture=unknown');
  assert.equal(arch.status, 400);
  assert.deepEqual(await arch.json(), { error: 'unsupported architecture' });
  assert.equal(fetch.mock.callCount(), 0);
});

for (const [label, upstream, status, source, error] of [
  ['absent', () => new Response(null, { status: 404 }), 404, 'not-published', 'devel release is not published'],
  ['upstream failure', () => new Response(null, { status: 503 }), 502, 'unavailable', 'canonical release document is unavailable'],
  ['transport failure', () => { throw new TypeError('offline'); }, 502, 'unavailable', 'canonical release document is unavailable'],
  ['invalid JSON', () => new Response('{'), 502, 'invalid', 'canonical release document is invalid'],
  ['different architecture', () => Response.json(feed(4, 'devel', 'arm64')), 502, 'invalid', 'canonical release architecture is invalid'],
  ['wrong channel', () => Response.json(feed(4, 'stable')), 502, 'invalid', 'canonical release document is invalid'],
]) {
  test(label, async t => {
    t.mock.method(globalThis, 'fetch', upstream);
    const response = await invoke('devel');
    assert.equal(response.status, status);
    assert.equal(response.headers.get('x-freesense-release-source'), source);
    assert.equal(response.headers.get('cache-control'), status === 404 ? 'public, max-age=60, must-revalidate' : 'no-store');
    assert.deepEqual(await response.json(), { error });
  });
}

for (const [label, schema, corrupt] of [
  ['ISO marker mismatch', 1, d => { d.marker_url = 'https://invalid.test/complete.json'; }],
  ['unknown change type', 1, d => { d.changes = [{ type: 'unknown', title: 'Change' }]; }],
  ['duplicate cloud format', 2, d => { d.artifacts[1] = d.artifacts[2]; }],
  ['wrong cloud virtual size', 2, d => { d.artifacts[1].virtual_size *= 2; }],
  ['malformed release notes', 2, d => { d.release_notes = { schema_version: 'freesense.release-notes/v2' }; }],
  ['installer-only capabilities', 3, d => { d.capabilities.cloud_init = true; }],
  ['wrong package architecture', 3, d => { d.package_arch = 'aarch64'; }],
  ['noncanonical artifact URL', 4, d => { d.artifacts[0].url = 'https://invalid.test/image'; }],
  ['inconsistent generation', 4, d => { d.generation += 1; }],
  ['invalid fingerprint', 4, d => { d.artifacts[0].artifact_fingerprint = ''; }],
]) {
  test('refuses ' + label, async t => {
    const document = feed(schema, 'devel');
    corrupt(document);
    t.mock.method(globalThis, 'fetch', () => Promise.resolve(Response.json(document)));
    const response = await invoke('devel');
    assert.equal(response.status, 502);
    assert.equal(response.headers.get('x-freesense-release-source'), 'invalid');
  });
}

test('returns structured platform notes, both cloud filesystems, and a truncated package delta', async t => {
  const d = feed(2, 'stable');
  for (const part of d.artifacts.slice(1)) {
    d.artifacts.push({ ...part, filesystem: 'zfs', virtual_size: 32 * 1024 ** 3,
      file: part.file.replace('ufs', 'zfs'), url: part.url.replace('ufs', 'zfs') });
  }
  d.release_notes = { schema_version: 'freesense.release-notes/v2', baseline_release_id: null,
    freesense: [{ type: 'package', title: 'Updated fixture package' }], platform: {
      freebsd: { from_commit: null, to_commit: revision, changed: false,
        from_ports_commit: null, to_ports_commit: revision, ports_changed: false },
      packages: { available: true, truncated: true, counts: { updated: 2, added: 0, removed: 0 },
        updated: [{ name: 'test-port', origin: 'misc/test-port', from: '1', to: '2' }], removed: [], added: [] },
    } };
  t.mock.method(globalThis, 'fetch', async () => Response.json(d));
  assert.deepEqual(await (await invoke('stable')).json(), d);
  d.release_notes.platform.packages.truncated = false;
  assert.equal((await invoke('stable')).status, 502);
});

test('preserves installer-first order for a per-model v4 development release', async t => {
  const d = feed(4, 'devel', 'arm64');
  const first = d.artifacts[0];
  d.artifacts.push({ ...first, kind: 'appliance', format: 'img', partition_scheme: 'mbr', compression: 'xz',
    filesystem: 'ufs', target_models: ['example-board'], platform: 'example-board', file: 'board.img.xz',
    url: first.url.replace(first.file, 'board.img.xz'), artifact_fingerprint: '3'.repeat(64) });
  t.mock.method(globalThis, 'fetch', async () => Response.json(d));
  assert.deepEqual(await (await invoke('devel', '?architecture=arm64')).json(), d);
  d.artifacts.reverse();
  assert.equal((await invoke('devel', '?architecture=arm64')).status, 502);
});
