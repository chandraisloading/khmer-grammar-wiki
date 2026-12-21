import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightThemeNova from 'starlight-theme-nova';
import { rehypeAudioLinks } from './src/plugins/rehype-audio-links.mjs';
import { rehypeResponsiveTables } from './src/plugins/rehype-responsive-tables.mjs';

const base = '/khmer-grammar-wiki';

export default defineConfig({
  site: 'https://chandraisloading.github.io',
  base,
  markdown: {
    rehypePlugins: [[rehypeAudioLinks, { base }], rehypeResponsiveTables],
  },
  integrations: [
    starlight({
      title: 'Khmer Grammar Wiki',
      description: 'A free, open-source learning resource for Khmer language grammar.',
      plugins: [starlightThemeNova()],
      pagination: false,
      editLink: {
        baseUrl: 'https://github.com/chandraisloading/khmer-grammar-wiki/edit/main/',
      },
      components: {
        Header: './src/components/Header.astro',
        PageTitle: './src/components/PageTitle.astro',
        Sidebar: './src/components/Sidebar.astro',
        TableOfContents: './src/components/TableOfContents.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
        SocialIcons: './src/components/SocialIcons.astro',
        MarkdownContent: './src/components/MarkdownContent.astro',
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
          items: [
            { label: 'Welcome!', link: '/' },
            { label: 'How to Use This Wiki', slug: 'getting-started/how-to-use' },
            { label: 'Grammar Index', slug: 'getting-started/grammar-index' },
          ],
        },
        {
          label: 'Sentence Basics & Word Order',
          collapsed: true,
          autogenerate: { directory: 'sentence-basics' },
        },
        {
          label: 'Questions',
          collapsed: true,
          autogenerate: { directory: 'questions' },
        },
        {
          label: 'Verbs, Aspect & Time',
          collapsed: true,
          autogenerate: { directory: 'verbs-and-aspect' },
        },
        {
          label: 'Conjunctions & Sequence',
          collapsed: true,
          autogenerate: { directory: 'conjunctions' },
        },
        {
          label: 'Adjectives, Degree & Comparisons',
          collapsed: true,
          autogenerate: { directory: 'adjectives-and-comparisons' },
        },
        {
          label: 'Emotions & Feelings',
          collapsed: true,
          autogenerate: { directory: 'emotions-and-feelings' },
        },
        {
          label: 'Nouns, Pronouns & Classifiers',
          collapsed: true,
          autogenerate: { directory: 'nouns-and-pronouns' },
        },
        {
          label: 'Conversational Particles & Phrases',
          collapsed: true,
          autogenerate: { directory: 'conversation-and-particles' },
        },
        {
          label: 'Contribution & Feedback',
          slug: 'contributing',
        },
      ],
    }),
  ],
});
