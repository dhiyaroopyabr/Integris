import { getAllSnapshots, deleteSnapshot, saveSnapshot } from '../core/db.js';
import { downloadJSON, validateSnapshotJSON } from '../core/downloads.js';
import { formatBytes, escapeHTML } from '../core/file-utils.js';
import { dateLabel, notify } from '../app.js';
const $ = selector => document.querySelector(selector);
const listHost = $('#snapshot-list'), detailHost = $('#snapshot-detail');
let snapshots = [], selectedId = new URLSearchParams(location.search).get('selected');
function renderDetail(snapshot) {
  if (!snapshot) { detailHost.innerHTML = '<p class="text-sm text-light-on-surface-variant">Select a snapshot to inspect its file fingerprints.</p>'; return; }
  detailHost.innerHTML = `<div class="flex flex-wrap justify-between gap-3"><div><h2 class="font-headline text-headline-md">${escapeHTML(snapshot.name)}</h2><p class="text-xs text-light-on-surface-variant mt-1">${dateLabel(snapshot.createdAt)} · ${snapshot.files.length} files · ${formatBytes(snapshot.totalSize || 0)}</p></div><div class="flex gap-2"><button id="export-selected" class="text-sm underline text-light-primary">Export JSON</button><button id="delete-selected" class="text-sm text-light-error underline">Delete</button></div></div><div class="mt-5 overflow-x-auto"><table class="w-full text-left text-sm"><thead><tr class="border-b"><th class="py-2">Path</th><th class="py-2">Size</th><th class="py-2">SHA-256</th></tr></thead><tbody>${snapshot.files.map(file => `<tr class="border-b"><td class="py-3 pr-3 break-all">${escapeHTML(file.path)}</td><td class="py-3 pr-3 whitespace-nowrap">${formatBytes(file.size)}</td><td class="py-3 font-mono text-xs break-all">${file.sha256}</td></tr>`).join('')}</tbody></table></div>`;
  $('#export-selected').addEventListener('click', () => downloadJSON(snapshot, `${safeName(snapshot.name)}.integris.json`));
  $('#delete-selected').addEventListener('click', async () => { if (confirm(`Delete snapshot “${snapshot.name}”?`)) { await deleteSnapshot(snapshot.id); selectedId = null; notify('Snapshot deleted.'); await render(); } });
}
function safeName(value) { return value.replace(/[^a-z0-9_-]+/gi, '_').slice(0, 80) || 'snapshot'; }
async function render() {
  snapshots = await getAllSnapshots();
  const query = $('#snapshot-search').value.trim().toLowerCase();
  const filtered = snapshots.filter(snapshot => snapshot.name.toLowerCase().includes(query));
  listHost.replaceChildren();
  if (!filtered.length) listHost.innerHTML = '<p class="p-gutter-lg text-sm text-light-on-surface-variant">No snapshots found. Create one in File Workspace or import a backup.</p>';
  filtered.forEach(snapshot => {
    const button = document.createElement('button'); button.type = 'button'; button.className = `w-full text-left p-gutter-lg hover:bg-light-surface-container-high ${snapshot.id === selectedId ? 'bg-light-surface-container-high' : ''}`;
    button.innerHTML = `<p class="font-medium break-words">${escapeHTML(snapshot.name)}</p><p class="text-xs text-light-on-surface-variant mt-1">${snapshot.files.length} files · ${dateLabel(snapshot.createdAt)}</p>`;
    button.addEventListener('click', () => { selectedId = snapshot.id; renderDetail(snapshot); render(); });
    listHost.append(button);
  });
  if (!filtered.some(snapshot => snapshot.id === selectedId)) selectedId = filtered[0]?.id || null;
  renderDetail(filtered.find(snapshot => snapshot.id === selectedId) || null);
}
$('#snapshot-search').addEventListener('input', render);
$('#import-trigger').addEventListener('click', () => $('#import-file').click());
$('#import-file').addEventListener('change', async event => {
  const file = event.target.files[0]; if (!file) return;
  try {
    const data = validateSnapshotJSON(JSON.parse(await file.text()));
    const imported = { ...data, id: crypto.randomUUID(), importedAt: new Date().toISOString() };
    await saveSnapshot(imported); selectedId = imported.id; notify('Snapshot imported successfully.', 'success'); await render();
  } catch (error) { notify(error.message || 'Could not import this snapshot.', 'error'); }
  finally { event.target.value = ''; }
});
await render();
