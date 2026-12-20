# Khmer Grammar Wiki — Starlight (Astro) Scaffolding Plan

This document outlines the architecture, directory layout, configuration, content conventions, and phased roadmap for building **Khmer Grammar Wiki** using [Astro](https://astro.build/) and [Starlight](https://starlight.astro.build/).

---

## 1. Why Starlight (Astro)?

- **Markdown-first authoring:** Every grammar point is a plain `.md` file (with optional `.mdx` support whenever you want interactive components like transliteration toggles or audio examples).
- **Built-in static search:** Starlight ships with **Pagefind** out of the box—no external search server required at launch.
- **Auto-generated navigation:** Folder-based sidebar generation lets you add a new `.md` file and have it appear in the navigation automatically.
- **Content Collections & Type Safety:** Astro's Content Layer API validates frontmatter (e.g., difficulty level, tags, Khmer term) at build time, making future indexing and filtering straightforward.
- **Zero-JS static output:** Fast page loads and free static hosting (GitHub Pages, Cloudflare Pages, Netlify, or Vercel).

---

## 2. Project Directory Structure

```text
khmer-grammar-wiki/
├── astro.config.mjs                # Astro + Starlight configuration (nav, CSS, locales)
├── package.json
├── tsconfig.json
├── public/
│   ├── favicon.svg
│   ├── audio/                      # Phrase recordings organized by page slug
│   │   └── progressive-kompong/
│   │       ├── ex1.mp3
│   │       └── ex2.mp3
│   └── scripts/
│       └── audio-player.js         # Tiny client script powering inline play/pause buttons
├── src/
│   ├── assets/                     # Optimized images/diagrams
│   ├── plugins/
│   │   └── rehype-audio-links.mjs  # Converts audio .md links into compact play buttons
│   ├── components/                 # Starlight overrides & optional reusable components
│   │   ├── Footer.astro            # Overrides Starlight Footer to auto-render Related Grammar Points
│   │   ├── ExampleSentence.astro   # (Optional) Structured Khmer / romanization / gloss / English
│   │   ├── GrammarPattern.astro    # (Optional) Highlighted pattern box (e.g. [Subj] + កំពុង + [Verb])
│   │   └── KhmerText.astro         # (Optional) Wraps Khmer script with lang="km" and font styling
│   ├── content.config.ts           # Content collection & extended frontmatter schema
│   ├── content/
│   │   └── docs/                   # All grammar pages live here (.md / .mdx)
│   │       ├── index.mdx           # Landing / home page
│   │       ├── contributing.md     # Source code repo, GitHub feedback/issues, & contribution guide
│   │       ├── getting-started/
│   │       │   ├── how-to-use.md
│   │       │   └── romanization-guide.md
│   │       ├── sentence-structure/
│   │       │   ├── word-order.md
│   │       │   └── negation.md
│   │       ├── verbs-and-aspect/
│   │       │   ├── progressive-kompong.md
│   │       │   └── completed-haeuy.md
│   │       ├── particles/
│   │       │   ├── question-te.md
│   │       │   └── emphasis-naa.md
│   │       ├── nouns-and-classifiers/
│   │       │   └── common-classifiers.md
│   │       ├── conjunctions/
│   │       │   └── because-pi-proah.md
│   │       └── reference/
│   │           └── grammar-index.mdx   # Auto-generated searchable/filterable index (Phase 2)
│   ├── pages/                      # (Optional) Custom non-doc Astro routes
│   └── styles/
│       └── custom.css              # Khmer font family, line-height, and theme overrides
├── LICENSE
└── README.md
```

---

## 3. Core Configuration Files

### 3.1 `astro.config.mjs`

Configures Starlight metadata, sidebar organization (using `autogenerate` per grammar topic), edit links to GitHub, and custom Khmer typography CSS.

```js
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightThemeNova from 'starlight-theme-nova';
import { rehypeAudioLinks } from './src/plugins/rehype-audio-links.mjs';

const base = '/khmer-grammar-wiki'; // Set to '' if using a custom domain

export default defineConfig({
  site: 'https://chandraisloading.github.io', // Update for your deployment target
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
```

### 3.2 `src/content.config.ts` (Extended Frontmatter Schema)

Extending Starlight's `docsSchema()` early gives every grammar page structured metadata that powers future indexing, filtering by level, and cross-linking.

```ts
import { defineCollection, reference, z } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        khmer: z.string().optional(), // e.g. "កំពុង"
        romanization: z               // Accepts "haeuy" or ["kompong", "pong"], normalized to string[]
          .union([z.string(), z.array(z.string())])
          .transform((val) => (Array.isArray(val) ? val : [val]))
          .default([]),
        level: z
          .enum(['beginner', 'intermediate', 'advanced'])
          .optional(),
        tags: z.array(z.string()).default([]),           // e.g. ["aspect", "verbs"]
        related: z.array(reference('docs')).default([]), // Validated doc IDs, e.g. ["verbs-and-aspect/completed-haeuy"]
      }),
    }),
  }),
};
```

### 3.3 `src/styles/custom.css` (Khmer Typography)

Khmer script uses stacked subscript consonants (*coeng*) and tall diacritics above and below the baseline. Standard Latin line-heights often clip Khmer glyphs, so setting dedicated font stacks and generous line-height is essential from day one.

```css
:root {
  --sl-font: system-ui, -apple-system, 'Noto Sans Khmer', sans-serif;
}

/* Give Khmer text comfortable vertical room for stacked subscripts and vowels */
:lang(km),
.khmer {
  font-family: 'Noto Sans Khmer', sans-serif;
  font-size: 1.15em;
  line-height: 2;
}
```

---

## 4. Standard Grammar Point Markdown Template

Keeping a consistent structure across `.md` files makes writing fast and makes future parsing/indexing predictable.

> **Authoring Rule — Focus on One Grammatical Structure Per Page:** Each page should focus on **one distinct grammatical structure or meaning** (rather than bundling multiple unrelated uses of the same word onto one page). When a word has another distinct grammatical use—such as `អាច` (*aach*) for *"can do"* vs. *"possibility / forecasting"*, or `ដំបូង` (*dom-boung*) for *"the first time"* vs. `ដំបូងៗ` (*d'boung d'boung*) for *"originally / at first"*—split it into its own focused page and cross-link them via `related`.
>
> **Authoring Rule — Always Pair Khmer Script with Romanization:** Every occurrence of Khmer script across the site—including page titles, descriptions, structure patterns, example tables, and inline notes—**must** be paired with romanization (e.g., `កំពុង` (*kompong*)). This ensures the entire wiki remains fully accessible to heritage speakers and learners who cannot read Khmer script.

```markdown
---
title: "Progressive Aspect: កំពុង (kompong)"
description: "How to express ongoing actions in Khmer using កំពុង (kompong)."
khmer: "កំពុង"
romanization: ["kompong", "pong"]
level: beginner
tags: ["verbs", "aspect", "present"]
related:
  - verbs-and-aspect/completed-haeuy
sidebar:
  order: 1
---

## Meaning & Usage

`កំពុង` (*kompong*) is placed before a verb to indicate an action currently in progress (similar to English *"is/am/are -ing"*).

## Spoken Pronunciation (Native Speed)

In everyday conversation, Khmer words are frequently shortened or unstressed compared to their textbook/careful pronunciation (for example, `ដែល` *dael* is usually spoken quickly as *dae*).

- **Careful / Textbook:** *kompong* — [Slow](/audio/progressive-kompong/term-slow.mp3)
- **Daily Conversation (Native Speed):** *k'pong* or *pong* (the initial *kom-* syllable is often reduced or dropped entirely in rapid speech) — [Native](/audio/progressive-kompong/term-fast.mp3)

## Structure

> **[Subject] + កំពុង (*kompong*) + [Verb] (+ [Object])**

## Examples

| Khmer | Romanization | English | Audio |
| :--- | :--- | :--- | :--- |
| ខ្ញុំកំពុងញ៉ាំបាយ។ | *khnyom kompong nyam baay.* | I am eating rice. | [Play](/audio/progressive-kompong/ex1.mp3) |
| គាត់កំពុងរៀនភាសាខ្មែរ។ | *koat kompong rien phiesaa khmae.* | He/she is studying Khmer. | [Play](/audio/progressive-kompong/ex2.mp3) |

## Notes & Common Mistakes

- Often paired with `តែ` (*tae*) as `កំពុងតែ` (*kompong tae*) for emphasis.
- Unlike English, Khmer does not require `កំពុង` (*kompong*) when context already makes the ongoing nature clear.
```

### 4.1 Inline Audio via Rehype Plugin (Plain `.md` Authoring)

Instead of switching pages to `.mdx` or pasting bulky `<audio controls>` HTML into tables, a small build-time Rehype plugin (`src/plugins/rehype-audio-links.mjs`) intercepts any Markdown link whose `href` ends in `.mp3`, `.ogg`, `.m4a`, or `.wav` (e.g., `[Play](/audio/progressive-kompong/ex1.mp3)`) and transforms it into a compact accessible button:

```html
<button
  type="button"
  class="audio-play-btn"
  data-audio-src="/khmer-grammar-wiki/audio/progressive-kompong/ex1.mp3"
  aria-label="Play audio"
  aria-pressed="false"
>
  ▶
</button>
```

How it works end-to-end:
- **Zero-boilerplate Markdown:** Authors write standard links like `[Play](/audio/progressive-kompong/ex1.mp3)`—no imports or JSX required.
- **Automatic `base` path handling:** The plugin prepends your configured `base` path (e.g., `/khmer-grammar-wiki`) to root-relative `/audio/...` links so deployments to GitHub Pages subpaths don't break.
- **Lightweight global player (`public/scripts/audio-player.js`):** Uses event delegation on `document` with a single shared `Audio` instance. Clicking a button loads the clip on demand (no preloading), toggles ▶ / ⏹, and stops any previously playing clip automatically.
- **Audio encoding & scaling:** Encode speech clips as mono MP3 at ~48–64 kbps (~10–25 KB per phrase). Store clips in `public/audio/<page-slug>/` initially; if the library grows to hundreds/thousands of clips later, move them to an object store (e.g., Cloudflare R2) and point the plugin's base URL there without changing any `.md` files.

### 4.2 Auto-Rendered Related Grammar Points

Instead of maintaining a manual `## Related Grammar Points` section in each `.md` file, `src/components/Footer.astro` overrides Starlight's default footer:

- **Validated references:** `related` uses Astro's `reference('docs')`, so any typo or deleted slug fails at build time rather than creating a broken link.
- **Always in sync:** `Footer.astro` resolves each entry via `getEntries(related)` and renders links/cards using the target page's actual `title`, `description`, and `level`, followed by Starlight's default `<Default />` footer.
- **Future backlinks:** Because relationships live in structured frontmatter, you can later compute bidirectional backlinks (showing pages that reference the current page) with zero changes to your `.md` files.

### 4.3 Source Code & Feedback Page (`src/content/docs/contributing.md`)

A dedicated standalone page (linked directly in the sidebar as **Source Code & Feedback**) covering:
- **Source Code:** Link to the public GitHub repository and license details.
- **Sharing Feedback & Requests:** Direct links to open a GitHub Issue (for reporting typos, pronunciation/grammar corrections, broken audio, or requesting new grammar points) or GitHub Discussions (for general questions).
- **Contributing Edits:** Quick instructions on using the **"Edit page"** link at the bottom of any grammar page (powered by Starlight's `editLink`) or submitting a pull request following the standard Markdown template and audio naming conventions.

---

## 5. Search & Indexing Strategy

### Built-in Search (Day 1 — Zero Extra Setup)
Starlight bundles **Pagefind**, which automatically indexes all built HTML pages during `npm run build` and provides a fast client-side search modal (`Cmd/Ctrl + K`).

### Khmer-Specific Search Considerations
Khmer script does **not** use spaces between words (spaces mark clauses/phrases). Because Pagefind's default tokenizer splits on whitespace, searching a single Khmer word inside an unspaced sentence may not match unless planned for:

1. **Multi-script discoverability (Immediate):** Include the Khmer term, romanization (both careful and casual spoken forms), and English name in each page's frontmatter and headings so learners can search by what they read *or* what they actually hear in conversation.
2. **Faceted filtering with Pagefind (Phase 2):** Attach `data-pagefind-filter` attributes (e.g., `level`, `tag`) via a custom Starlight page component override so users can filter search results by difficulty or category.
3. **Khmer word segmentation for search (Phase 3):** At build time, use Node.js's built-in `Intl.Segmenter('km', { granularity: 'word' })` to generate segmented Khmer search keywords (e.g., injecting a visually hidden `data-pagefind-meta` or indexed keyword block) so single-word Khmer queries match accurately.
4. **Structured Grammar Index Page (Phase 2):** Build a `grammar-index.mdx` page (or Astro page) using `getCollection('docs')` that lists all grammar points grouped by `level` or `tags` in a sortable/filterable table.

---

## 6. Initialization & Implementation Roadmap

### Phase 1: Scaffold & First Pages
1. Initialize Astro + Starlight inside the existing repository:
   ```bash
   npm create astro@latest -- --template starlight
   ```
   *(Or install `astro`, `@astrojs/starlight`, `starlight-theme-nova`, and `@fontsource/noto-sans-khmer` directly into the repo root to preserve existing `.git`, `LICENSE`, and `README.md`.)*
2. Configure `astro.config.mjs`, `src/content.config.ts`, `src/styles/custom.css`, `src/components/Footer.astro`, `src/plugins/rehype-audio-links.mjs`, and `public/scripts/audio-player.js`.
3. Create the landing page (`src/content/docs/index.mdx`), the Source Code & Feedback page (`src/content/docs/contributing.md`), and 2–3 starter grammar pages (with sample audio links and `related` references) to verify layout, Khmer font rendering, inline audio playback, auto-rendered related links, sidebar ordering, and Pagefind search (`npm run build && npm run preview`).

### Phase 2: Authoring Ergonomics & Indexing
1. Add optional MDX components (`<ExampleSentence />`, `<GrammarPattern />`, `<KhmerText />`) for cleaner authoring when plain Markdown tables feel limiting.
2. Build an auto-generated **Grammar Index** page powered by `getCollection('docs')` (grouped by category, level, or tag).
3. Add a lightweight frontmatter/content lint check in CI if accepting open-source contributions.

### Phase 3: Enhanced Search & Deployment
1. Add Pagefind filters (`level`, `tags`) and `Intl.Segmenter('km')` keyword indexing for better Khmer-script search.
2. Set up automated deployment via GitHub Actions to **GitHub Pages** (or connect the repo to Cloudflare Pages / Netlify).
