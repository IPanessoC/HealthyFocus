import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  base: './',
  build: {
    manifest: 'asset-manifest.json',
    rolldownOptions: {
      input: {
        app: fileURLToPath(new URL('./index.html', import.meta.url)),
        prototipoUx: fileURLToPath(new URL('./prototipo-ux.html', import.meta.url)),
      },
    },
  },
});
