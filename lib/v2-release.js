// FreeSense 2.0 Development: the newest published build, read from the pointer the builder writes after every published
// build (freesense-builder scripts/ci/publish.py, schema freesense.v2-latest/v1). Served as /releases/2.0-devel.json.
// The website keeps no copy: a new build appears without a rebuild. Only a coherent document is passed on.
const SCHEMA = 'freesense.v2-latest/v1';
const LATEST_URL = 'https://downloads.freesense.org/v2/releases/devel/latest.json';
const BUILD_ID = /^2\.[0-9]+\.[0-9]+-dev\.[0-9]{8}\.[0-9]+$/;
const SHA = /^[0-9a-f]{40}$/;
const SHA256 = /^[0-9a-f]{64}$/;
const FILE = /^FreeSense-[A-Za-z0-9.-]+$/;
const REPOSITORIES = ['freesense', 'freesense-system-ports', 'freesense-packages', 'freesense-builder'];
const CLOUD_FORMATS = new Set(['raw', 'qcow2', 'vmdk']);
const FILESYSTEMS = new Set(['ufs', 'zfs']);

function validFile(file, base) {
  if (file === null || typeof file !== 'object' || typeof file.file !== 'string' || !FILE.test(file.file)
      || file.url !== base + file.file || !SHA256.test(file.sha256)
      || !Number.isInteger(file.size) || file.size <= 0) return false;
  if (file.kind === 'installer') return file.format === 'iso' && file.file.endsWith('-amd64.iso');
  return file.kind === 'cloud' && FILESYSTEMS.has(file.filesystem) && CLOUD_FORMATS.has(file.format)
    && file.compression === 'xz' && file.file.endsWith(`-amd64-${file.filesystem}.${file.format}.xz`);
}

function validLatest(value) {
  if (value === null || typeof value !== 'object' || value.schema !== SCHEMA
      || typeof value.build_id !== 'string' || !BUILD_ID.test(value.build_id)
      || typeof value.line !== 'string' || !value.build_id.startsWith(`${value.line}.`)
      || value.architecture !== 'amd64' || value.support_tier !== 'development' || value.experimental !== true
      || typeof value.published_at !== 'string' || Number.isNaN(Date.parse(value.published_at))) return false;
  const base = `https://downloads.freesense.org/v2/releases/devel/${value.build_id}/`;
  if (value.url !== base || value.checksums_url !== `${base}SHA256SUMS`
      || value.changes_url !== `${base}CHANGES.md` || value.manifest_url !== `${base}manifest.json`) return false;
  const files = value.files;
  if (!Array.isArray(files) || files.length < 1 || files.length > 12 || files[0]?.kind !== 'installer'
      || !files.every((file) => validFile(file, base))
      || files.filter((file) => file.kind === 'installer').length !== 1
      || new Set(files.map((file) => file.file)).size !== files.length) return false;
  const sources = value.sources;
  return sources !== null && typeof sources === 'object'
    && REPOSITORIES.every((name) => typeof sources[name] === 'string' && SHA.test(sources[name]));
}

function errorResponse(status, source, message) {
  return new Response(`${JSON.stringify({ error: message })}\n`, {
    status,
    headers: {
      'Cache-Control': status === 404 ? 'public, max-age=60, must-revalidate' : 'no-store',
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'X-FreeSense-Release-Source': source,
    },
  });
}

async function onRequest(context) {
  if (context.request.method !== 'GET' && context.request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  try {
    const upstream = await fetch(LATEST_URL, {
      headers: { Accept: 'application/json', 'User-Agent': 'FreeSense-website/1' },
    });
    if (upstream.status === 404) return errorResponse(404, 'not-published', '2.0 development build is not published');
    if (!upstream.ok) return errorResponse(502, 'unavailable', 'canonical 2.0 document is unavailable');
    const body = await upstream.text();
    let latest;
    try {
      latest = JSON.parse(body);
    } catch {
      return errorResponse(502, 'invalid', 'canonical 2.0 document is invalid');
    }
    if (!validLatest(latest)) return errorResponse(502, 'invalid', 'canonical 2.0 document is invalid');
    const headers = new Headers({
      'Cache-Control': 'public, max-age=60, must-revalidate, stale-if-error=300',
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'X-FreeSense-Release-Source': 'canonical',
    });
    for (const name of ['ETag', 'Last-Modified']) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }
    return new Response(context.request.method === 'HEAD' ? null : body, { headers });
  } catch {
    return errorResponse(502, 'unavailable', 'canonical 2.0 document is unavailable');
  }
}

export { LATEST_URL, SCHEMA, onRequest, validLatest };
