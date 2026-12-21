---
title: Contribution & Feedback
description: "Where to find the source code, report corrections, and contribute new Khmer grammar notes."
tableOfContents: false
---

Khmer Grammar Wiki is a free, open-source learning resource built with [Astro](https://astro.build/) and [Starlight](https://starlight.astro.build/).

## Source Code

- **GitHub Repository:** [github.com/chandraisloading/khmer-grammar-wiki](https://github.com/chandraisloading/khmer-grammar-wiki)
- **License:** Open-source under the repository's [LICENSE](https://github.com/chandraisloading/khmer-grammar-wiki/blob/main/LICENSE).

## Share Feedback & Request Topics

Spot a typo, a clearer way to explain a grammar point, a romanization improvement, or a native-speed pronunciation nuance?

- **Report an issue or request a grammar point:** [Open a GitHub Issue](https://github.com/chandraisloading/khmer-grammar-wiki/issues/new)
- **Suggest a direct edit:** Click the **Edit page** link at the bottom of any grammar page to open its Markdown file directly on GitHub and propose a change via Pull Request.

## Guidelines for Contributors

1. **Focus on one grammatical structure per page:** Keep each page focused on a single grammatical structure or meaning so it stays easy to search and review. When the same Khmer word has a different grammatical use, split it into its own page and link the pages together via `related`.
2. **Always pair Khmer script with romanization:** Every occurrence of Khmer script—in titles, structure formulas, examples, and inline notes—must include romanization so heritage speakers and learners who cannot read Khmer script can follow every page.
3. **Include native-speed spoken pronunciation:** Whenever everyday spoken pronunciation differs from careful/textbook pronunciation, document both under `## Spoken Pronunciation (Native Speed)`.
4. **Keep page `description` brief (≤ 100 characters):** Write a clear, plain `"How to ..."` summary of what the page covers—prefer brevity, avoid parenthetical side notes, and ground grammar notes with the Khmer term paired with romanization in parentheses (e.g., `ត្រូវតែ (trov-tae)`) rather than repeating `"in Khmer"`.
5. **Keep `related` notes targeted (max 4):** Only link pages that have a directly similar structure, a direct contrast, or are easy to confuse—not topics merely mentioned in an example. Fewer (or 0) related notes is preferred over padding to 4.
6. **Tag with a CEFR level (`A1`–`B2`):** Set `level: A1`, `A2`, `B1`, or `B2` in the page frontmatter (see [How to Use This Wiki](/khmer-grammar-wiki/getting-started/how-to-use/#cefr-difficulty-levels-a1b2) for level guidelines).
7. **Adding audio clips:** Place mono MP3 recordings (~48–64 kbps) in `public/audio/<page-slug>/` and link them in Markdown as `[Play](/audio/<page-slug>/ex1.mp3)`.
