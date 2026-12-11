import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://omeir.dev',
  output: 'static',
  build: { inlineStylesheets: 'auto' },
});
