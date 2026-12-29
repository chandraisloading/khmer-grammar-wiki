import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightThemeNova from 'starlight-theme-nova';
import { rehypeAudioLinks } from './src/plugins/rehype-audio-links.mjs';
import { rehypeCasualPronunciation } from './src/plugins/rehype-casual-pronunciation.mjs';
import { rehypeExampleAudio } from './src/plugins/rehype-example-audio.mjs';
import { rehypeExternalLinks } from './src/plugins/rehype-external-links.mjs';
import { rehypeInlineKhmer } from './src/plugins/rehype-inline-khmer.mjs';
import { rehypeResponsiveTables } from './src/plugins/rehype-responsive-tables.mjs';
import { rehypeStructureBlocks } from './src/plugins/rehype-structure-blocks.mjs';

const site = 'https://chandraisloading.github.io';
const base = '/khmer-grammar-wiki';
const audioBaseUrl = process.env.AUDIO_BASE_URL || `${base}/audio`;

export default defineConfig({
  site,
  base,
  redirects: {
    '/getting-started/grammar-index': `${base}/learning-progression/a1/`,
    '/grammar-index': `${base}/learning-progression/a1/`,
    '/grammar-index/a1': `${base}/learning-progression/a1/`,
    '/grammar-index/a2': `${base}/learning-progression/a2/`,
    '/grammar-index/b1': `${base}/learning-progression/b1/`,
    '/grammar-index/b2': `${base}/learning-progression/b2/`,
    '/learning-progression': `${base}/learning-progression/a1/`,
    '/emotions-and-feelings/feelings-about-situation-reung': `${base}/explaining-and-framing-ideas/about-matter-situation-reung/`,
    '/asking-questions/why-mitt-baan-haet-ey': `${base}/asking-questions/why-mich-baan-haet-ey/`,
  },
  markdown: {
    rehypePlugins: [
      [rehypeAudioLinks, { base }],
      [rehypeCasualPronunciation, { base }],
      rehypeStructureBlocks,
      [rehypeExampleAudio, { audioBaseUrl }],
      [rehypeExternalLinks, { site, base }],
      rehypeInlineKhmer,
      rehypeResponsiveTables,
    ],
  },
  integrations: [
    starlight({
      title: 'Khmer Grammar Wiki',
      description: 'A free learning resource for Khmer language grammar.',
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
        {
          tag: 'script',
          attrs: { src: `${base}/scripts/pronunciation-toggle.js`, defer: true },
        },
        {
          tag: 'script',
          attrs: { src: `${base}/scripts/table-scroll.js`, defer: true },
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
          collapsed: false,
          items: [
            { label: 'Welcome!', link: '/' },
            { label: 'Acknowledgments', slug: 'acknowledgments' },
            { label: 'How to Use This Wiki', slug: 'getting-started/how-to-use' },
            { label: 'Spoken Khmer & Register', slug: 'getting-started/spoken-khmer-register' },
            { label: 'Romanization Guide', slug: 'getting-started/romanization-guide' },
            { label: 'Casual Pronunciation Patterns', slug: 'getting-started/casual-pronunciation-patterns' },
          ],
        },
        {
          label: 'Learning Journey',
          collapsed: false,
          items: [
            { label: 'Level A1: Foundational', slug: 'learning-progression/a1' },
            { label: 'Level A2: Beginner', slug: 'learning-progression/a2' },
            { label: 'Level B1: Intermediate', slug: 'learning-progression/b1' },
            { label: 'Level B2: Upper-Intermediate', slug: 'learning-progression/b2' },
          ],
        },
        {
          label: 'Sentence Basics',
          collapsed: true,
          autogenerate: { directory: 'sentence-basics' },
        },
        {
          label: 'People, Pronouns & Ownership',
          collapsed: true,
          autogenerate: { directory: 'people-pronouns-and-ownership' },
        },
        {
          label: 'Asking Questions',
          collapsed: true,
          autogenerate: { directory: 'asking-questions' },
        },
        {
          label: 'Counting & Amounts',
          collapsed: true,
          autogenerate: { directory: 'counting-and-amounts' },
        },
        {
          label: 'Ability & Possibility',
          collapsed: true,
          autogenerate: { directory: 'ability-and-possibility' },
        },
        {
          label: 'Actions & Tenses',
          collapsed: true,
          autogenerate: { directory: 'actions-and-tenses' },
        },
        {
          label: 'Direction & Placement',
          collapsed: true,
          autogenerate: { directory: 'direction-and-placement' },
        },
        {
          label: 'Comparisons & Degree',
          collapsed: true,
          autogenerate: { directory: 'comparisons-and-degree' },
        },
        {
          label: 'Time & Duration',
          collapsed: true,
          autogenerate: { directory: 'time-and-duration' },
        },
        {
          label: 'Sequencing Events',
          collapsed: true,
          autogenerate: { directory: 'sequencing-events' },
        },
        {
          label: 'Connecting Ideas & Conjunctions',
          collapsed: true,
          autogenerate: { directory: 'connecting-ideas-and-conjunctions' },
        },
        {
          label: 'Emotions & Feelings',
          collapsed: true,
          autogenerate: { directory: 'emotions-and-feelings' },
        },
        {
          label: 'Suggestions, Advice & Requests',
          collapsed: true,
          autogenerate: { directory: 'suggestions-advice-and-requests' },
        },
        {
          label: 'Tone, Emphasis & Reactions',
          collapsed: true,
          autogenerate: { directory: 'tone-emphasis-and-reactions' },
        },
        {
          label: 'Explaining & Framing Ideas',
          collapsed: true,
          autogenerate: { directory: 'explaining-and-framing-ideas' },
        },
      ],
    }),
  ],
});
