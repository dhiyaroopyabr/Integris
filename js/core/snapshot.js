import { sha256 } from './hash.js';
import { fileInfo, validateFiles } from './file-utils.js';
import { saveSnapshot } from './db.js';
export async function createSnapshot(name, files, onProgress = () => {}) {
  validateFiles(files);
  const entries = [];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    entries.push({ ...fileInfo(file), sha256: await sha256(file) });
    onProgress(i + 1, files.length, file.name);
  }
  const snapshot = {
    id: globalThis.crypto.randomUUID(),
    name: name.trim() || `Snapshot ${new Date().toLocaleString()}`,
    createdAt: new Date().toISOString(),
    fileCount: entries.length,
    totalSize: entries.reduce((sum, file) => sum + file.size, 0),
    files: entries,
    schemaVersion: 1,
    algorithm: 'SHA-256'
  };
  await saveSnapshot(snapshot);
  return snapshot;
}
