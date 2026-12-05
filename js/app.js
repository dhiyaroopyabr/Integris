let toastTimer;
export function notify(message, type = 'info') {
  const toast = document.querySelector('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.dataset.type = type;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}
export function setBusy(button, busy, label) {
  if (!button) return;
  if (busy) { button.dataset.originalLabel = button.textContent; button.disabled = true; button.textContent = label; }
  else { button.disabled = false; button.textContent = button.dataset.originalLabel || label; }
}
export function statusPill(status) {
  const labels = { unchanged: 'Unchanged', modified: 'Modified', missing: 'Missing', new: 'New file' };
  return `<span class="status-pill status-${status}">${labels[status] || status}</span>`;
}
export function dateLabel(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Unknown date' : date.toLocaleString();
}
