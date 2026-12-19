import { defineConfig } from 'vite';
import { resolve } from 'path';

// Builds the Phaser WebView client into dist/client (served inside the Devvit Interactive Post).
export default defineConfig({
  root: 'src/client',
  publicDir: false,
  base: "./",
  build: {
    outDir: resolve(__dirname, 'dist/client'),
    emptyOutDir: true,
    rollupOptions: {
      input: resolve(__dirname, 'src/client/index.html'),
    },
  },
});
