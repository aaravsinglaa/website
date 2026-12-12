// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { existsSync } from 'node:fs';

/**
 * Warn (do not fail) when public/resume.pdf has not been added yet.
 * @type {import('astro').AstroIntegration}
 */
const resumeCheck = {
  name: 'resume-check',
  hooks: {
    'astro:build:start': ({ logger }) => {
      if (!existsSync('public/resume.pdf')) {
        logger.warn('public/resume.pdf is missing; the Resume links will 404 until it is added.');
      }
    },
  },
};

// Set SITE_URL in the deploy environment once the domain is known.
const site = process.env.SITE_URL ?? 'https://aaravsingla.com'; // TODO: confirm final domain

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [mdx(), sitemap(), resumeCheck],
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'vitesse-dark' },
      defaultColor: false,
    },
  },
});
