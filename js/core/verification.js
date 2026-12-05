import { sha256 } from './hash.js';
import { filePath, validateFiles } from './file-utils.js';
export async function verifySnapshot(snapshot, currentFiles, onProgress = () => {}) {
  validateFiles(currentFiles);
  const current = new Map(currentFiles.map(file => [filePath(file), file]));
  const baseline = new Map(snapshot.files.map(file => [file.path, file]));
  const newFiles = [...current.keys()].filter(path => !baseline.has(path));
  const total = snapshot.files.length + newFiles.length;
  const results = [];
  let done = 0;
  for (const saved of snapshot.files) {
    const file = current.get(saved.path);
    if (!file) {
      results.push({ path: saved.path, name: saved.name, status: 'missing', originalHash: saved.sha256, currentHash: null, originalSize: saved.size, currentSize: null });
    } else {
      const hash = await sha256(file);
      results.push({ path: saved.path, name: saved.name, status: hash === saved.sha256 ? 'unchanged' : 'modified', originalHash: saved.sha256, currentHash: hash, originalSize: saved.size, currentSize: file.size });
    }
    onProgress(++done, total, saved.path);
  }
  for (const path of newFiles) {
    const file = current.get(path);
    results.push({ path, name: file.name, status: 'new', originalHash: null, currentHash: await sha256(file), originalSize: null, currentSize: file.size });
    onProgress(++done, total, path);
  }
  const counts = results.reduce((acc, result) => { acc[result.status]++; return acc; }, { unchanged: 0, modified: 0, missing: 0, new: 0 });
  return { id: globalThis.crypto.randomUUID(), snapshotId: snapshot.id, snapshotName: snapshot.name, verifiedAt: new Date().toISOString(), results, counts, resultCount: results.length };
}
