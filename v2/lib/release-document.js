// Copyright (c) 2026 The FreeSense Project. SPDX-License-Identifier: Apache-2.0
import { validChanges, validNotes } from './release-notes.js';

const digest = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const positive = value => Number.isInteger(value) && value > 0;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const inList = (value, ...options) => options.includes(value);
const gib = 1024 ** 3;

function matchesId({ release_id: id, version, generation }, channel) {
  if (typeof id !== 'string') return false;
  if (channel === 'stable') return id === version;
  if (id === version + '-g' + generation) return true;
  const prefix = version + '-dev.';
  const [date, build, ...extra] = id.slice(prefix.length).split('.');
  return id.startsWith(prefix) && /^\d{8}$/.test(date) && build === String(generation) && extra.length === 0;
}

function isoDocument(doc, url) {
  return digest(doc.fingerprint) && digest(doc.sha256) && positive(doc.size) &&
    typeof doc.iso === 'string' && /^FreeSense-[A-Za-z0-9.-]+-amd64\.iso$/.test(doc.iso) &&
    doc.url === url + doc.iso && doc.marker_url === `https://pkg.freesense.org/v1/artifacts/iso/${doc.fingerprint}/complete.json`;
}

function artifactFile(artifact, url) {
  return object(artifact) && typeof artifact.file === 'string' && artifact.url === url + artifact.file &&
    positive(artifact.size) && digest(artifact.sha256) && typeof artifact.marker_url === 'string';
}

function imageBundle(doc, arch, schema, url) {
  const count = doc.artifacts.length;
  if (!inList(count, 1, 3, 5)) return false;
  if (schema === 3 && !(typeof doc.platform === 'string' && Array.isArray(doc.firmware) && object(doc.capabilities))) return false;
  if (count === 1 && !(schema === 3 && doc.capabilities.cloud_init === false)) return false;
  const pending = new Set(['installer:none:' + (arch === 'arm64' ? 'img' : 'iso')]);
  if (count >= 3) for (const format of ['qcow2', 'raw']) pending.add('cloud:ufs:' + format);
  if (count === 5) for (const format of ['qcow2', 'raw']) pending.add('cloud:zfs:' + format);
  for (const part of doc.artifacts) {
    if (!artifactFile(part, url) || !digest(part.build_fingerprint)) return false;
    if (!pending.delete([part.kind, part.filesystem ?? 'none', part.format].join(':'))) return false;
    if (part.kind === 'cloud' && (part.compression !== 'xz' ||
      part.virtual_size !== (part.filesystem === 'ufs' ? 16 : 32) * gib)) return false;
  }
  return pending.size === 0;
}

function targetBundle(parts, url) {
  if (parts[0]?.kind !== 'installer') return false;
  return parts.every(part => {
    if (!artifactFile(part, url) || !digest(part.artifact_fingerprint)) return false;
    if (!inList(part.kind, 'installer', 'cloud', 'appliance') || !inList(part.filesystem, null, 'ufs', 'zfs') ||
        !inList(part.format, 'iso', 'img', 'raw', 'qcow2') || !inList(part.compression, 'none', 'xz') ||
        !inList(part.partition_scheme, 'gpt', 'mbr') || !inList(part.hardware_verification, 'verified', 'unverified')) return false;
    if (typeof part.platform !== 'string' || !Array.isArray(part.target_models) || !Array.isArray(part.firmware) ||
        !object(part.boot_inputs) || !object(part.capabilities)) return false;
    return part.kind !== 'appliance' || (part.format === 'img' && part.filesystem === 'ufs' &&
      part.compression === 'xz' && part.partition_scheme === 'mbr' && part.target_models.length > 0);
  });
}

// Return the advertised architecture only after the public document is coherent.
export function releaseArchitecture(doc, channel) {
  const schema = ['freesense.download/v1', 'freesense.download/v2', 'freesense.download/v3', 'freesense.download/v4']
    .indexOf(doc?.schema_version) + 1;
  if (!schema || doc.channel !== channel || typeof doc.version !== 'string' || !/^\d+\.\d+\.\d+$/.test(doc.version) ||
      !positive(doc.generation) || !matchesId(doc, channel) || !digest(doc.system)) return null;
  if (doc.changes !== undefined && !validChanges(doc.changes)) return null;
  const url = `https://downloads.freesense.org/v1/releases/${channel}/${doc.release_id}/`;
  if (schema === 1) return isoDocument(doc, url) ? 'amd64' : null;
  if (!digest(doc.bundle_fingerprint) || typeof doc.published_at !== 'string' || !Array.isArray(doc.artifacts) ||
      doc.support_tier !== (channel === 'stable' ? 'supported' : 'development')) return null;
  if (doc.release_notes !== undefined && !validNotes(doc.release_notes)) return null;
  if (!['source', 'ports', 'os_definition', 'freebsd'].every(key =>
    typeof doc.provenance?.[key] === 'string' && /^[a-f0-9]{40}$/.test(doc.provenance[key]))) return null;
  const arch = schema === 2 ? 'amd64' : doc.architecture;
  if (!inList(arch, 'amd64', 'arm64') || (schema >= 3 && doc.package_arch !== (arch === 'amd64' ? 'amd64' : 'aarch64'))) return null;
  const valid = schema === 4 ? targetBundle(doc.artifacts, url) : imageBundle(doc, arch, schema, url);
  return valid ? arch : null;
}
