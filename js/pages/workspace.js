import { createSnapshot } from '../core/snapshot.js';
import { formatBytes, filePath, validateFiles, escapeHTML } from '../core/file-utils.js';
import { notify } from '../app.js';
const $ = selector => document.querySelector(selector);
const filesInput = $('#files-input'), folderInput = $('#folder-input'), dropzone = $('#workspace-dropzone');
const selectedHost = $('#selected-files'), count = $('#file-count'), total = $('#selected-size'), createButton = $('#create-snapshot');
let selectedFiles = [];
function render() {
  count.textContent = `(${selectedFiles.length})`;
  total.textContent = formatBytes(selectedFiles.reduce((sum, file) => sum + file.size, 0));
  createButton.disabled = selectedFiles.length === 0;
  selectedHost.replaceChildren();
  if (!selectedFiles.length) { selectedHost.innerHTML = '<p class="p-gutter-lg text-sm text-light-on-surface-variant">No files selected. Choose files or a folder above.</p>'; return; }
  selectedFiles.forEach((file, index) => {
    const row = document.createElement('div'); row.className = 'p-gutter-md flex items-center justify-between gap-3';
    row.innerHTML = `<div class="min-w-0"><p class="text-sm font-medium break-all">${escapeHTML(filePath(file))}</p><p class="text-xs text-light-on-surface-variant">${formatBytes(file.size)} · ${escapeHTML(file.type || 'Unknown type')}</p></div><button class="text-sm text-light-error" type="button">Remove</button>`;
    row.querySelector('button').addEventListener('click', () => { selectedFiles.splice(index, 1); render(); });
    selectedHost.append(row);
  });
}
function setFiles(list) {
  try { selectedFiles = validateFiles(Array.from(list)); render(); }
  catch (error) { notify(error.message, 'error'); }
}
$('#browse-files').addEventListener('click', () => filesInput.click());
$('#browse-folder').addEventListener('click', () => folderInput.click());
filesInput.addEventListener('change', () => { if (filesInput.files.length) setFiles(filesInput.files); filesInput.value = ''; });
folderInput.addEventListener('change', () => { if (folderInput.files.length) setFiles(folderInput.files); folderInput.value = ''; });
$('#clear-files').addEventListener('click', () => { selectedFiles = []; render(); });
dropzone.addEventListener('dragover', event => { event.preventDefault(); dropzone.classList.add('drop-active'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drop-active'));
dropzone.addEventListener('drop', event => { event.preventDefault(); dropzone.classList.remove('drop-active'); if (event.dataTransfer.files.length) setFiles(event.dataTransfer.files); });
createButton.addEventListener('click', async () => {
  if (!selectedFiles.length) return;
  const original = createButton.textContent;
  createButton.disabled = true;
  try {
    const snapshot = await createSnapshot($('#snapshot-name').value, selectedFiles, (done, all, filename) => {
      createButton.textContent = `Hashing ${done}/${all}`;
      $('#hash-progress').textContent = `Fingerprinting ${filename}`;
    });
    notify(`Snapshot saved: ${snapshot.name} (${snapshot.fileCount} files).`, 'success');
    selectedFiles = []; $('#snapshot-name').value = ''; $('#hash-progress').textContent = 'Snapshot saved in this browser.'; render();
  } catch (error) { notify(error.message, 'error'); }
  finally { createButton.disabled = selectedFiles.length === 0; createButton.textContent = original; }
});
render();
