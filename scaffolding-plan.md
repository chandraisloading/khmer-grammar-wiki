# Khmer Grammar Wiki — Codebase Structure & Grammar Note Template

Reference for the repository's directory layout, frontmatter schema, and standard template for generating new grammar notes.

---

## 1. Codebase Structure

```text
khmer-grammar-wiki/
├── astro.config.mjs                   # Astro + Starlight config (sidebar, theme, rehype plugins, fonts)
├── CONTRIBUTING.md                    # Contributor guidelines & canonical Romanization Conventions table
├── README.md                          # Repo overview
├── scaffolding-plan.md                # This file (codebase layout & grammar note authoring template)
├── public/
│   ├── favicon.svg
│   ├── audio/<page-slug>/             # Optional mono MP3 clips (~48–64 kbps) organized by page slug
│   └── scripts/audio-player.js        # Lightweight global audio player for inline play buttons
└── src/
    ├── content.config.ts              # Astro content collection & Zod frontmatter schema
    ├── styles/
    │   └── custom.css                 # Khmer typography (Noto Sans Khmer) & theme overrides
    ├── plugins/
    │   ├── rehype-audio-links.mjs     # Converts .mp3/.m4a/.ogg/.wav links into inline play buttons
    │   └── rehype-responsive-tables.mjs # Wraps Markdown tables for mobile horizontal scrolling
    ├── utils/
    │   ├── categories.ts              # Category metadata, ordering, and labels
    │   ├── category-icons.ts          # Category icon mappings
    │   ├── related-notes.ts           # Resolves related grammar note references
    │   └── romanization-variants.ts   # Romanization helper utilities
    ├── components/                    # Starlight overrides & custom UI components
    │   ├── Footer.astro               # Auto-renders Related Grammar Notes from frontmatter `related`
    │   ├── GrammarIndex.astro         # Filterable Grammar Index table (by Khmer, romanization, level, category)
    │   ├── RandomGrammarNote.astro    # Random grammar note widget
    │   ├── Header.astro               # Custom Starlight header
    │   ├── PageTitle.astro            # Custom page title with CEFR badge
    │   ├── Sidebar.astro              # Custom Starlight sidebar
    │   ├── MarkdownContent.astro      # Custom Markdown content wrapper
    │   ├── TableOfContents.astro
    │   ├── SocialIcons.astro
    │   └── ThemeSelect.astro
    └── content/
        ├── i18n/en.json               # Starlight UI string overrides
        └── docs/                      # All wiki pages (.md / .mdx)
            ├── index.mdx              # Home page
            ├── contributing.md        # High-level source code & feedback page
            ├── getting-started/
            │   ├── how-to-use.md
            │   ├── romanization-guide.md  # Learner-facing Pronunciation Guide
            │   └── grammar-index.mdx
            └── <category-slug>/       # 15 grammar topic directories (listed in Section 3)
```

---

## 2. Frontmatter Schema (`src/content.config.ts`)

Every grammar note in `src/content/docs/<category-slug>/` is validated at build time against this extended Starlight schema:

| Field | Type / Constraint | Purpose |
| :--- | :--- | :--- |
| `title` | `string` (required) | Display title in `"<English>: <Khmer> (<romanization>)"` format. |
| `description` | `string` (`max 100` chars) | Plain `"How to ..."` summary grounded with the Khmer term + romanization. |
| `khmer` | `string` | Primary Khmer term(s) covered on the page. |
| `romanization` | `string[]` | Canonical romanization(s) first, followed by common alternate/spoken spellings for search. |
| `level` | `'A1' \| 'A2' \| 'B1' \| 'B2'` | CEFR conversational difficulty tag (wiki scope tops out at B2). |
| `tags` | `string[]` | Topic tags (e.g., `["verbs", "aspect", "present"]`). |
| `sidebar.order` | `number` | Contiguous `1..N` order within the category by frequency & A1 → B2 progression. |
| `related` | `reference('docs')[]` (`max 4`) | Build-validated doc IDs (e.g., `actions-and-tenses/completed-haeuy`). Auto-rendered by `Footer.astro`. |

---

## 3. Grammar Note Authoring & Template Generation

### Core Authoring Rules

- **One grammatical structure per page:** Focus each page on a single distinct structure or meaning. When the same Khmer word has another grammatical use (e.g., `អាច` *aach* for *"can do"* vs. *"might / forecasting"*), split it into its own page and cross-link via `related`.
- **Always pair Khmer script with romanization:** Every occurrence of Khmer script—in `title`, `description`, structure formulas, example tables, and inline notes—must include romanization.
- **Follow the standardized romanization rules:** Whenever generating new pages or example sentences, strictly follow the **Romanization Conventions** in [CONTRIBUTING.md](./CONTRIBUTING.md#romanization-conventions) (and the learner-facing [Pronunciation Guide](./src/content/docs/getting-started/romanization-guide.md)). Place the canonical spelling first in `romanization: [...]` and include common alternate/spoken spellings (e.g., `nhom`, `khnom`, `kompong`, `pel`) as search aliases.
- **Keep `## Notes & Common Mistakes` concise and insightful:** Limit notes to a few genuinely useful points (typically 2–4 bullets)—such as common learner mistakes, subtle contrasts with easily confused patterns, or notable secondary uses. Avoid padding with points already obvious from `Structure` and `Examples`, or duplicating links that belong in frontmatter `related`.

### Naming `title`, `description`, Slugs, and Categories

- **`title` format:** `"<English Meaning>: <Khmer> (<romanization>)"`. Wrap direct English word/phrase glosses in single quotes (e.g., `"'Must / Have To': ត្រូវ(តែ) (trov(-dtae))"`); use plain title case for structural topics (e.g., `"Progressive Aspect: កំពុង (kom-bpong)"`). Add a short qualifier like `(Skill)` or `(Past)` only when needed to disambiguate.
- **`description` format (≤ 100 characters):** Start with `"How to ..."`, include the Khmer term with romanization in parentheses (e.g., `using កំពុង (kom-bpong)`), avoid parenthetical side notes, and don't repeat `"in Khmer"`.
- **File slug format:** `<english-topic>-<canonical-romanization>.md` (e.g., `progressive-kom-bpong.md`, `not-yet-ot-dtuoan.md`).
- **Choosing a category (`src/content/docs/<category-slug>/`):** Pick the single category that best matches how a learner thinks of its function:

| Directory Slug | Display Label | What Belongs Here |
| :--- | :--- | :--- |
| `sentence-basics` | Sentence Basics | Pure A1 survival foundations (SVO word order, basic negation `ទេ`, `គឺជា`, polite `ចាស / បាទ`). |
| `people-pronouns-and-ownership` | People, Pronouns & Ownership | Pronouns, age/family titles, possession (`របស់`), doing things with/for someone, together (`គ្នា`), alone/myself. |
| `asking-questions` | Asking Questions | Core question frames & Wh-words (Yes/No, confirmation `មែន`, what, who, where, when, why, how, how many, list `ខ្លះ`). |
| `counting-and-amounts` | Counting & Amounts | Classifiers, small/partial quantities (`បន្តិច/តិចៗ`, `ខ្លះ`), `តែ ... ទេ`, `យ៉ាងតិច`, `ទាំង`. |
| `ability-and-possibility` | Ability & Possibility | Can/can't (`អាច...បាន`, `អត់បាន`, `កើត`), skills (`ចេះ`), need/must (`ត្រូវការ`, `ត្រូវតែ`), likelihood (`ប្រហែល`, `អាច`, `ងាយ`). |
| `actions-and-tenses` | Actions & Tenses | Ongoing/completed/past action markers (`កំពុង`, `ហើយ`, `អត់ទាន់`, `ទើប`, `នៅតែ`, `ជិត`, `ធ្លាប់`), resultative verbs, `អស់`, `ខំ`. |
| `direction-and-placement` | Direction & Placement | Spatial location (`នៅ`), movement toward/away (`មក/ទៅ`, `ត្រឡប់`), routes/following (`តាម`, `តាមក្រោយ`). |
| `comparisons-and-degree` | Comparisons & Degree | Intensity/degree (`ណាស់`, `ពេក`, `អត់សូវ`, `ប៉ុណ្ណា`), comparisons (`ជាង`, `ដូច`, `គ្នា`), gradual change (`ទៅ...ទៅ`, `កាន់តែ`). |
| `time-and-duration` | Time & Duration | Points in time, past/future references (`ពីមុន`, `ថ្ងៃមុន`, `ក្រោយ`, `តាំងពី`), frequency (`ដង`, `រហូត`), duration (`ពេញ`, `បាន...ហើយ`, `ខាន...យូរ`). |
| `sequencing-events` | Sequencing Events | Ordering actions & narratives (`មុន/មុនពេល`, `បន្ទាប់មក/ពី`, `សិន`, `សិន ហើយបាន/ចាំ`, `ទីមួយ/ដំបូង`, `ក្រោយមក`, `ដល់តែពេល`). |
| `connecting-ideas-and-conjunctions` | Connecting Ideas & Conjunctions | Clause connectors (`និង/ហើយ`, `ប៉ុន្តែ`, `ពីព្រោះ`, `អញ្ចឹង`, `បើ`, `ដើម្បី`, `ឱ្យតែ`, `ករណី`, `មែន ប៉ុន្តែ`, `ក៏`, `ក៏ដោយ...ក៏`). |
| `emotions-and-feelings` | Emotions & Feelings | Expressing feelings toward people, situations, or events (`មានអារម្មណ៍ថា`, `អត់ហ៊ាន`, `ខ្លាចថា`, `រឿង`, `បាន`, `ជំនួស`). |
| `suggestions-advice-and-requests` | Suggestions, Advice & Requests | Polite requests (`សុំ`), warm urging/favors (`ទៅ`, `ផង`), recommendations & getting someone to do something (`ឱ្យ`). |
| `tone-emphasis-and-reactions` | Tone, Emphasis & Reactions | Expressive particles & dialogue reactions (`ហ្នឹងហើយ`, `ចុះ`, `គ្រាន់តែ...ទេ`, `ហ្មង`, `សោះ`, `ប៊ិះ`, `អញ្ចឹង`, `តើ`, `ម្ល៉េះ`, `ក៏...ដែរ ប៉ុន្តែ`). |
| `explaining-and-framing-ideas` | Explaining & Framing Ideas | Explaining, referring back & discourse framing (`អញ្ចេះ/អញ្ចឹង`, `ហ្នឹង`, `អញ្ចឹងបាន`, `មកពី`, `អំពី`, `ដែល`, `រឿង/របស់/អី`, `គឺ`, `ក្រៅពី`, `ត្រង់ណា`, `អត់សំខាន់ទេ`). |

### Standard Grammar Note Markdown Template

```markdown
---
title: "Progressive Aspect: កំពុង (kom-bpong)"
description: "How to say an action is happening right now using កំពុង (kom-bpong)."
khmer: "កំពុង"
romanization: ["kom-bpong", "kompong", "bpong", "pong"]
level: A1
tags: ["verbs", "aspect", "present"]
sidebar:
  order: 1
related:
  - actions-and-tenses/completed-haeuy
---

## Meaning & Usage

`កំពុង` (*kom-bpong*) is placed before a verb to indicate an action currently in progress (similar to English *"is/am/are -ing"*).

## Spoken Pronunciation (Native Speed)

- **Careful / Textbook:** `កំពុង` (*kom-bpong*)
- **Daily Conversation (Native Speed):** Often compressed to **`k'bpong`** or **`bpong`** in rapid speech.

## Structure

> **[Subject] + កំពុង (*kom-bpong*) + [Verb] (+ [Object])**

## Examples

| Khmer | Romanization | English |
| :--- | :--- | :--- |
| ខ្ញុំកំពុងញ៉ាំបាយ។ | *knhom kom-bpong nham baay.* | I am eating rice. |
| គាត់កំពុងរៀនភាសាខ្មែរ។ | *kuot kom-bpong rean pea-saa khmae.* | He/she is studying Khmer. |

## Notes & Common Mistakes

- Often paired with `តែ` (*dtae*) as `កំពុងតែ` (*kom-bpong dtae*) for emphasis.
- Unlike English, Khmer does not require `កំពុង` (*kom-bpong*) when context already makes the ongoing nature clear.
```

### Optional Features Supported Automatically

- **Inline Audio Clips:** Add an `Audio` column to the example table with plain Markdown links like `[Play](/audio/<page-slug>/ex1.mp3)`. `src/plugins/rehype-audio-links.mjs` converts them into play buttons at build time and prepends the site `base` path automatically.
- **Related Grammar Notes:** Do not add a manual `## Related` section in Markdown—`src/components/Footer.astro` reads the frontmatter `related` array and renders linked cards automatically.
