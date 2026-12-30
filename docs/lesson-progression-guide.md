# Lesson Progression & New Grammar Note Checklist

This guide explains how the CEFR Learning Progression works across the site and lists every dependency to check when adding new grammar notes, stages, categories, or levels.

## 1. How the Lesson Progression Works

The site supports two parallel ways to navigate grammar notes:

- **Topical Sidebar (`astro.config.mjs`):** Organizes pages into 15 functional grammar categories for quick reference and lookup. Starlight's default sidebar pagination is disabled (`pagination: false`).
- **CEFR Learning Progression (`src/data/study-plans.ts`):** Defines the recommended study order from `Level A1: Foundational` through `Level B2: Upper-Intermediate`, grouped into numbered stages within each level.

`src/data/study-plans.ts` is the single source of truth for progression order. At build time, it automatically powers:

1. **Level summary pages** (`src/content/docs/learning-progression/{a1,a2,b1,b2}.mdx`) via `StudyPlanStage.astro` and `StudyPlanFilter.astro`.
2. **Document footer navigation** (`src/components/LessonNav.astro`, rendered inside `src/components/Footer.astro` above the contribution footer):
   - **Return link:** `Review [level] learning journey`, anchored directly to the lesson's current `#section` heading on the level summary page (for example, `/learning-progression/a1/#2-asking-questions`).
   - **Previous / Next cards:** Flows continuously across stages and levels (`A1` -> `A2` -> `B1` -> `B2`) with matching `.kgw-level-badge` tags.
   - **Progression endpoints:** The very first lesson of `A1` links Previous back to `Level A1: Foundational`, and the very last lesson of `B2` links Next back to `Level B2: Upper-Intermediate`.
3. **Build-time validation warnings** (`resolveLevelStudyPlan`) that catch missing slugs, duplicates, level mismatches, unassigned notes, and broken section anchors.

---

## 2. Checklist: Adding a New Grammar Note

### Step 1: Create the Markdown file
Place the file in `src/content/docs/<category-folder>/<slug>.md` (see `CONTRIBUTING.md` for title, romanization, and style rules).

Check the frontmatter fields validated by `src/content.config.ts`:

| Field | Required | Notes |
| :--- | :--- | :--- |
| `title` | Yes | Follow `"<English Meaning>: <Khmer> (<romanization>)"` format. |
| `description` | Recommended | Max **100 characters** (enforced by Zod schema). Used on level summary cards and related-note drawers. |
| `level` | Yes (for lessons) | One of `A1`, `A2`, `B1`, `B2`. Drives the title badge, level summary page, and footer navigation. |
| `khmer` | Recommended | Indexed with high weight by Pagefind (`MarkdownContent.astro`) and included in `StudyPlanFilter.astro` search. |
| `romanization` | Recommended | String or array of alternate spellings (including casual variants) for search indexing. |
| `tags` | Optional | Topic keywords indexed for search. |
| `sidebar.order` | Recommended | Controls position within the topical sidebar folder. |
| `related` | Recommended (for lessons) | Array of **1 to 4** topic-based doc slugs (validated against the `docs` collection), ordered closest match first (then `A1` -> `B2`). Link reciprocally on genuine topical pairs. |
| `audioAllTables` | Optional | Set `true` if audio buttons should also be generated for tables outside `## Examples`. |

### Step 2: Add the slug to `src/data/study-plans.ts`
Add `'<category-folder>/<slug>'` to the appropriate stage's `slugs` array inside `STUDY_PLANS[level]`.

Once added here, no other navigation files need manual edits. The build automatically:
- Adds the note to its stage on `learning-progression/<level>.mdx` and updates the filter count.
- Wires Previous/Next links for the new note and its immediate neighbors.
- Points the `Review [level] learning journey` link to the stage's `#section` anchor.

> If you forget this step, the build still succeeds: the note appears in an "Additional `<level>` notes not yet placed in a stage" fallback block at the bottom of its level page, and the build logs a `[study-plans]` warning.

### Step 3: Check casual pronunciation formatting (if applicable)
If the target structure has a casual pronunciation shift:
- Add a `Casual` column to the `## Examples` table (use standalone `| — |` for rows with no shift so `src/plugins/rehype-casual-pronunciation.mjs` handles the toggle properly).
- Add casual spelling variants to frontmatter `romanization`.
- See `docs/casual-pronunciation-reference.md` for conventions.

### Step 4: Generate audio clips (if applicable)
If you added new Khmer examples that need TTS audio:
- Run `npm run audio:dry-run` to preview what will be generated.
- Run `npm run audio:generate` to generate clips and update `src/data/audio-manifest.json`.
- See `docs/audio-generation-guide.md` for details and overrides (`src/data/audio-overrides.json`).

### Step 5: Build and verify
Run `npm run build` and confirm:
- Zero Astro or Zod schema errors (e.g., `description` over 100 chars or broken `related` reference).
- Zero `[study-plans]` warnings in the build output.

---

## 3. Structural Changes Checklist

Only needed when adding new stages, categories, levels, or non-lesson pages.

### Adding or renaming a stage in an existing level
1. **`src/data/study-plans.ts`:** Add or update the stage object (`id`, `title`, `slugs`) inside `STUDY_PLANS[level]`.
2. **`src/content/docs/learning-progression/<level>.mdx`:** Add or update the corresponding `## <number>. <Stage Title>` heading, short stage intro, and `<StudyPlanStage level="<LEVEL>" stageId="<stage-id>" />`.
3. **Keep headings in sync:** The `##` heading text in `<level>.mdx` must match `stage.title` in `src/data/study-plans.ts` so the `#section` anchor in `LessonNav.astro` resolves to the right heading. The build-time safeguard will warn if they diverge.

### Adding a new CEFR level (e.g., `C1` or `C2`)
Frontmatter validation (`src/content.config.ts`) and badge colors (`src/styles/custom.css`) already support `C1` and `C2`. To activate a new level:
1. **`src/data/study-plans.ts`:** Add the level to `StudyLevel`, `STUDY_LEVEL_ORDER`, `STUDY_LEVEL_TITLES`, and `STUDY_PLANS`.
2. **`src/content/docs/learning-progression/c1.mdx`:** Create the level summary page using `StudyPlanFilter` and `StudyPlanStage`.
3. **`astro.config.mjs`:** Add `Level C1: <Name>` under the `Learning Progression` sidebar group (and optional redirects if desired).
4. **`src/content/docs/learning-progression/b2.mdx`:** Add a bottom link pointing to the new level page.

Once added to `STUDY_LEVEL_ORDER`, the last lesson of `B2` automatically transitions Next to the first lesson of `C1`.

### Adding a new topical category folder
1. Create `src/content/docs/<category-id>/`.
2. **`astro.config.mjs`:** Add an `autogenerate: { directory: '<category-id>' }` group to `sidebar`.
3. **`src/utils/categories.ts`:** Add the display label to `CATEGORY_LABELS`.
4. **`src/utils/category-icons.ts`:** Add SVG icon paths to `CATEGORY_ICON_PATHS` and `SIDEBAR_LABEL_ICON_PATHS`.

### Adding a new non-lesson page
- Pages inside `getting-started/` and `learning-progression/` are automatically excluded from lesson navigation and category eyebrows.
- If you add a new root-level page (alongside `contributing.md` and `acknowledgments.md`), add its slug to the exclusion check in `isGrammarNoteId()` in `src/utils/categories.ts`.

---

## 4. Build-Time Safeguards Reference

Running `npm run build` automatically checks the following and prints `[study-plans]` warnings if anything is out of sync:

| Check | Warning / Failure | Where it runs |
| :--- | :--- | :--- |
| Slug in `STUDY_PLANS` does not exist | `[study-plans] Missing doc "<slug>" ...` | `resolveLevelStudyPlan` (`src/data/study-plans.ts`) |
| Frontmatter `level` does not match `STUDY_PLANS` level | `[study-plans] Level mismatch for "<slug>" ...` | `resolveLevelStudyPlan` (`src/data/study-plans.ts`) |
| Same slug listed twice in a level | `[study-plans] Duplicate slug "<slug>" ...` | `resolveLevelStudyPlan` (`src/data/study-plans.ts`) |
| Grammar note has `level` set but is not in any stage | `[study-plans] N <level> grammar note(s) not assigned to a stage ...` | `resolveLevelStudyPlan` (`src/data/study-plans.ts`) |
| `stage.title` anchor does not match a `##` heading in `learning-progression/<level>.mdx` | `[study-plans] Section anchor "#<slug>" ... not found` | `resolveLevelStudyPlan` (`src/data/study-plans.ts`) |
| `description` > 100 chars, invalid `level`, or invalid `related` slug | Astro / Zod build error | `src/content.config.ts` |
