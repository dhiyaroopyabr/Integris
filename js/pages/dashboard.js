import { getAllSnapshots, getAllReports } from '../core/db.js';
import { formatBytes, escapeHTML } from '../core/file-utils.js';
import { dateLabel } from '../app.js';
const $ = selector => document.querySelector(selector);
try {
  const [snapshots, reports] = await Promise.all([getAllSnapshots(), getAllReports()]);
  $('#metric-snapshots').textContent = snapshots.length;
  $('#metric-files').textContent = snapshots.reduce((sum, snapshot) => sum + snapshot.files.length, 0).toLocaleString();
  $('#metric-verifications').textContent = reports.length;
  $('#metric-last-verified').textContent = reports.length ? dateLabel(reports[0].verifiedAt) : 'Never';
  const host = $('#recent-snapshots'); host.replaceChildren();
  if (!snapshots.length) {
    host.innerHTML = '<p class="p-gutter-lg text-sm text-light-on-surface-variant">No snapshots yet. Create a baseline in File Workspace to get started.</p>';
  } else {
    snapshots.slice(0, 6).forEach(snapshot => {
      const row = document.createElement('div'); row.className = 'p-gutter-lg flex flex-wrap justify-between gap-2';
      row.innerHTML = `<div><p class="font-medium">${escapeHTML(snapshot.name)}</p><p class="text-xs text-light-on-surface-variant">${snapshot.files.length} files · ${formatBytes(snapshot.totalSize || 0)} · ${dateLabel(snapshot.createdAt)}</p></div><a class="text-light-primary underline text-sm" href="snapshots.html?selected=${encodeURIComponent(snapshot.id)}">Inspect</a>`;
      host.append(row);
    });
  }
} catch (error) { $('#recent-snapshots').textContent = error.message; }
