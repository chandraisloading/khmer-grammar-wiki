# Audio Generation Guide (Azure AI Speech)

This wiki uses Microsoft Azure AI Speech (**`km-KH-PisethNeural`** and **`km-KH-SreymomNeural`**) to pre-generate **Careful-mode** Khmer audio for example sentences in `## Examples` tables.

MP3s are content-hashed (`sha256(normalizedKhmer).slice(0, 12)`), stored in `public/audio/careful/` with voice tags (`<hash>-voice1.mp3`, `<hash>-voice2.mp3`, `<hash>-dialogue.mp3`), and indexed in [`src/data/audio-manifest.json`](./src/data/audio-manifest.json). At build time, [`src/plugins/rehype-example-audio.mjs`](./src/plugins/rehype-example-audio.mjs) automatically wraps each matching Khmer phrase and an inline speaker icon in a single clickable, dotted-underlined button (and strips `<code>` pill styling from audio-enabled Khmer spans)—no manual Markdown audio links are needed.

---

## 1. One-Time Azure Setup

1. Go to [portal.azure.com](https://portal.azure.com) and create a **Speech services** resource (you need an Azure subscription; Free Trial or Pay-As-You-Go works).
2. Choose **Pricing tier: Free F0** (500,000 neural characters/month free; the entire wiki is ~17,000 characters, ~3.5% of the monthly quota).
3. Open your Speech resource → **Keys and Endpoint** and copy **KEY 1** and **Location/Region** (lowercase slug, e.g. `southeastasia` or `eastus`).
4. Create a local `.env` file (gitignored):
   ```bash
   cp .env.example .env
   ```
   Fill in your credentials in `.env`:
   ```env
   AZURE_SPEECH_KEY=your_key_here
   AZURE_SPEECH_REGION=southeastasia
   ```

---

## 2. Common Commands

### Preview without calling Azure (`--dry-run`)
Checks all `## Examples` tables, reports counts and character usage, and previews multi-line `<br>` dialogue SSML:
```bash
npm run audio:dry-run
```

### Generate audio for a single page (recommended while reviewing)
```bash
node scripts/generate-audio.mjs --file src/content/docs/sentence-basics/negation-te.md
```

### Generate audio for the entire wiki
Only synthesizes missing sentences; already-generated hashes are skipped automatically:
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

### Prune orphaned MP3s (after editing or deleting old example sentences)
Removes MP3 files and manifest entries no longer referenced by any doc (full-wiki mode only):
```bash
node scripts/generate-audio.mjs --prune
```

> **Tip:** `generate-audio.mjs` automatically clears Astro 5's `node_modules/.astro/data-store.json` cache after updating `audio-manifest.json`. If you edit `src/plugins/rehype-example-audio.mjs` directly, run `npx astro build --force` (or `npx astro dev --force`) to regenerate cached Markdown HTML. If your browser still plays an old version of a regenerated clip, do a hard refresh (`Cmd+Shift+R` / `Ctrl+Shift+R`).

---

## 3. Voice Selection, Pronunciation & Pause Overrides

### Automatic Voice Selection
By default, `generate-audio.mjs` automatically balances **`km-KH-PisethNeural`** (male) and **`km-KH-SreymomNeural`** (female) using this priority order:

1. **Per-sentence override:** A `voice` field in [`src/data/audio-overrides.json`](./src/data/audio-overrides.json) always wins.
2. **CLI flag:** Passing `--voice <name>` forces a single voice for all non-overridden sentences in that run.
3. **Gendered polite particles:** Sentences containing `ចាស` (*jaa*) automatically use `km-KH-SreymomNeural`, and sentences containing `បាទ` (*baat*) automatically use `km-KH-PisethNeural`.
4. **Row-by-row alternation:** Gender-neutral examples strictly alternate within each page (**1st → Piseth, 2nd → Sreymom, 3rd → Piseth, 4th → Sreymom, …**).
5. **Multi-line dialogues (`<br>` / `A:` & `B:`):** Speakers `A` and `B` automatically alternate between Piseth and Sreymom within the same clip (still respecting `ចាស` / `បាទ` per turn) and are saved as `public/audio/careful/<hash>-dialogue.mp3`.

> **Note:** All Careful-mode clips live in `public/audio/careful/` with a voice suffix (`-voice1` = Piseth, `-voice2` = Sreymom, `-dialogue` = multi-voice). When a sentence switches to a different voice (for example, after adding a `voice` override), `generate-audio.mjs` automatically deletes the superseded MP3.

### Overrides (`audio-overrides.json`)
If a voice rushes a clause boundary, mis-segments a Khmer word, needs a specific speaker or rate, or needs a custom pause, add an entry to [`src/data/audio-overrides.json`](./src/data/audio-overrides.json) keyed by the **exact Khmer text** from the table (no Markdown changes required):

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

> **Phonetic TTS Overrides vs. Dictionary Spelling:** Keep standard Khmer dictionary spelling in the Markdown tables and use `"text"` in [`src/data/audio-overrides.json`](./src/data/audio-overrides.json) when a word's spoken pronunciation differs from how Azure TTS reads its spelling. For example, `ហឹរ` (*heul*, "spicy") is the correct Chuon Nath dictionary spelling, but TTS drops the final `រ` and reads it as *heu*—so we keep `ហឹរ` on the page and substitute `\u200Bហឹល\u200B` in `audio-overrides.json` for synthesis.

### Built-in SSML Rules
- **Khmer clause spaces:** Spaces within a Khmer sentence (not already following `។`, `?`, `!`, or `…`) automatically insert a `250ms` pause (`<break time="250ms"/>`), matching how Khmer uses spaces as clause/comma breaks.
- **Dialogue turns (`<br>`):** Multi-line cells using `<br>` automatically emit separate `<voice>` blocks for `A` and `B` with a `500ms` pause (`<break time="500ms"/>`) between turns.
- **Speaker labels (`A:`, `B:`):** Leading `A: ` / `B: ` prefixes are stripped from SSML so they aren't spoken aloud while staying visible in the table.
- **Default rate:** Configured in [`src/utils/audio-text.mjs`](./src/utils/audio-text.mjs) (`-15%`).

---

## 4. UI Rendering & Careful vs. Casual Mode Behavior

- **Clickable underlined Khmer phrases:** [`src/plugins/rehype-example-audio.mjs`](./src/plugins/rehype-example-audio.mjs) wraps audio-enabled Khmer text (`<span class="audio-play-btn__text">`) and its trailing speaker icon (`<span class="audio-play-btn__icon">`) inside a single inline `<button class="audio-play-btn audio-play-btn--inline audio-play-btn--phrase">` so learners can click anywhere on the Khmer text or icon to play/stop audio.
- **Styling conventions ([`src/styles/custom.css`](./src/styles/custom.css)):**
  - Audio-enabled Khmer phrases use `Noto Sans Khmer` with a subtle **dotted underline** (`text-underline-offset: 0.35em` so it clears Khmer subscripts/*coeng*) that turns **solid accent** with a soft background tint on hover and while playing (`[aria-pressed='true']`).
  - **Automatic `<code>` unwrapping:** Any Khmer `<code>` span that matches an audio manifest entry (in `Khmer` columns or inline Khmer `<code>` on pages with `audioAllTables: true` in frontmatter) has its `<code>` tag unwrapped at build time so it renders cleanly without a monospace code pill. Non-audio `<code>` remains untouched.
  - **Edge cases:** If a Khmer cell contains a nested link (`<a>`), the plugin falls back to appending a standalone icon-only button (`audio-play-btn--inline`) to avoid invalid nested interactive HTML. In [`public/scripts/audio-player.js`](./public/scripts/audio-player.js), dragging to select text inside a button suppresses playback so learners can still copy Khmer text.
- **Careful vs. Casual mode:**
  - Tables with a **Careful / Casual** toggle automatically disable `data-careful-only` buttons when switched to **Casual** mode (and stop playback if a clip is playing). The Khmer text stays at full opacity with the dotted underline removed, while **only the speaker icon dims**.
  - Tables without a `Casual` column are treated as Careful-only and keep their audio enabled.
  - [`src/data/audio-manifest.json`](./src/data/audio-manifest.json) is grouped by page slug (e.g. `"sentence-basics/negation-te"`) with each entry containing `{ "text", "careful": "careful/<hash>-<voice1|voice2|dialogue>.mp3", "voice", "rate" }` (multi-voice dialogues record `"voice": "km-KH-PisethNeural+km-KH-SreymomNeural"` or vice versa), so `casual` audio clips can be added in the future without changing the schema.

---

## 5. Migrating MP3s Out of Git Later

[`src/data/audio-manifest.json`](./src/data/audio-manifest.json) stores only relative paths (`careful/<hash>-<voice1|voice2|dialogue>.mp3`). [`astro.config.mjs`](./astro.config.mjs) resolves them against `AUDIO_BASE_URL` (defaulting to `/khmer-grammar-wiki/audio`).

To move MP3s to Cloudflare R2, S3, or another CDN later:
1. Upload `public/audio/` to your bucket/CDN.
2. Set `AUDIO_BASE_URL=https://your-cdn-domain.com` in your build environment / GitHub Actions workflow.
3. Remove `public/audio/` from git.
