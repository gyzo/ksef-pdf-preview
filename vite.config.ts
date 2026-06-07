import { resolve } from 'path';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

// Biblioteka z dwoma wejściami:
//   .         → API (Angular i każdy kod JS/TS)
//   ./element → web component <ksef-pdf-preview> (drop-in dla HTML)
//
// Generator MF nie jest publikowany na npm, więc jest BUNDLOWANY do outputu
// (żadnych external) — wynik jest samowystarczalny, bez zależności runtime.
export default defineConfig({
  build: {
    target: 'es2022',
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    lib: {
      entry: {
        index: resolve(__dirname, 'src/index.ts'),
        element: resolve(__dirname, 'src/element.ts'),
      },
      formats: ['es'],
    },
    rollupOptions: {
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
      },
    },
  },
  plugins: [
    dts({
      include: ['src'],
      rollupTypes: false,
    }),
  ],
});
