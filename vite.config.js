import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const projectRoot = fileURLToPath(new URL('.', import.meta.url));
export default defineConfig({
  base: './',
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: resolve(projectRoot, 'index.html'),
        dashboard: resolve(projectRoot, 'pages/dashboard.html'),
        workspace: resolve(projectRoot, 'pages/workspace.html'),
        snapshots: resolve(projectRoot, 'pages/snapshots.html'),
        verification: resolve(projectRoot, 'pages/verification.html'),
        reports: resolve(projectRoot, 'pages/reports.html')
      }
    }
  }
});
