// @ts-check
import { defineConfig, passthroughImageService } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

// Static site on Vercel. Only src/pages/api/apply.ts runs as a serverless function.
// Security headers and cache rules for static files are in vercel.json.
export default defineConfig({
  site: 'https://gdgcloudmilano.it',
  trailingSlash: 'always',
  // Old Italian routes, kept working after the rename to English paths.
  redirects: {
    '/eventi': '/events/',
    '/eventi/[slug]': '/events/[slug]',
    '/chi-siamo': '/about/',
  },
  integrations: [
    sitemap({
      // Form result pages are noindex (X-Robots-Tag in vercel.json).
      filter: (page) => !new URL(page).pathname.startsWith('/apply/'),
    }),
  ],
  adapter: vercel({
    // The endpoint waits for the team mail (10 s timeout) and finishes the
    // confirmation mail in the background with waitUntil.
    maxDuration: 30,
  }),
  // No astro:assets in use: the passthrough service keeps sharp out of the function bundle.
  image: { service: passthroughImageService() },
  security: {
    // On by default for on-demand routes; explicit because /api/apply relies on it
    // instead of its own Origin check. Cross-site form posts get a 403.
    checkOrigin: true,
  },
});
