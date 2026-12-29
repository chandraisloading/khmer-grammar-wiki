# Khmer Grammar Wiki — Codebase Structure & Grammar Note Template

Reference for the repository's directory layout, frontmatter schema, and standard template for generating new grammar notes.

---

## 1. Codebase Structure

```text
khmer-grammar-wiki/
├── AGENTS.md                          # Agent instructions & project style guidelines
├── astro.config.mjs                   # Astro + Starlight config (sidebar, theme, rehype plugins, fonts)
├── CONTRIBUTING.md                    # Contributor guidelines & canonical Romanization Conventions table
├── README.md                          # Repo overview
├── docs/
│   ├── audio-generation-guide.md      # TTS audio pipeline & overrides guide
│   ├── casual-pronunciation-reference.md  # Complete Careful → Casual reduction lookup table
│   ├── lesson-progression-guide.md    # CEFR progression & new grammar note checklist
│   └── scaffolding-plan.md            # This file (codebase layout & grammar note authoring template)
├── public/
│   ├── favicon.svg
│   ├── audio/<page-slug>/             # Optional mono MP3 clips (~48–64 kbps) organized by page slug
│   └── scripts/
│       ├── audio-player.js            # Lightweight global audio player for inline play buttons
│       └── pronunciation-toggle.js    # Client toggle for Careful / Casual (defaults to Careful on load)
└── src/
    ├── content.config.ts              # Astro content collection & Zod frontmatter schema
    ├── styles/
    │   └── custom.css                 # Khmer typography (Noto Sans Khmer) & theme overrides
    ├── plugins/
    │   ├── rehype-audio-links.mjs     # Converts .mp3/.m4a/.ogg/.wav links into inline play buttons
    │   ├── rehype-casual-pronunciation.mjs # Converts optional `Casual` table column into Careful / Casual toggle
    │   ├── rehype-example-audio.mjs   # Auto-injects inline speaker buttons for hashed Careful-mode audio clips
    │   ├── rehype-external-links.mjs  # Opens external HTTP(S) links in a new tab with an external-link icon
    │   ├── rehype-inline-khmer.mjs    # Converts inline `<code>` terms into soft-tinted learner chips
    │   ├── rehype-structure-blocks.mjs # Transforms `## Structure` blockquotes into styled Formula Cards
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
            │   ├── romanization-guide.md      # Learner-facing Pronunciation Guide
            │   ├── casual-pronunciation-patterns.md # Concise learner-facing Casual Pronunciation patterns guide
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

## 3. Grammar Note Authoring & Template Generation

### Core Authoring Rules

- **One grammatical structure per page:** Focus each page on a single distinct structure or meaning. When the same Khmer word has another grammatical use (e.g., `អាច` *aach* for *"can do"* vs. *"might / forecasting"*), split it into its own page and cross-link via `related`.
- **Always pair Khmer script with romanization:** Every occurrence of Khmer script—in `title`, `description`, structure formulas, example tables, and inline notes—must include romanization.
- **Format `## Structure` as a learner-friendly Textbook Formula:** Write `## Structure` formulas inside a plain Markdown blockquote (`>`) with **no backticks** and **no outer bold wrapper**, pairing every Khmer word with italicized romanization in parentheses (`ត្រង់ណា (*trong naa*)`).
  - **Single vs. multi-pattern headings:** Omit any `**Label:**` heading when a page has only **one** structure (single-structure cards render centered without a header). When a page has **2+ distinct structures**, prefix each row with a concise `**Label:**` (e.g., `**Question:**`, `**Answer:**`, `**Positive:**`, `**Negative:**`) separated by a blank `>` line so they render in a clean 2-column layout on desktop and stack on mobile.
  - **Use plain-English placeholder slots instead of linguistic jargon:** Avoid `Subject`, `Verb`, `Noun`, `Object`, `Adjective`, `Clause`, or vague `Thing` inside `[...]` slots. Use concrete, learner-friendly words:
    - **`[Who / What]`** (or **`[Person]`** / **`[Someone]`** when always human) instead of `[Subject]`
    - **`[Action]`** instead of `[Verb]`
    - **`[Description]`** instead of `[Adjective]`
    - **`[Idea]`**, **`[Idea 1]`** / **`[Idea 2]`**, **`[Main Idea]`**, **`[Statement]`**, or **`[Event]`** instead of `[Clause]`
    - **`[Item]`** (counting, possession, pointing, physical objects), **`[Topic]`** (referring back, asking about), or **`[Identity]`** (`គឺជា`, *"is a..."*) instead of `[Noun]`
    - **`(+ [Details])`** (or **`[Item]`** for physical placement) instead of `(+ [Object])`
  - **Optional elements & alternatives:** Wrap optional pieces in parentheses (`([Who / What])`, `(+ [Details])`, `(+ ទេ *te*)`). At build time, `rehype-structure-blocks.mjs` hides slot brackets, renders `/` between alternate Khmer phrases as `or` (while keeping `/` inside placeholders like `Who / What`), aligns Khmer script on the same reading baseline as English slots with italic romanization underneath, and renders optional elements in italics with an explicit `Optional` prefix.
- **Keep `## Examples` tight (3 examples by default):** Limit `## Examples` to **3 examples** when a page covers one main grammar point. If a page illustrates multiple distinct sub-patterns (for example, positive, negative, and question forms, or contrasting variants), include only the minimum number of examples needed to illustrate each unique point once rather than repeating the same structure.
- **Avoid using `អ្នក` (*neak*) for "you" in examples:** In natural spoken Khmer, `អ្នក` (*neak*) is rarely used to address someone directly. When constructing example sentences, omit the subject when clear from context (e.g., `ញ៉ាំបាយហើយឬនៅ?` *nham baay haeuy reu neuv?*), or use natural relationship titles like `បង` (*bong*) or `អូន` (*oun*).
- **Avoid stacking back-to-back `ទេ` (*te*) in multi-clause examples:** When an example has two consecutive clauses that would both end in `ទេ` (*te*) (such as a `តែ ... ទេ` clause followed by an `អត់` / `អត់សូវ` clause), drop the trailing `ទេ` (*te*) on the second clause (e.g., `ខ្ញុំចូលចិត្តតែច្រៀងទេ អត់សូវចូលចិត្តរាំ។` *knhom jol-jet tae jreang te, ot seuv jol-jet roam.*) or simplify to a single clause so it sounds natural and stays focused on the target pattern.
- **Follow the standardized careful-first romanization rules:** Whenever generating new pages or example sentences, strictly follow the **Romanization Conventions** and **Careful vs. Casual Boundary** in [CONTRIBUTING.md](../CONTRIBUTING.md#romanization-conventions) (and the learner-facing [Pronunciation Guide](../src/content/docs/getting-started/romanization-guide.md)). Use careful/standard romanization in `title`, slugs, structure formulas, and the `Romanization` column (except for the narrow documented exception for sentence-final expressive particles like `តើ` *ta* and `ម្ល៉េះ` *meh*). Place the canonical careful spelling first in `romanization: [...]` and include common alternate/spoken spellings (e.g., `nhom`, `khnom`, `p'hael`, `n'tik`, `lo'hoat`) as search aliases. If the target grammar term undergoes a clear phonetic shift in casual speech (matching [casual-pronunciation-reference.md](./casual-pronunciation-reference.md)), briefly note that shift in `## Meaning & Usage` and include a `Casual` column in `## Examples`.
- **Keep `## Notes & Common Mistakes` concise and insightful:** Limit notes to a few genuinely useful points (typically 2–4 bullets)—such as common learner mistakes, subtle contrasts with easily confused patterns, or notable secondary uses. Avoid padding with points already obvious from `Structure` and `Examples`, or duplicating links that belong in frontmatter `related`.
- **Select `related` notes intentionally (max 4 per grammar note):** Only add up to 4 entries in the frontmatter `related` array, and choose notes that are **similar to**, **contrasting with**, or **easy to confuse with** the current grammar point (e.g., overlapping meanings, opposite forms, or commonly mixed-up structures). Do not add a manual `## Related` section in the Markdown body—`Footer.astro` renders these automatically.

### Naming `title`, `description`, Slugs, and Categories

- **`title` format:** `"<English Meaning>: <Khmer> (<romanization>)"`. Wrap direct English word/phrase glosses in single quotes (e.g., `"'Must / Have To': ត្រូវតែ (trov-tae) / ត្រូវ (trov)"`); use plain title case for structural topics (e.g., `"Progressive Aspect: កំពុង (kom-pong)"`). Add a short qualifier like `(Skill)` or `(Past)` only when needed to disambiguate.
- **`description` format (≤ 100 characters):** Start with `"How to ..."`, include the Khmer term with romanization in parentheses (e.g., `using កំពុង (kom-pong)`), avoid parenthetical side notes, and don't repeat `"in Khmer"`.
- **File slug format:** `<english-topic>-<canonical-romanization>.md` (e.g., `progressive-kom-pong.md`, `not-yet-ot-tuoan.md`).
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
title: "Progressive Aspect: កំពុង (kom-pong)"
description: "How to say an action is happening right now using កំពុង (kom-pong)."
khmer: "កំពុង"
romanization: ["kom-pong", "kompong", "k'pong", "pong"]
level: A1
tags: ["verbs", "aspect", "present"]
sidebar:
  order: 1
related:
  - actions-and-tenses/completed-haeuy
---

## Meaning & Usage

`កំពុង` (*kom-pong*) is placed before a verb to indicate an action currently in progress (similar to English *"is/am/are -ing"*). In casual speech, `កំពុង` (*kom-pong*) often compresses to ***`k'pong`*** (or ***`pong`***).

## Structure

> [Who / What] + កំពុង (*kom-pong*) + [Action] (+ [Details])

## Examples

| English | Khmer | Romanization | Casual |
| :--- | :--- | :--- | :--- |
| I am eating rice. | ខ្ញុំកំពុងញ៉ាំបាយ។ | *knhom kom-pong nham baay.* | *nhom k'pong nham baay.* |
| He/she is studying Khmer. | គាត់កំពុងរៀនភាសាខ្មែរ។ | *kuot kom-pong rean phea-saa khmae.* | *kuot k'pong rean phea-saa khmae.* |

## Notes & Common Mistakes

- Often paired with `តែ` (*tae*) as `កំពុងតែ` (*kom-pong tae*) for emphasis.
- Unlike English, Khmer does not require `កំពុង` (*kom-pong*) when context already makes the ongoing nature clear.
```

### Optional Features Supported Automatically

- **Structure Formula Cards:** Write `## Structure` patterns as clean Markdown blockquotes without backticks or outer bold wrappers, using plain-English slots (`[Who / What]`, `[Action]`, `[Description]`, `[Item]`/`[Topic]`/`[Identity]`, `(+ [Details])`) and omitting `**Label:**` headings on single-structure pages. At build time, `src/plugins/rehype-structure-blocks.mjs` transforms them into borderless, monochrome Textbook Formula Cards with Khmer aligned on the reading baseline and italic romanization underneath, hidden slot brackets, explicit italic `Optional` prefixes, a 2-column desktop layout for multi-pattern labeled cards (stacking on mobile), and a centered layout for single-pattern cards.
- **Casual Pronunciation Toggle:** Add a `Casual` column next to `Romanization` in any `## Examples` table whenever sentences shorten or blend in natural speech (leave individual rows blank or `—` when they don't change). `src/plugins/rehype-casual-pronunciation.mjs` merges it into the `Romanization` column at build time and adds a **Careful | Casual** toggle above the table.
- **Inline Audio Clips:** Add an `Audio` column to the example table with plain Markdown links like `[Play](/audio/<page-slug>/ex1.mp3)`. `src/plugins/rehype-audio-links.mjs` converts them into play buttons at build time and prepends the site `base` path automatically.
- **Related Grammar Notes:** Do not add a manual `## Related` section in Markdown—`src/components/Footer.astro` reads the frontmatter `related` array and renders linked cards automatically.
- **Inline Learner Chips:** Write inline Khmer words, romanization callouts, and slot patterns using standard Markdown backticks (e.g., `` `ជាមួយ` ``, `` `k'pong` ``, `` `[Verb] + [Object]` ``). At build time, `src/plugins/rehype-inline-khmer.mjs` converts inline `<code>` spans (outside fenced code blocks and audio-enabled buttons) into soft-tinted `.kgw-km-chip` spans with `Noto Sans Khmer` and `lang="km"` for pure Khmer, and sans-serif styling for mixed or Latin terms.
- **External Links:** Write external links in Markdown using standard `[Label](https://...)` syntax. At build time, `src/plugins/rehype-external-links.mjs` automatically adds `target="_blank"`, `rel="noopener noreferrer"`, the `kgw-external-link` class, and an inline external-link icon to every external `http://` or `https://` link. When adding external links directly inside `.astro` components (such as `Footer.astro`), manually include `class="kgw-external-link"`, `target="_blank"`, `rel="noopener noreferrer"`, and the `.kgw-external-link__icon` SVG so they match Markdown links.
