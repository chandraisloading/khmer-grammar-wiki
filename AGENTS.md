# Project Guidelines

## Required Reference Docs (`docs/`)

Before planning or making changes on **every prompt**, review the project documentation in [`docs/`](./docs/) (and [`CONTRIBUTING.md`](./CONTRIBUTING.md)) so all edits follow the repository's conventions, schemas, and pipelines:

- [`docs/lesson-progression-guide.md`](./docs/lesson-progression-guide.md): How the CEFR Learning Progression and footer lesson navigation work, plus the full checklist for adding new grammar notes, stages, categories, or levels.
- [`docs/scaffolding-plan.md`](./docs/scaffolding-plan.md): Codebase layout, category guide, and grammar note authoring template.
- [`docs/casual-pronunciation-reference.md`](./docs/casual-pronunciation-reference.md): Careful to Casual romanization reduction lookup table and rules for the `Casual` column in example tables.
- [`docs/audio-generation-guide.md`](./docs/audio-generation-guide.md): TTS audio generation workflow, `audio-manifest.json`, `audio-overrides.json`, and inline audio button conventions.

## Prose & Copy Style

- **Avoid em dashes (`—`) in prose and copy:** Do not use em dashes in page descriptions, explanations, notes, headings, or inline glosses. Use concise, straightforward writing instead (periods, commas, colons, parentheses, or tighter phrasing).
- **CEFR level titles:** Format CEFR level titles and links as `Level <tag>: <name>` (e.g., `Level A1: Foundational`, `Level A2: Beginner`, `Level B1: Intermediate`, `Level B2: Upper-Intermediate`).
- **Exception to preserve:**
  - Keep standalone `| — |` cells in the `Casual` column of example tables (used by `src/plugins/rehype-casual-pronunciation.mjs` to mark rows with no casual pronunciation shift).

## Audio Generation

- **Default to page-only generation:** Never run or suggest full-wiki audio generation (`npm run audio:generate`, `node scripts/generate-audio.mjs`, or `node scripts/generate-audio.mjs --prune`) unless the user explicitly asks to generate audio for the entire wiki. Default to single-page generation with `--file <path>` (e.g., `node scripts/generate-audio.mjs --file src/content/docs/<category>/<page>.md`). Note that `--prune` runs full-wiki generation before pruning orphans.
