# Contributing to Khmer Grammar Wiki

Thanks for helping improve Khmer Grammar Wiki! For an overview of the site and how to report issues or suggest edits, see the [Contribution & feedback](https://chandraisloading.github.io/khmer-grammar-wiki/contributing/) page.

## License

- **Content** (grammar notes, examples, and audio in `src/content/` and `public/audio/`): [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)
- **Code** (site config, components, plugins, scripts, and styles): All rights reserved (source-available for reference and pull requests)

By submitting a Pull Request, you agree to license your contributions under the repository's [LICENSE](./LICENSE).

## Guidelines for Contributors

1. **Focus on one grammatical structure per page:** Keep each page focused on a single grammatical structure or meaning so it stays easy to search and review. When the same Khmer word has a different grammatical use on an unrelated topic, split it into its own page and cross-reference it with a brief explanatory note and inline link in `## Notes & common mistakes` (or a `:::note` callout for near-identical forms) rather than `related`.
2. **Always pair Khmer script with romanization:** Every occurrence of Khmer script (in titles, structure formulas, examples, and inline notes) must include romanization so heritage speakers and learners who cannot read Khmer script can follow every page. In `## Structure` blockquotes, write plain formulas without backticks or outer bold wrappers, use learner-friendly plain-English slots (`[Who / What]`, `[Action]` covering verb + details, `[Description]`, `[Item]`/`[Topic]`/`[Identity]` instead of `Subject`/`Verb`/`Noun`/`Object`/`Adjective`/`Clause`), and only include `**Label:**` prefixes when there are 2 or more structures (omit headings on single-structure pages). `rehype-structure-blocks.mjs` renders them automatically as clean Textbook Formula Cards.
3. **Follow the standard `title` format (sentence case):** Use `"<English meaning>: <Khmer> (<romanization>)"` in plain sentence case (e.g., `"Must / have to: ត្រូវតែ (trov-tae) / ត្រូវ (trov)"` or `"Progressive aspect: កំពុង (kom-pong)"`), or a plain English title for purely structural patterns with no single Khmer word (e.g., `"Action and result (resultative verbs)"`, `"Basic word order in Khmer"`). Avoid formula syntax such as `+`, placeholder slots (`Action`, `Verb`, `Noun`), or optional parentheses around Khmer words in titles (save formulas for `## Structure`). Do not wrap leading or parenthetical glosses in single quotes; reserve single quotes in titles only for embedded quoted words (e.g., `"Asking 'where?': នៅណា (neuv naa)"`, `"Saying 'yes': ចាស (jaa) & បាទ (baat)"`), and add a short parenthetical qualifier like `(skill)` or `(past)` only when needed to disambiguate. Use sentence case for all headings, callouts, and sidebar labels too.
4. **Keep page `description` brief (≤ 100 characters):** Write a clear, plain `"How to ..."` summary of what the page covers—prefer brevity, avoid parenthetical side notes, and ground grammar notes with the Khmer term paired with romanization in parentheses (e.g., `ត្រូវតែ (trov-tae)`) rather than repeating `"in Khmer"`.
5. **Choose the right category & `sidebar.order`:** Place each page in the folder matching its learner-facing function (see the 15-category guide in [scaffolding-plan.md](./docs/scaffolding-plan.md#40-naming-title-writing-description-and-choosing-a-category)), keep `sentence-basics/` to day-1 A1 essentials, put topic-specific question forms in their topic category rather than `asking-questions/`, and order `sidebar.order` by everyday frequency and A1 → B2 progression.
6. **Use careful/standard romanization by default & include casual pronunciation:** Use careful/standard romanization in `title`, file slugs, structure formulas, and the `Romanization` column of `## Examples`. Whenever the target grammar term has a clear phonetic shift in casual speech, briefly note that shift in `## Meaning & usage`, include casual variants in frontmatter `romanization: [...]` for search, and add a `Casual` column to the `## Examples` table so learners can toggle between **Careful** and **Casual** views.
7. **Keep `## Notes & common mistakes` to 1 to 3 high-value bullets (final section):** Place `## Notes & common mistakes` as the last section on every grammar page (with any `:::note` / `:::tip` callout boxes placed before it) and limit it to **1 to 3 bullets** covering real mistakes, genuinely confusable pairs or same-word/different-topic splits (with a concise 1-sentence explanation and inline link), or non-obvious nuances. Avoid bare `"See ..."` pointers to pages already in `related`, contrasts between unrelated parts of speech, or restating `## Structure`.
8. **Keep `related` notes topic-based (1 to 4 per grammar note):** Include at least 1 and at most 4 pages on the same grammatical topic or direct functional counterparts (same spectrum, direct opposite, or matching question/answer pair), ordered closest match first (then `A1` -> `B2`). Do not link English-translation false friends, incidental words from examples, or unrelated uses of the same Khmer word, and never pad to 4.
9. **Tag with a CEFR level (`A1`–`B2`):** Set `level: A1`, `A2`, `B1`, or `B2` in the page frontmatter (see `src/content/docs/getting-started/how-to-use.md` for level guidelines).
10. **Adding audio clips:** Place mono MP3 recordings (~48–64 kbps) in `public/audio/<page-slug>/` and link them in Markdown as `[Play](/audio/<page-slug>/ex1.mp3)`.

## Romanization Conventions

To keep romanizations consistent and predictable across pages (while retaining alternate spellings in each page's `romanization: [...]` frontmatter array for search):

| Feature | Convention | Examples |
| :--- | :--- | :--- |
| Velars (`ក`/`គ` vs. `ខ`/`ឃ`) | **`k`** vs. **`kh`** | `kaa` (`ការ`), `kruu` (`គ្រូ`), `keng` (`គេង`), `keu` (`គឺ`), `kaw` (`ក៏`); `kheung` (`ខឹង`), `khlah` (`ខ្លះ`), `khmae` (`ខ្មែរ`), `khae` (`ខែ`) |
| Dentals (`ដ` / `ត`·`ទ` / `ថ`·`ធ`) | **`d`** / **`t`** / **`th`** | `dol` (`ដល់`), `dael` (`ដែល`); `teuv` (`ទៅ`), `te` (`ទេ`), `tae` (`តែ`), `taam` (`តាម`), `tich` (`តិច`), `tuoan` (`ទាន់`), `teang` (`ទាំង`); `thngai` (`ថ្ងៃ`), `thaa` (`ថា`), `thveu` (`ធ្វើ`) |
| Bilabials (`ប` / `ព`·`ប៉`·`ប្រ`·`ព្រ` / `ផ`·`ភ`) | **`b`** / **`p`** (`pr`) / **`ph`** | `baan` (`បាន`), `bong` (`បង`); `pii` (`ពី`/`ពីរ`), `pon-tae` (`ប៉ុន្តែ`), `pel` (`ពេល`), `pinh` (`ពេញ`), `prap` (`ប្រាប់`), `pram` (`ប្រាំ`), `proah` (`ព្រោះ`); `phea-saa` (`ភាសា`), `pheuk` (`ផឹក`), `phleang` (`ភ្លៀង`) |
| Palatals (`ច`·`ជ` vs. `ឆ`·`ឈ`) | **`j`** vs. **`ch`** | `jea` (`ជា`), `jeh` (`ចេះ`), `jong` (`ចង់`), `juop` (`ជួប`); `cheu` (`ឈឺ`), `chnganh` (`ឆ្ងាញ់`), `chkae` (`ឆ្កែ`) |
| Palatal nasal (`ញ`) | **`nh`** everywhere | `knhom` (`ខ្ញុំ`), `nham` (`ញ៉ាំ`), `pinh` (`ពេញ`), `minh` (`មិញ`), `tinh` (`ទិញ`), `chnganh` (`ឆ្ងាញ់`) |
| Series-2 `ៅ` & labial glide | **`-euv`** / **`-v`** | `teuv` (`ទៅ`), `neuv` (`នៅ`), `seuv` (`សូវ`), `phleuv` (`ផ្លូវ`), `ey-leuv` (`ឥឡូវ`), `kraov` (`ក្រៅ`), `trov` (`ត្រូវ`) |
| `/iə/` (`ៀ` & Series-2 `ា`) | **`ea`** | `mean` (`មាន`), `rean` (`រៀន`), `teat` (`ទៀត`), `jea` (`ជា`), `phea-saa` (`ភាសា`), `phleang` (`ភ្លៀង`), `ni-yeay` (`និយាយ`) |
| Central vowels (`ឹ`/`ឺ`/`ើ`) | **`eu`** | `yeut` (`យឺត`), `teuk` (`ទឹក`), `kheung` (`ខឹង`), `reung` (`រឿង`), `neung` (`និង`/`នឹង`), `thveu` (`ធ្វើ`), `heul` (`ហឹរ`) |
| Diphthong `ួ` | **`uo`** | `muoy` (`មួយ`), `luoy` (`លុយ`), `puok` (`ពួក`), `juop` (`ជួប`), `khluon` (`ខ្លួន`), `ruoch` (`រួច`) |
| Series-1 `ី` (`/əj/`) vs. `ៃ` (`/aj/`) | **`-ey`** vs. **`-ai`** | `thmey` (`ថ្មី`), `bey` (`បី`), `srey` (`ស្រី`), `ey` (`អី`), `suo-sdey` (`សួស្ដី`), `ka-ra-ney` (`ករណី`); `thngai` (`ថ្ងៃ`), `thlai` (`ថ្លៃ`), `dai` (`ដៃ`) |
| Long vowels (`ា`/`ី`/`ូ`) | **`aa`** / **`ii`** / **`uu`** | `pii` (`ពី`/`ពីរ`), `kaa-fe` (`កាហ្វេ`), `som-raak` (`សម្រាក`), `kruu` (`គ្រូ`), `baay` (`បាយ`) |
| Open `/ɑː/` (`អ`/`អរ`/`ក៏`/Series-1 inherent) | **`aw`** (not `-or`) | `kaw` (`ក៏`), `aw-kun` (`អរគុណ`), `la-aw` (`ល្អ`), `uu-aw` (`អ៊ូអរ`), `skaw` (`ស្ករ`), `saw` (`ស`), `sawh` (`សោះ`) |
| Final `ះ`/`ស់` & `-p`/`-b` | **`-h`** and **`-p`** | `phteah` (`ផ្ទះ`), `ro-boh` (`របស់`), `auh` (`អស់`), `nah` (`ណាស់`); `som-rap` (`សម្រាប់`), `jop` (`ចប់`), `juop` (`ជួប`), `thloap` (`ធ្លាប់`), `teup` (`ទើប`), `ma-hop` (`ម្ហូប`) |
| Syllables & reductions | **`-`** between syllables; **`'`** for dropped vowels | `ni-yeay`, `ro-boh`, `pon-tae`, `kom-pong`, `bon-top`, `kon-laeng`, `pi-baak`; inherent presyllables: `m'neak`, `m'dong`, `s'aek`, `m'nuh`; casual reductions: `d'boung`, `p'hael`, `n'tich` |

### Careful vs. Casual Boundary

Use **Careful/Standard** romanization as the primary form across titles, slugs, structure formulas, and the `Romanization` column of `## Examples`, following this four-tier boundary:

1. **Keep as Standard — Inherent Khmer presyllables / consonant clusters:** Words like `ស្អែក` (*s'aek*), `ម្នាក់` (*m'neak*), `ម្ដង` (*m'dong*), `មនុស្ស` (*m'nuh*), `ផ្អែម` (*ph'aem*), `ម្ទេស` (*m'teh*). These are pronounced with a tight presyllable even in careful speech.
2. **Keep as Standard — Lexicalized colloquial Khmer script:** Words whose Khmer spelling itself reflects the spoken form—e.g., `ហ្មង` (*mong*), `អី` (*ey*), `ម៉េច` (*mech*), `អត់` (*ot*).
3. **Careful in Primary, Truncated in `Casual` — Fast-speech compressions & regional shifts:** e.g., `ប្រហែល` (*pro-hael* → *p'hael*), `ដំបូង` (*dom-boung* → *d'boung*), `បន្តិច` (*bon-tich* → *n'tich*), `អញ្ចឹង` (*an-jung* → *n'jung* / *jung*), `មួយភ្លែត` (*muoy phlet* → *m'phlet*), `មួយថ្ងៃ` (*muoy thngai* → *m'ngai*), `រហូត` (*ro-hoat* → *lo'hoat*), `រវល់` (*ro-vuol* → *l'vuul*), `កំពុង` (*kom-pong* → *k'pong*), `ដែល` (*dael* → *dae*), `ខ្ញុំ` (*knhom* → *nhom*).
4. **Narrow Exception — Sentence-final expressive particles:** `តើ` (*ta* for confirmation/reassurance, rather than textbook *taeu*) and `ម្ល៉េះ` (*meh* for exclamation/frustration, rather than *m'leh*) use their spoken form in titles, slugs, and examples because the textbook pronunciation is never used in that grammatical function, while still noting the careful pronunciation briefly in `## Meaning & usage`.
