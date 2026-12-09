// @ts-check
import { defineConfig } from 'astro/config';

/**
 * Deployment settings
 * -------------------
 * SITE_URL  – the public origin of the website, e.g. https://aimlab-hufs.github.io
 * BASE_PATH – the sub-path the site is served from, e.g. /aimlab-website
 *             (use "/" for a user/organization page or a custom domain)
 *
 * On GitHub Pages both values are filled in automatically by
 * .github/workflows/deploy.yml. You only need to touch this file if you
 * want to hard-code them.
 */
const site = process.env.SITE_URL || 'https://example.github.io';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
