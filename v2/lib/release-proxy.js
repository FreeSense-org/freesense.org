// Copyright (c) 2026 The FreeSense Project. SPDX-License-Identifier: Apache-2.0
import { releaseArchitecture } from './release-document.js';

function reply(body, status, source, cache, validators) {
  const headers = new Headers({
    'Cache-Control': cache, 'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff', 'X-FreeSense-Release-Source': source,
  });
  for (const key of ['ETag', 'Last-Modified']) {
    const value = validators?.get(key);
    if (value) headers.set(key, value);
  }
  return new Response(body, { status, headers });
}

const ttl = 'public, max-age=60, must-revalidate';
function failure(status, source, error) {
  return reply(JSON.stringify({ error }) + '\n', status, source, status === 404 ? ttl : 'no-store');
}

export function createReleaseHandler(channel) {
  if (!['stable', 'devel'].includes(channel)) throw new TypeError('unsupported release channel');
  return async ({ request }) => {
    if (!['GET', 'HEAD'].includes(request.method)) {
      return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
    }
    const arch = new URL(request.url).searchParams.get('architecture') || 'amd64';
    if (!['amd64', 'arm64'].includes(arch)) return failure(400, 'invalid', 'unsupported architecture');
    const suffix = arch === 'arm64' ? '.arm64.json' : '.json';
    const unavailable = () => failure(502, 'unavailable', 'canonical release document is unavailable');
    let response, body;
    try {
      response = await fetch('https://pkg.freesense.org/v1/releases/' + channel + suffix, {
        headers: { Accept: 'application/json', 'User-Agent': 'FreeSense-website/1' },
      });
      if (response.status === 404) return failure(404, 'not-published', channel + ' release is not published');
      if (!response.ok) return unavailable();
      body = await response.text();
    } catch {
      return unavailable();
    }
    let declared;
    try {
      declared = releaseArchitecture(JSON.parse(body), channel);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
    }
    if (!declared) return failure(502, 'invalid', 'canonical release document is invalid');
    if (declared !== arch) return failure(502, 'invalid', 'canonical release architecture is invalid');
    return reply(request.method === 'HEAD' ? null : body, 200, 'canonical', ttl + ', stale-if-error=300', response.headers);
  };
}
