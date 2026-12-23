# Contributing to Khmer Grammar Wiki

Thanks for helping improve Khmer Grammar Wiki! For an overview of the site and how to report issues or suggest edits, see the [Contribution & Feedback](https://chandraisloading.github.io/khmer-grammar-wiki/contributing/) page.

## License

- **Content** (grammar notes, examples, and audio in `src/content/` and `public/audio/`): [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)
- **Code** (site config, components, plugins, scripts, and styles): MIT License

By submitting a Pull Request, you agree to license your contributions under the repository's [LICENSE](./LICENSE).

## Guidelines for Contributors

1. **Focus on one grammatical structure per page:** Keep each page focused on a single grammatical structure or meaning so it stays easy to search and review. When the same Khmer word has a different grammatical use, split it into its own page and link the pages together via `related`.
2. **Always pair Khmer script with romanization:** Every occurrence of Khmer script—in titles, structure formulas, examples, and inline notes—must include romanization so heritage speakers and learners who cannot read Khmer script can follow every page.
3. **Follow the standard `title` format:** Use `"<English Meaning>: <Khmer> (<romanization>)"`—wrap direct English glosses in single quotes (e.g., `"'Must / Have To': ត្រូវ(តែ) (trov(-dtae))"`) or use plain title case for structural topics (e.g., `"Progressive Aspect: កំពុង (kom-bpong)"`), adding a short parenthetical qualifier only when needed to disambiguate.
4. **Keep page `description` brief (≤ 100 characters):** Write a clear, plain `"How to ..."` summary of what the page covers—prefer brevity, avoid parenthetical side notes, and ground grammar notes with the Khmer term paired with romanization in parentheses (e.g., `ត្រូវតែ (trov-dtae)`) rather than repeating `"in Khmer"`.
5. **Choose the right category & `sidebar.order`:** Place each page in the folder matching its learner-facing function (see the 15-category guide in [scaffolding-plan.md](./scaffolding-plan.md#40-naming-title-writing-description-and-choosing-a-category)), keep `sentence-basics/` to day-1 A1 essentials, put topic-specific question forms in their topic category rather than `asking-questions/`, and order `sidebar.order` by everyday frequency and A1 → B2 progression.
6. **Use careful/standard romanization by default & include casual pronunciation:** Use careful/standard romanization in `title`, file slugs, structure formulas, and the `Romanization` column of `## Examples`. Whenever the target grammar term has a clear phonetic shift in casual speech, briefly note that shift in `## Meaning & Usage`, include casual variants in frontmatter `romanization: [...]` for search, and add a `Casual` column to the `## Examples` table so learners can toggle between **Careful** and **Casual** views.
7. **Keep `related` notes targeted (max 4):** Only link pages that have a directly similar structure, a direct contrast, or are easy to confuse—not topics merely mentioned in an example. Fewer (or 0) related notes is preferred over padding to 4.
8. **Tag with a CEFR level (`A1`–`B2`):** Set `level: A1`, `A2`, `B1`, or `B2` in the page frontmatter (see `src/content/docs/getting-started/how-to-use.md` for level guidelines).
9. **Adding audio clips:** Place mono MP3 recordings (~48–64 kbps) in `public/audio/<page-slug>/` and link them in Markdown as `[Play](/audio/<page-slug>/ex1.mp3)`.

## Romanization Conventions

To keep romanizations consistent and predictable across pages (while retaining alternate spellings in each page's `romanization: [...]` frontmatter array for search):

| Feature | Convention | Examples |
| :--- | :--- | :--- |
| Velars (`ក`/`គ` vs. `ខ`/`ឃ`) | **`k`** vs. **`kh`** | `kaa` (`ការ`), `kruu` (`គ្រូ`), `keng` (`គេង`), `keu` (`គឺ`), `kaw` (`ក៏`); `kheung` (`ខឹង`), `khlah` (`ខ្លះ`), `khmae` (`ខ្មែរ`), `khae` (`ខែ`) |
| Dentals (`ដ` / `ត`·`ទ` / `ថ`·`ធ`) | **`d`** / **`dt`** / **`t`** | `dol` (`ដល់`), `dael` (`ដែល`); `dteuv` (`ទៅ`), `dte` (`ទេ`), `dtae` (`តែ`), `dtaam` (`តាម`), `dtik` (`តិច`), `dtuoan` (`ទាន់`), `dteang` (`ទាំង`); `tngai` (`ថ្ងៃ`), `taa` (`ថា`), `tveu` (`ធ្វើ`) |
| Bilabials (`ប` / `ព`·`ប៉` / `ប្រ`·`ព្រ` / `ផ`·`ភ`) | **`b`** / **`bp`** / **`br`** / **`p`** | `baan` (`បាន`), `bong` (`បង`); `bpii` (`ពី`/`ពីរ`), `bpon-dtae` (`ប៉ុន្តែ`), `bpel` (`ពេល`), `bpinh` (`ពេញ`); `brap` (`ប្រាប់`), `bram` (`ប្រាំ`), `broah` (`ព្រោះ`); `pea-saa` (`ភាសា`), `peuk` (`ផឹក`), `pleang` (`ភ្លៀង`) |
| Palatals (`ច`·`ជ` vs. `ឆ`·`ឈ`) | **`j`** vs. **`ch`** | `jea` (`ជា`), `jeh` (`ចេះ`), `jong` (`ចង់`), `juop` (`ជួប`); `cheu` (`ឈឺ`), `chnganh` (`ឆ្ងាញ់`), `chkae` (`ឆ្កែ`) |
| Palatal nasal (`ញ`) | **`nh`** everywhere | `knhom` (`ខ្ញុំ`), `nham` (`ញ៉ាំ`), `bpinh` (`ពេញ`), `minh` (`មិញ`), `dtinh` (`ទិញ`), `chnganh` (`ឆ្ងាញ់`) |
| Series-2 `ៅ` & labial glide | **`-euv`** / **`-v`** | `dteuv` (`ទៅ`), `neuv` (`នៅ`), `seuv` (`សូវ`), `pleuv` (`ផ្លូវ`), `ey-leuv` (`ឥឡូវ`), `kraov` (`ក្រៅ`), `trov` (`ត្រូវ`) |
| `/iə/` (`ៀ` & Series-2 `ា`) | **`ea`** | `mean` (`មាន`), `rean` (`រៀន`), `dteat` (`ទៀត`), `jea` (`ជា`), `pea-saa` (`ភាសា`), `pleang` (`ភ្លៀង`), `ni-yeay` (`និយាយ`) |
| Central vowels (`ឹ`/`ឺ`/`ើ`) | **`eu`** | `yeut` (`យឺត`), `dteuk` (`ទឹក`), `kheung` (`ខឹង`), `reung` (`រឿង`), `neung` (`និង`/`នឹង`), `tveu` (`ធ្វើ`), `heul` (`ហឹរ`) |
| Diphthong `ួ` | **`uo`** | `muoy` (`មួយ`), `luoy` (`លុយ`), `bpuok` (`ពួក`), `juop` (`ជួប`), `khluon` (`ខ្លួន`), `ruoch` (`រួច`) |
| Long vowels (`ា`/`ី`/`ូ`) | **`aa`** / **`ii`** / **`uu`** | `bpii` (`ពី`/`ពីរ`), `kaa-fe` (`កាហ្វេ`), `som-raak` (`សម្រាក`), `kruu` (`គ្រូ`), `baay` (`បាយ`) |
| Final `ះ`/`ស់` & `-p`/`-b` | **`-h`** and **`-p`** | `pteah` (`ផ្ទះ`), `ro-boh` (`របស់`), `auh` (`អស់`), `nah` (`ណាស់`); `som-rap` (`សម្រាប់`), `jop` (`ចប់`), `juop` (`ជួប`), `tloap` (`ធ្លាប់`), `dteup` (`ទើប`), `ma-hop` (`ម្ហូប`) |
| Syllables & reductions | **`-`** between syllables; **`'`** for dropped vowels | `ni-yeay`, `ro-boh`, `bpon-dtae`, `kom-bpong`, `bon-dtop`, `kon-laeng`, `bpi-baak`; inherent presyllables: `m'neak`, `m'dong`, `s'aek`, `m'nuh`; casual reductions: `d'boung`, `b'hael`, `n'dtik` |

### Careful vs. Casual Boundary

Use **Careful/Standard** romanization as the primary form across titles, slugs, structure formulas, and the `Romanization` column of `## Examples`, following this four-tier boundary:

1. **Keep as Standard — Inherent Khmer presyllables / consonant clusters:** Words like `ស្អែក` (*s'aek*), `ម្នាក់` (*m'neak*), `ម្ដង` (*m'dong*), `មនុស្ស` (*m'nuh*), `ផ្អែម` (*p'aem*), `ម្ទេស` (*m'teh*). These are pronounced with a tight presyllable even in careful speech.
2. **Keep as Standard — Lexicalized colloquial Khmer script:** Words whose Khmer spelling itself reflects the spoken form—e.g., `ហ្មង` (*mong*), `អី` (*ey*), `ម៉េច` (*mich*), `អត់` (*ot*).
3. **Careful in Primary, Truncated in `Casual` — Fast-speech compressions & regional shifts:** e.g., `ប្រហែល` (*bro-hael* → *b'hael*), `ដំបូង` (*dom-boung* → *d'boung*), `បន្តិច` (*bon-dtik* → *n'dtik*), `អញ្ចឹង` (*an-jung* → *n'jung* / *jung*), `មួយភ្លែត` (*muoy plet* → *m'plet*), `មួយថ្ងៃ` (*muoy tngai* → *m'ngai*), `រហូត` (*ro-hoat* → *lo'hoat*), `រវល់` (*ro-vuol* → *l'vuul*), `កំពុង` (*kom-bpong* → *k'bpong*), `ដែល` (*dael* → *dae*), `ខ្ញុំ` (*knhom* → *nhom*).
4. **Narrow Exception — Sentence-final expressive particles:** `តើ` (*dta* for confirmation/reassurance, rather than textbook *dtaeu*) and `ម្ល៉េះ` (*meh* for exclamation/frustration, rather than *m'leh*) use their spoken form in titles, slugs, and examples because the textbook pronunciation is never used in that grammatical function, while still noting the careful pronunciation briefly in `## Meaning & Usage`.
