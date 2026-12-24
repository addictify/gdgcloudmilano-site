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
    // Fallback only: vercel.json holds the same redirects with their final destination
    // (trailing slash included), so an old URL reaches its new page in one hop.
    // Astro does not accept a trailing slash on a dynamic redirect destination.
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
  vite: {
    build: {
      // Page scripts are written as files under /_astro/, never as inline code: the Content Security
      // Policy in vercel.json refuses every inline script. Each file is cached for a year and shared by
      // the pages that use it. Other assets keep the default rule (inline below 4 kB).
      assetsInlineLimit: (filePath) => (filePath.endsWith('.js') ? false : undefined),
    },
  },
});
