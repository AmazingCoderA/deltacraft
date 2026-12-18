import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Delta Chat / webxdc build: same engine, smaller 64×64 world, fixed 9-slot
// hotbar and no inventory overlay. Output is a single HTML file.
export default defineConfig({
  base: './',
  define: {
    __MINI__: 'true',
  },
  plugins: [viteSingleFile()],
  build: {
    outDir: 'dist-mini',
    emptyOutDir: true,
    target: 'es2020',
    cssCodeSplit: false,
    assetsInlineLimit: 100000000,
    chunkSizeWarningLimit: 5000,
  },
  server: {
    host: '127.0.0.1',
  },
});
