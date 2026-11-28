// Copyright (c) 2026 The FreeSense Project. SPDX-License-Identifier: Apache-2.0
const changeTypes = new Set(['security', 'fix', 'feature', 'ui', 'package', 'documentation', 'build', 'other']);
const revision = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const text = (value, min, max) => typeof value === 'string' && value.length >= min && value.length <= max;

export function validChanges(changes) {
  return Array.isArray(changes) && changes.length <= 50 && changes.every(change =>
    changeTypes.has(change?.type) && text(change.title, 1, 180) &&
    (change.scope === undefined || text(change.scope, 0, 80)));
}

function revisionChange(previous, current, changed) {
  return (previous === null || revision(previous)) && revision(current) &&
    changed === (previous !== null && previous !== current);
}

function packageDelta(packages) {
  if (typeof packages?.available !== 'boolean' || !packages.counts) return false;
  let reported = 0;
  let visible = 0;
  for (const kind of ['added', 'removed', 'updated']) {
    const rows = packages[kind];
    const count = packages.counts[kind];
    if (!Array.isArray(rows) || !Number.isInteger(count) || count > 100000 || count < rows.length) return false;
    for (const row of rows) {
      if (typeof row?.name !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9+_,.@~-]{0,127}$/.test(row.name)
          || !text(row.origin, 0, 180)) return false;
      const fields = kind === 'updated' ? ['from', 'to'] : ['version'];
      if (!fields.every(field => text(row[field], 1, 120))) return false;
    }
    reported += count;
    visible += rows.length;
  }
  return visible <= 200 && packages.truncated === (reported > visible);
}

export function validNotes(notes) {
  if (notes?.schema_version !== 'freesense.release-notes/v2' || !validChanges(notes.freesense)) return false;
  const freebsd = notes.platform?.freebsd;
  return (notes.baseline_release_id === null || text(notes.baseline_release_id, 1, 80))
    && freebsd != null
    && revisionChange(freebsd.from_commit, freebsd.to_commit, freebsd.changed)
    && revisionChange(freebsd.from_ports_commit, freebsd.to_ports_commit, freebsd.ports_changed)
    && packageDelta(notes.platform.packages);
}
