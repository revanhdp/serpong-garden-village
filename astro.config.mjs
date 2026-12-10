// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  output: 'static',
  site: process.env.SITE_URL || undefined,
  vite: {
    plugins: [tailwindcss()]
  },

  integrations: [react(), ...(process.env.SITE_URL ? [sitemap()] : [])],
});
