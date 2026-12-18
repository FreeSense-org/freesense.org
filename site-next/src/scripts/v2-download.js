// FreeSense 2.0 Development download. It stores no build: it reads /releases/2.0-devel.json, the newest build the builder
// published (installer ISO and cloud images), and lists its files with their SHA-256.
import $ from 'jquery';
import { escapeHtml, fileSize } from './lib.js';

const FORMATS = { raw: 'Raw disk', qcow2: 'QCOW2', vmdk: 'VMDK' };
const FILESYSTEMS = { ufs: 'UFS', zfs: 'ZFS' };

function buildDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }).format(date)} UTC`;
}

function row(file, label, detail) {
  return `<li class="v2-file">
    <div class="v2-file-main">
      <a class="v2-file-link" href="${escapeHtml(file.url)}" download>${escapeHtml(label)}</a>
      <span class="v2-file-meta">${escapeHtml(detail)} &middot; ${escapeHtml(fileSize(file.size))}</span>
    </div>
    <code class="v2-sha" title="SHA-256">${escapeHtml(file.sha256)}</code>
  </li>`;
}

function markup(build) {
  const installer = build.files.find((file) => file.kind === 'installer');
  const cloud = build.files.filter((file) => file.kind === 'cloud');
  const groups = Object.entries(FILESYSTEMS).map(([key, name]) => {
    const files = cloud.filter((file) => file.filesystem === key)
      .sort((a, b) => Object.keys(FORMATS).indexOf(a.format) - Object.keys(FORMATS).indexOf(b.format));
    if (!files.length) return '';
    return `<h4 class="v2-group">Cloud image, ${name}</h4><ul class="v2-files">${files.map((file) =>
      row(file, `${name} · ${FORMATS[file.format] ?? file.format}`, `${file.file}, xz-compressed`)).join('')}</ul>`;
  }).join('');
  return `<div class="v2-build">
    <div class="v2-build-head">
      <div>
        <span class="picker-kicker">Newest build &middot; amd64</span>
        <h3 class="v2-build-id">${escapeHtml(build.build_id)}</h3>
        <p class="v2-build-date">Published ${escapeHtml(buildDate(build.published_at))}</p>
      </div>
      <div class="v2-build-links">
        <a class="btn-pill btn-grad" href="${escapeHtml(installer.url)}" download>Download the installer ISO</a>
        <a class="btn-pill btn-ghost" href="${escapeHtml(build.changes_url)}">What changed</a>
      </div>
    </div>
    <h4 class="v2-group">Installer</h4>
    <ul class="v2-files">${row(installer, 'Installer ISO', `${installer.file}, UEFI and BIOS`)}</ul>
    ${groups}
    <p class="v2-verify">Check a download with <code>sha256sum</code> against the value shown, or against
      <a href="${escapeHtml(build.checksums_url)}">SHA256SUMS</a> of this build.</p>
  </div>`;
}

function waiting(message) {
  return `<p class="not-available">${message}</p>`;
}

const $target = $('#v2-download');
if ($target.length) {
  $.ajax({ url: '/releases/2.0-devel.json', dataType: 'json', cache: false, timeout: 15000 })
    .then((build) => {
      if (build?.schema !== 'freesense.v2-latest/v1' || !Array.isArray(build.files)
          || !build.files.some((file) => file.kind === 'installer')) throw new Error('invalid');
      $target.html(markup(build));
    })
    .catch((error) => {
      $target.html(error?.status === 404
        ? waiting('The first automatic 2.0 build is on its way. This page shows it as soon as it is published.')
        : waiting('The 2.0 build list could not be read just now. Please try again in a few minutes.'));
    });
}
