import { defineConfig } from 'vite';
import { resolve } from 'path';

// Builds the Devvit serverless backend into dist/server/index.cjs.
export default defineConfig({
  ssr: { noExternal: true },
  build: {
    outDir: resolve(__dirname, 'dist/server'),
    emptyOutDir: true,
    ssr: true,
    rollupOptions: {
      input: resolve(__dirname, 'src/server/index.ts'),
      output: {
        format: 'cjs',
        entryFileNames: 'index.cjs',
        inlineDynamicImports: true,
      },
    },
    target: 'node20',
  },
});
