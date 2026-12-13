// @ts-check
import { defineConfig } from 'astro/config';
import vue from '@astrojs/vue';

export default defineConfig({
  site: 'https://clementthenard.fr',
  integrations: [vue()],
  build: { format: 'directory' },
  devToolbar: { enabled: false },
});
