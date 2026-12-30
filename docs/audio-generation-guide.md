# Audio Generation Guide (Azure AI Speech)

This wiki uses Microsoft Azure AI Speech (**`km-KH-PisethNeural`** and **`km-KH-SreymomNeural`**) to pre-generate **Careful-mode** Khmer audio for example sentences in `## Examples` tables and target Khmer tokens in `## Structure` Formula Cards.

MP3s are content-hashed (`sha256(normalizedKhmer).slice(0, 12)`), stored in `public/audio/careful/` with voice tags (`<hash>-voice1.mp3`, `<hash>-voice2.mp3`, `<hash>-dialogue.mp3`), and indexed in [`src/data/audio-manifest.json`](../src/data/audio-manifest.json). At build time, [`src/plugins/rehype-example-audio.mjs`](../src/plugins/rehype-example-audio.mjs) automatically wraps each matching Khmer phrase and an inline speaker icon in a single clickable, dotted-underlined button (and strips `<code>` pill styling from audio-enabled Khmer spans)—no manual Markdown audio links are needed.

---

## 1. Common Commands

### Preview without calling Azure (`--dry-run`)
Checks all `## Examples` tables, reports counts and character usage, and previews multi-line `<br>` dialogue SSML:
```bash
npm run audio:dry-run
```

### Generate audio for a single page (default)
Always default to single-page generation when editing or reviewing pages. Do not run full-wiki generation unless explicitly asked to generate audio for the entire wiki:
```bash
node scripts/generate-audio.mjs --file src/content/docs/sentence-basics/negation-te.md
```

### Generate audio for the entire wiki (only when explicitly requested)
Synthesizes all missing sentences across every page in the wiki; already-generated hashes are skipped automatically:
```bash
npm run audio:generate
```

### Force regenerate a page (e.g., after editing `audio-overrides.json` or changing speaking rate)
```bash
node scripts/generate-audio.mjs --file src/content/docs/sentence-basics/negation-te.md --force
```

### Override speaking rate (default is `-15%`)
```bash
node scripts/generate-audio.mjs --file src/content/docs/sentence-basics/negation-te.md --rate -10% --force
```

### Force a single voice (default is auto-alternating Piseth & Sreymom)
```bash
node scripts/generate-audio.mjs --file src/content/docs/sentence-basics/negation-te.md --voice km-KH-SreymomNeural --force
```

### Prune orphaned MP3s (full-wiki mode only; runs full-wiki generation first)
Removes MP3 files and manifest entries no longer referenced by any doc. **Warning:** Because `--prune` runs in full-wiki mode, it generates all missing audio clips across the entire wiki before pruning. Only run this when you intentionally want to generate audio for the full wiki:
```bash
node scripts/generate-audio.mjs --prune
```

> **Tip:** `generate-audio.mjs` automatically clears Astro 5's `node_modules/.astro/data-store.json` cache after updating `audio-manifest.json`. If you edit `src/plugins/rehype-example-audio.mjs` directly, run `npx astro build --force` (or `npx astro dev --force`) to regenerate cached Markdown HTML. If your browser still plays an old version of a regenerated clip, do a hard refresh (`Cmd+Shift+R` / `Ctrl+Shift+R`).

---

## 2. Voice Selection, Pronunciation & Pause Overrides

### Automatic Voice Selection
By default, `generate-audio.mjs` automatically balances **`km-KH-PisethNeural`** (male) and **`km-KH-SreymomNeural`** (female) using this priority order:

1. **Per-sentence override:** A `voice` field in [`src/data/audio-overrides.json`](../src/data/audio-overrides.json) always wins.
2. **CLI flag:** Passing `--voice <name>` forces a single voice for all non-overridden sentences in that run.
3. **Gendered polite particles:** Sentences containing `ចាស` (*jaa*) automatically use `km-KH-SreymomNeural`, and sentences containing `បាទ` (*baat*) automatically use `km-KH-PisethNeural`.
4. **Row-by-row alternation:** Gender-neutral examples strictly alternate within each page (**1st → Piseth, 2nd → Sreymom, 3rd → Piseth, 4th → Sreymom, …**).
5. **Multi-line dialogues (`<br>` / `A:` & `B:`):** Speakers `A` and `B` automatically alternate between Piseth and Sreymom within the same clip (still respecting `ចាស` / `បាទ` per turn) and are saved as `public/audio/careful/<hash>-dialogue.mp3`.

> **Note:** All Careful-mode clips live in `public/audio/careful/` with a voice suffix (`-voice1` = Piseth, `-voice2` = Sreymom, `-dialogue` = multi-voice). When a sentence switches to a different voice (for example, after adding a `voice` override), `generate-audio.mjs` automatically deletes the superseded MP3.

### Overrides (`audio-overrides.json`)
If a voice rushes a clause boundary, mis-segments a Khmer word, needs a specific speaker or rate, or needs a custom pause, add an entry to [`src/data/audio-overrides.json`](../src/data/audio-overrides.json) keyed by the **exact Khmer text** from the table (no Markdown changes required):

```json
{
  "ម៉ាក់សប្បាយចិត្តដែលបានកូនមកផ្ទះ។": {
    "voice": "km-KH-SreymomNeural",
    "rate": "-10%"
  },
  "អត់ទេ អរគុណ។": {
    "ssml": "អត់ទេ<break time=\"250ms\"/>អរគុណ។"
  },
  "Example with ambiguous word boundary": {
    "text": "Insert zero-width spaces (\u200B) where word boundaries should be"
  },
  "Sentence to exclude from audio": {
    "skip": true
  }
}
```

Then regenerate that page with `--force`:
```bash
node scripts/generate-audio.mjs --file src/content/docs/<category>/<page>.md --force
```

> **Phonetic TTS Overrides vs. Dictionary Spelling:** Keep standard Khmer dictionary spelling in the Markdown tables and use `"text"` in [`src/data/audio-overrides.json`](../src/data/audio-overrides.json) when a word's spoken pronunciation differs from how Azure TTS reads its spelling. For example, `ហឹរ` (*heul*, "spicy") is the correct Chuon Nath dictionary spelling, but TTS drops the final `រ` and reads it as *heu*, so we keep `ហឹរ` on the page and substitute `\u200Bហឹល\u200B` in `audio-overrides.json` for synthesis.
>
> **Khmer Repetition Mark (`ៗ`, *lek too*):** Azure's Khmer neural voices do not reliably expand `ៗ` (U+17D7) and often drop the repeated word or misread it (for example, reading `ដំបូងៗ` as a single *dom-boung* or `តិចៗ` as a single *tich*). Keep standard `ៗ` spelling in the Markdown docs. [`src/utils/audio-text.mjs`](../src/utils/audio-text.mjs) automatically expands standalone `<word>ៗ` tokens (such as `## Structure` chips) to `<word>\u200B<word>` and expands common reduplicated words (`ដំបូងៗ`, `តិចៗ`, `ផ្សេងៗ`, `យឺតៗ`, `ថ្មីៗ`, `យូរៗ`, `ទៅៗ`) inside longer sentences with zero-width space boundaries. If you introduce a new reduplicated word mid-sentence, add it to `KNOWN_REDUPLICATIONS` in [`src/utils/audio-text.mjs`](../src/utils/audio-text.mjs) (or add a `"text"` override in [`src/data/audio-overrides.json`](../src/data/audio-overrides.json)) and regenerate that page with `--force`.
>
> **Silent-Final-`រ` Word Boundaries (e.g., `ពីរបី` *pii-bey*):** Without explicit word boundaries, Azure TTS can attach the silent final `រ` of `ពីរ` (*pii*, "two") to the following consonant `ប` and misread `ពីរបី` as `ពី` + `របី` (*pii ri-bey*). Keep standard `ពីរបី` spelling in the Markdown tables; [`src/utils/audio-text.mjs`](../src/utils/audio-text.mjs) automatically inserts zero-width spaces (`\u200Bពីរ\u200Bបី\u200B`) during SSML generation, and similar boundary mis-segmentations can be fixed in [`src/data/audio-overrides.json`](../src/data/audio-overrides.json) with `\u200B`.
>
> **Bare `ឬ` (*reu*, "or") Word Boundaries:** Without explicit word boundaries, Azure TTS can swallow or blur bare `ឬ` (U+17AC) between adjacent words (for example, reading `កាហ្វេឬតែ?` almost like *kaa-fe tae?*). Keep standard `ឬ` spelling in the Markdown tables and wrap `ឬ` with zero-width spaces (`\u200Bឬ\u200B`) in a `"text"` override in [`src/data/audio-overrides.json`](../src/data/audio-overrides.json) rather than adding an SSML `<break>`, which introduces an unnatural pause.

### Built-in SSML Rules
- **Khmer sentence pauses (same speaker):** Spaces following `។`, `!`, or `…` within the same speaker voice automatically insert a `300ms` pause (`<break time="300ms"/>`) so Azure TTS does not rush across sentence boundaries. Spaces following `?` do **not** add an extra `<break>` because Azure TTS already inserts its own natural pause after question marks (stacking `300ms` on top makes the gap too long).
- **Khmer clause spaces:** Spaces within a Khmer sentence (not following `។`, `?`, `!`, or `…`) automatically insert a `250ms` pause (`<break time="250ms"/>`), matching how Khmer uses spaces as clause/comma breaks.
- **`ពីរបី` (*pii-bey*) word boundaries:** `ពីរបី` automatically receives zero-width space boundaries (`\u200Bពីរ\u200Bបី\u200B`) in SSML so Azure TTS does not mis-segment it as `ពី` + `របី` (*pii ri-bey*).
- **Khmer repetition mark (`ៗ`, *lek too*):** Standalone `<word>ៗ` tokens automatically expand to `<word>\u200B<word>` in SSML, and common reduplicated words (`ដំបូងៗ`, `តិចៗ`, `ផ្សេងៗ`, `យឺតៗ`, `ថ្មីៗ`, `យូរៗ`, `ទៅៗ`) automatically expand with `\u200B` boundaries inside full sentences so Azure TTS speaks both repetitions.
- **Dialogue turns (`<br>`):** Multi-line cells using `<br>` automatically emit separate `<voice>` blocks for `A` and `B` with `<mstts:silence type="Tailing-exact" value="200ms"/>` on non-final turns and `<mstts:silence type="Leading-exact" value="0ms"/>` on subsequent turns (a brief `200ms` pause between speakers, overriding Azure's longer default voice-switch silence).
- **Speaker labels (`**A:**`, `**B:**`):** Always bold `**A:**` / `**B:**` in `## Examples` dialogue rows; Markdown bolding and leading `A: ` / `B: ` prefixes are stripped automatically from SSML so they aren't spoken aloud while staying visible in the table.
- **Default rate:** Configured in [`src/utils/audio-text.mjs`](../src/utils/audio-text.mjs) (`-15%`).

---

## 3. UI Rendering & Careful vs. Casual Mode Behavior

- **Clickable underlined Khmer phrases:** [`src/plugins/rehype-example-audio.mjs`](../src/plugins/rehype-example-audio.mjs) wraps audio-enabled Khmer text (`<span class="audio-play-btn__text">`) and its trailing speaker icon (`<span class="audio-play-btn__icon">`) inside a single inline `<button class="audio-play-btn audio-play-btn--inline audio-play-btn--phrase">` so learners can click anywhere on the Khmer text or icon to play/stop audio.
- **Styling conventions ([`src/styles/custom.css`](../src/styles/custom.css)):**
  - Audio-enabled Khmer phrases use `Noto Sans Khmer` with a subtle **dotted underline** (`text-underline-offset: 0.35em` so it clears Khmer subscripts/*coeng*) that turns **solid accent** with a soft background tint on hover and while playing (`[aria-pressed='true']`).
  - **Automatic `<code>` unwrapping:** Any Khmer `<code>` span that matches an audio manifest entry (in `Khmer` columns or inline Khmer `<code>` on pages with `audioAllTables: true` in frontmatter) has its `<code>` tag unwrapped at build time so it renders cleanly without a monospace code pill. Non-audio `<code>` remains untouched.
  - **Edge cases:** If a Khmer cell contains a nested link (`<a>`), the plugin falls back to appending a standalone icon-only button (`audio-play-btn--inline`) to avoid invalid nested interactive HTML. In [`public/scripts/audio-player.js`](../public/scripts/audio-player.js), dragging to select text inside a button suppresses playback so learners can still copy Khmer text.
- **Structure Formula Card audio:** Because `rehypeStructureBlocks` runs before `rehypeExampleAudio` in `astro.config.mjs`, any `.kgw-token__km` span inside `.kgw-structure-card` whose normalized Khmer text (with inline optional parentheses `(` `)` stripped) matches an entry in `audio-manifest.json` is automatically wrapped in a clickable `.audio-play-btn--structure` button. In `custom.css`, `.kgw-token__rom` applies `padding-inline-end: 1.35rem` when its token has audio so the romanization stays centered directly beneath the Khmer letters.
- **Careful vs. Casual mode:**
  - Tables with a **Careful / Casual** toggle automatically disable `data-careful-only` buttons when switched to **Casual** mode (and stop playback if a clip is playing). The Khmer text stays at full opacity with the dotted underline removed, while **only the speaker icon dims**.
  - Tables without a `Casual` column are treated as Careful-only and keep their audio enabled.
  - [`src/data/audio-manifest.json`](../src/data/audio-manifest.json) is grouped by page slug (e.g. `"sentence-basics/negation-te"`) with each entry containing `{ "text", "careful": "careful/<hash>-<voice1|voice2|dialogue>.mp3", "voice", "rate" }` (multi-voice dialogues record `"voice": "km-KH-PisethNeural+km-KH-SreymomNeural"` or vice versa), so `casual` audio clips can be added in the future without changing the schema.

---

## 4. Migrating MP3s Out of Git Later

[`src/data/audio-manifest.json`](../src/data/audio-manifest.json) stores only relative paths (`careful/<hash>-<voice1|voice2|dialogue>.mp3`). [`astro.config.mjs`](../astro.config.mjs) resolves them against `AUDIO_BASE_URL` (defaulting to `/khmer-grammar-wiki/audio`).

To move MP3s to Cloudflare R2, S3, or another CDN later:
1. Upload `public/audio/` to your bucket/CDN.
2. Set `AUDIO_BASE_URL=https://your-cdn-domain.com` in your build environment / GitHub Actions workflow.
3. Remove `public/audio/` from git.
