import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath } from 'node:url';
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [vue()],
  build: {
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: () => 'ashvin-ui-vue.js' },
    rollupOptions: { external: ['vue', '@ashvin-ui/core', '@ashvin-ui/icons'] },
    emptyOutDir: true
  }
});
