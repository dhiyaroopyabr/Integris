export function downloadJSON(data, filename) {
  downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), filename);
}
export function downloadCSV(rows, filename) {
  const cols = ['path', 'status', 'originalHash', 'currentHash', 'originalSize', 'currentSize'];
  const quote = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const csv = [cols.join(','), ...rows.map(row => cols.map(key => quote(row[key])).join(','))].join('\r\n');
  downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), filename);
}
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = filename;
  document.body.append(anchor); anchor.click(); anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
export function validateSnapshotJSON(data) {
  if (!data || data.schemaVersion !== 1 || typeof data.id !== 'string' || typeof data.name !== 'string' || !Array.isArray(data.files)) throw new Error('Invalid INTEGRIS snapshot JSON format.');
  const seen = new Set();
  for (const file of data.files) {
    if (!file || typeof file.path !== 'string' || !file.path || typeof file.name !== 'string' || !Number.isSafeInteger(file.size) || file.size < 0 || !/^[a-f0-9]{64}$/i.test(file.sha256)) throw new Error('Snapshot contains an invalid file record.');
    if (seen.has(file.path)) throw new Error(`Snapshot contains duplicate path: ${file.path}`);
    seen.add(file.path);
  }
  return data;
}
