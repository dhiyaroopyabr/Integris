const DB_NAME = 'integris-local';
const DB_VERSION = 2;
let dbPromise;

function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('snapshots')) {
        const store = db.createObjectStore('snapshots', { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt');
      }
      if (!db.objectStoreNames.contains('reports')) {
        const store = db.createObjectStore('reports', { keyPath: 'id' });
        store.createIndex('verifiedAt', 'verifiedAt');
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => { db.close(); dbPromise = null; };
      resolve(db);
    };
    request.onerror = () => { dbPromise = null; reject(request.error); };
    request.onblocked = () => { dbPromise = null; reject(new Error('Database upgrade is blocked. Close older INTEGRIS tabs and reload.')); };
  });
  return dbPromise;
}
function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
function transactionDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('Database transaction aborted.'));
  });
}
export async function getAllSnapshots() {
  const db = await openDB();
  const values = await requestResult(db.transaction('snapshots', 'readonly').objectStore('snapshots').getAll());
  return values.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}
export async function getSnapshot(id) {
  const db = await openDB();
  return (await requestResult(db.transaction('snapshots', 'readonly').objectStore('snapshots').get(id))) || null;
}
export async function saveSnapshot(snapshot) {
  const db = await openDB();
  const tx = db.transaction('snapshots', 'readwrite');
  tx.objectStore('snapshots').put(snapshot);
  await transactionDone(tx);
  return snapshot;
}
export async function deleteSnapshot(id) {
  const db = await openDB();
  const tx = db.transaction('snapshots', 'readwrite');
  tx.objectStore('snapshots').delete(id);
  await transactionDone(tx);
}
export async function getAllReports() {
  const db = await openDB();
  const values = await requestResult(db.transaction('reports', 'readonly').objectStore('reports').getAll());
  return values.sort((a, b) => new Date(b.verifiedAt) - new Date(a.verifiedAt));
}
export async function getReport(id) {
  const db = await openDB();
  return (await requestResult(db.transaction('reports', 'readonly').objectStore('reports').get(id))) || null;
}
export async function saveReport(report) {
  const db = await openDB();
  const tx = db.transaction('reports', 'readwrite');
  tx.objectStore('reports').put(report);
  await transactionDone(tx);
  return report;
}
export async function deleteReport(id) {
  const db = await openDB();
  const tx = db.transaction('reports', 'readwrite');
  tx.objectStore('reports').delete(id);
  await transactionDone(tx);
}
export async function clearReports() {
  const db = await openDB();
  const tx = db.transaction('reports', 'readwrite');
  tx.objectStore('reports').clear();
  await transactionDone(tx);
}
