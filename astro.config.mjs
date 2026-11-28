// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Hosted on GitHub Pages with the custom domain set in public/CNAME.
export default defineConfig({
  site: 'https://gdgcloudmilano.it',
  integrations: [sitemap()],
});
