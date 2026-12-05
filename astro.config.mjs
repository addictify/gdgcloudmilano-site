// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

// Static site on Vercel. Only src/pages/api/apply.ts runs as a serverless function.
export default defineConfig({
  site: 'https://gdgcloudmilano.it',
  integrations: [sitemap()],
  adapter: vercel(),
});
