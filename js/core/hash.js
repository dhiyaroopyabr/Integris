// Uses the browser's native Web Crypto API. File bytes never leave this browser.
export async function sha256(file) {
  if (!globalThis.crypto?.subtle) throw new Error('Web Crypto is unavailable. Run INTEGRIS on localhost or HTTPS.');
  const bytes = await file.arrayBuffer();
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}
