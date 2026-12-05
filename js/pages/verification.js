import { getAllSnapshots, getSnapshot, saveReport } from '../core/db.js';
import { verifySnapshot } from '../core/verification.js';
import { downloadCSV } from '../core/downloads.js';
import { filePath, validateFiles, escapeHTML } from '../core/file-utils.js';
import { notify, statusPill } from '../app.js';
const $ = selector => document.querySelector(selector);
const baselineSelect = $('#baseline-select'), filesInput = $('#current-files'), folderInput = $('#current-folder');
let currentFiles = [], latestReport = null;
function updateSelection() { $('#current-selection').textContent = currentFiles.length ? `${currentFiles.length} files selected · ${currentFiles.slice(0, 3).map(filePath).join(', ')}${currentFiles.length > 3 ? ', …' : ''}` : 'No current files selected.'; $('#run-verification').disabled = !baselineSelect.value || !currentFiles.length; }
async function loadSnapshots() {
  const snapshots = await getAllSnapshots(); baselineSelect.replaceChildren();
  if (!snapshots.length) { baselineSelect.innerHTML = '<option value="">No snapshots available — create one first</option>'; }
  else snapshots.forEach(snapshot => { const option = document.createElement('option'); option.value = snapshot.id; option.textContent = `${snapshot.name} (${snapshot.files.length} files)`; baselineSelect.append(option); });
  updateSelection();
}
function stageFiles(files) { try { currentFiles = validateFiles(Array.from(files)); latestReport = null; updateSelection(); } catch (error) { notify(error.message, 'error'); } }
$('#choose-current-files').addEventListener('click', () => filesInput.click());
$('#choose-current-folder').addEventListener('click', () => folderInput.click());
filesInput.addEventListener('change', () => { if (filesInput.files.length) stageFiles(filesInput.files); filesInput.value = ''; });
folderInput.addEventListener('change', () => { if (folderInput.files.length) stageFiles(folderInput.files); folderInput.value = ''; });
baselineSelect.addEventListener('change', updateSelection);
$('#run-verification').addEventListener('click', async () => {
  const button = $('#run-verification'); button.disabled = true; button.textContent = 'Verifying…';
  try {
    const snapshot = await getSnapshot(baselineSelect.value); if (!snapshot) throw new Error('The selected baseline no longer exists. Refresh and choose another.');
    latestReport = await verifySnapshot(snapshot, currentFiles, (done, total, path) => { $('#verify-progress').textContent = `Hashing ${done}/${total}: ${path}`; });
    await saveReport(latestReport);
    const counts = latestReport.counts;
    $('#verification-summary').textContent = `${latestReport.results.length} paths checked against “${snapshot.name}” on ${new Date(latestReport.verifiedAt).toLocaleString()}.`;
    $('#result-counts').innerHTML = Object.entries(counts).map(([status, count]) => `<div class="rounded border border-light-outline-variant p-3"><p class="text-xs text-light-on-surface-variant">${status[0].toUpperCase() + status.slice(1)}</p><p class="font-headline text-xl">${count}</p></div>`).join('');
    const tbody = $('#verification-results'); tbody.replaceChildren();
    latestReport.results.forEach(result => {
      const tr = document.createElement('tr'); tr.className = 'border-b align-top';
      tr.innerHTML = `<td class="p-3 break-all">${escapeHTML(result.path)}</td><td class="p-3">${statusPill(result.status)}</td><td class="p-3 font-mono text-xs break-all">${result.originalHash || '—'}</td><td class="p-3 font-mono text-xs break-all">${result.currentHash || '—'}</td>`;
      tbody.append(tr);
    });
    $('#verify-progress').textContent = 'Completed. Report saved to Reports.';
    notify('Verification completed and report saved.', 'success');
  } catch (error) { notify(error.message, 'error'); $('#verify-progress').textContent = ''; }
  finally { button.disabled = !baselineSelect.value || !currentFiles.length; button.textContent = 'Verify files'; }
});
await loadSnapshots();
