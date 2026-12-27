import { defineConfig } from 'vite';

// base './' makes the build work both on GitHub Pages (subfolder) and on any static host.
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    outDir: 'docs',
    emptyOutDir: true,
    chunkSizeWarningLimit: 2000,
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
  },
});
