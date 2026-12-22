import { defineConfig } from 'astro/config';

// The site is served from https://giordanesci.github.io/Website/
// With a custom domain: change `site` and set `base` to '/'.
export default defineConfig({
  site: 'https://giordanesci.github.io',
  base: process.env.BASE_PATH ?? '/Website',
  trailingSlash: 'always',
});
