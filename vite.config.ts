import { defineConfig } from 'vite';
import pkg from './package.json';

const [major = 2, minor = 2, patch = 0] = pkg.version.split('-')[0].split('.').map(Number);
const buildCode = major * 10000 + minor * 100 + patch;

export default defineConfig({
  base: '/',
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __APP_BUILD__: JSON.stringify(buildCode)
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    target: 'es2020',
    chunkSizeWarningLimit: 550,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three/examples')) return 'three-addons';
          if (id.includes('node_modules/three')) return 'three';
          if (id.includes('/src/data/')) return 'chemistry-data';
        }
      }
    }
  }
});
