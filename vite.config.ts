import { defineConfig } from 'vite';
import pkg from './package.json';

const [major = 2, minor = 1, patch = 0] = pkg.version.split('-')[0].split('.').map(Number);
const buildCode = major * 10000 + minor * 100 + patch;

export default defineConfig({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __APP_BUILD__: JSON.stringify(buildCode)
  },
  build: {
    outDir: 'www',
    emptyOutDir: true,
    sourcemap: false,
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three']
        }
      }
    }
  }
});
