# Project Guidelines

## Required Reference Docs (`docs/`)

Before planning or making changes on **every prompt**, review the project documentation in [`docs/`](./docs/) (and [`CONTRIBUTING.md`](./CONTRIBUTING.md)) so all edits follow the repository's conventions, schemas, and pipelines:

- [`docs/lesson-progression-guide.md`](./docs/lesson-progression-guide.md): How the CEFR Learning Progression and footer lesson navigation work, plus the full checklist for adding new grammar notes, stages, categories, or levels.
- [`docs/scaffolding-plan.md`](./docs/scaffolding-plan.md): Codebase layout, category guide, and grammar note authoring template.
- [`docs/casual-pronunciation-reference.md`](./docs/casual-pronunciation-reference.md): Careful to Casual romanization reduction lookup table and rules for the `Casual` column in example tables.
- [`docs/audio-generation-guide.md`](./docs/audio-generation-guide.md): TTS audio generation workflow, `audio-manifest.json`, `audio-overrides.json`, and inline audio button conventions.

## Prose & Copy Style

- **Use sentence case everywhere and keep headers plain:** Write all page `title`s, `##`/`###` headings (including `## Meaning & usage` and `## Notes & common mistakes`), callout titles, table headers, sidebar/category labels, and learning progression stage titles in sentence case, with no boldface (`**...**`) and no all-caps words for emphasis. Capitalize only the first word, proper nouns (`Khmer`, `Cambodian`, `Battambang`, `English`), acronyms (`CEFR`, `IPA`, `SVO`), the pronoun `I`, and CEFR level titles (`Level A1: Foundational` through `Level B2: Upper-Intermediate`).
- **Avoid em dashes (`—`) in prose and copy:** Do not use em dashes in page descriptions, explanations, notes, headings, or inline glosses. Use concise, straightforward writing instead (periods, commas, colons, parentheses, or tighter phrasing).
- **CEFR level titles:** Format CEFR level titles and links as `Level <tag>: <name>` (e.g., `Level A1: Foundational`, `Level A2: Beginner`, `Level B1: Intermediate`, `Level B2: Upper-Intermediate`).
- **Use boldface sparingly:** Avoid stacked styling and heavy mid-sentence bolding:
  - Do not wrap backticked Khmer or romanization chips in bold or bold-italic (write `` `កើត` (*kaeut*) `` and `` `lo-boh` `` instead of `` **`កើត` (*kaeut*)** `` or `` ***`lo-boh`*** ``).
  - Use italic quotes (`*"able to"*`) rather than bold quotes (`**"able to"**`) for English glosses.
  - Keep reference/comparison table cells plain (no full-cell bolding), except for intra-word phonetic highlights in `romanization-guide.md` (e.g., `*"s**t**op"*`).
  - Reserve prose boldface for `## Structure` multi-pattern labels (`> **Question:**`), dialogue speaker labels in `## Examples` (`**A:**` and `**B:**`, always bolded in every column where they appear), target grammar terms in `## Examples` (`Khmer`, `Romanization`, and `Casual` columns, which render as a regular-weight yellow highlight via `.kgw-example-highlight`), short plain-text bullet lead-in labels (`- **Put the noun first:**`), UI labels (`**Careful | Casual**`), and 1 to 2 key learner takeaways or contrasts per page (such as **commonly dropped**, **often omitted**, **only for direct equivalence**, or **almost nobody uses `អ្នក` (*neak*) in actual, daily conversation**). Unbold chip-based bullet lead-ins so the Khmer chips act as the visual anchor.
- **Exception to preserve:**
  - Keep standalone `| — |` cells in the `Casual` column of example tables (used by `src/plugins/rehype-casual-pronunciation.mjs` to mark rows with no casual pronunciation shift).

## External Links

- **Markdown content (`.md` / `.mdx`):** Write external links using standard Markdown `[Label](https://...)` syntax. `src/plugins/rehype-external-links.mjs` automatically adds `target="_blank"`, `rel="noopener noreferrer"`, class `kgw-external-link`, and an inline external-link icon at build time.
- **Astro components (`.astro`):** Any external link written in an `.astro` template must explicitly include `target="_blank"`, `rel="noopener noreferrer"`, class `kgw-external-link`, and the `.kgw-external-link__icon` SVG so it opens in a new tab with the external-link icon.

## Audio Generation

- **Default to page-only generation:** Never run or suggest full-wiki audio generation (`npm run audio:generate`, `node scripts/generate-audio.mjs`, or `node scripts/generate-audio.mjs --prune`) unless the user explicitly asks to generate audio for the entire wiki. Default to single-page generation with `--file <path>` (e.g., `node scripts/generate-audio.mjs --file src/content/docs/<category>/<page>.md`). Note that `--prune` runs full-wiki generation before pruning orphans.
