// @ts-check
import { defineConfig } from 'astro/config';

// Use the production origin for canonical links, the sitemap and share cards.
export default defineConfig({
  site: 'https://ahmedhamdan.pages.dev',
  // Local dev and preview stay on loopback only.
  server: { host: '127.0.0.1' },
});
