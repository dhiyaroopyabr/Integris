# INTEGRIS -- Browser-only File Integrity Checker

INTEGRIS creates SHA-256 baselines for files and later compares a selected current file set against a saved baseline. All file hashing happens in the browser. There is no backend and no file upload.

## Tech stack

- HTML, CSS, Tailwind CSS utility classes (loaded from the Tailwind CDN in the design shell)
- Vanilla JavaScript ES modules
- Vite + npm for the development server and production build
- Web Crypto API (`crypto.subtle`) for SHA-256
- IndexedDB for snapshots and verification history

## Requirements

- Node.js 18+ and npm
- A modern browser with Web Crypto and IndexedDB support
- Internet connection to load the current Tailwind CDN and Google Fonts used by the supplied visual theme. The file hashing and IndexedDB features themselves run locally.

## Run locally

```bash
npm install
npm run dev
```

Open the localhost URL printed by Vite (normally `http://127.0.0.1:5173/`).

## Production build

```bash
npm run build
npm run preview
```

The production output is written to `dist/`.

## Workflow

1. Open **File Workspace** and choose files or, preferably, the complete folder.
2. Give the baseline a name and create a snapshot. INTEGRIS hashes each selected file and stores its relative path, metadata and SHA-256 digest in IndexedDB.
3. Open **Integrity Verification**, select the baseline, then select the complete current folder (or the same file set with matching relative paths).
4. Run verification. Each baseline path is reported as unchanged, modified or missing; current paths absent from the baseline are reported as new.
5. Open **Reports** to inspect saved verification runs and export CSV or JSON.
6. Open **Snapshots** to inspect fingerprints, export a JSON backup, import a backup or delete a baseline.

## Important behavior and limitations

- For meaningful folder comparisons, select the same parent folder on both snapshot and verification. Relative paths are part of file identity. Selecting only a subset will cause unselected baseline files to be marked **Missing**.
- Snapshots store hashes and metadata, **not original file contents**. INTEGRIS can detect that a file changed but cannot reconstruct a line-by-line diff from an old snapshot. This is deliberate: it avoids retaining copies of user files.
- SHA-256 verifies content equality against a baseline; it does not detect malware or prove that a file is safe.
- IndexedDB data is local to this browser profile and may be cleared by browser settings. Export JSON backups to preserve snapshots.
- `file.arrayBuffer()` reads each selected file into memory for hashing. Very large files can require substantial memory.
- A browser-only app cannot reliably read arbitrary filesystem paths or monitor files in the background. Users must explicitly select the files/folder for each run.
- Tailwind CSS and the supplied fonts currently load from CDNs; a network connection is needed for the intended styling. Core hashing and local persistence do not send files to a server.

## Data model

- `snapshots`: baseline metadata and per-file `{ path, name, size, type, lastModified, sha256 }` records.
- `reports`: completed verification runs, result counts and per-file baseline/current hashes.

No sample snapshots, demo file rows, fabricated metrics or placeholder verification results are seeded into the database or displayed as real data.
