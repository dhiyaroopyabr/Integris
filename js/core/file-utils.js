export function filePath(file) {
  return (file.webkitRelativePath || file.name).replaceAll('\\', '/').replace(/^\.\//, '');
}
export function fileInfo(file) {
  return { path: filePath(file), name: file.name, size: file.size, type: file.type || 'Unknown', lastModified: file.lastModified };
}
export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let n = bytes / 1024, i = 0;
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  return `${n.toFixed(2)} ${units[i]}`;
}
export function validateFiles(files) {
  if (!files.length) throw new Error('Choose at least one file.');
  const seen = new Set();
  for (const file of files) {
    const path = filePath(file);
    if (seen.has(path)) throw new Error(`Duplicate file path detected: ${path}. Choose the parent folder to preserve relative paths.`);
    seen.add(path);
  }
  return files;
}
export function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
