import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightThemeNova from 'starlight-theme-nova';
import { rehypeAudioLinks } from './src/plugins/rehype-audio-links.mjs';

const base = '/khmer-grammar-wiki';

export default defineConfig({
  site: 'https://chandraisloading.github.io',
  base,
  markdown: {
    rehypePlugins: [[rehypeAudioLinks, { base }]],
  },
  integrations: [
    starlight({
      title: 'Khmer Grammar Wiki',
      description: 'A free, open-source learning resource for Khmer language grammar.',
      plugins: [starlightThemeNova()],
      editLink: {
        baseUrl: 'https://github.com/chandraisloading/khmer-grammar-wiki/edit/main/',
      },
      components: {
        Footer: './src/components/Footer.astro',
      },
      head: [
        {
          tag: 'script',
          attrs: { src: `${base}/scripts/audio-player.js`, defer: true },
        },
      ],
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/chandraisloading/khmer-grammar-wiki',
        },
      ],
      customCss: [
        '@fontsource/noto-sans-khmer/400.css',
        '@fontsource/noto-sans-khmer/600.css',
        '@fontsource/noto-sans-khmer/700.css',
        './src/styles/custom.css',
      ],
      sidebar: [
        {
          label: 'Getting Started',
          autogenerate: { directory: 'getting-started' },
        },
        {
          label: 'Sentence Structure',
          autogenerate: { directory: 'sentence-structure' },
        },
        {
          label: 'Verbs & Aspect',
          autogenerate: { directory: 'verbs-and-aspect' },
        },
        {
          label: 'Particles',
          autogenerate: { directory: 'particles' },
        },
        {
          label: 'Nouns & Classifiers',
          autogenerate: { directory: 'nouns-and-classifiers' },
        },
        {
          label: 'Conjunctions',
          autogenerate: { directory: 'conjunctions' },
        },
        {
          label: 'Conversational Phrases',
          autogenerate: { directory: 'phrases' },
        },
        {
          label: 'Reference',
          autogenerate: { directory: 'reference' },
        },
        {
          label: 'Source Code & Feedback',
          slug: 'contributing',
        },
      ],
    }),
  ],
});
