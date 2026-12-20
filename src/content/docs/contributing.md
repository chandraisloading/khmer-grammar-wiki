---
title: Contribution & Feedback
description: Where to find the Khmer Grammar Wiki source code, report corrections, and contribute new grammar notes on GitHub.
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
4. **Adding audio clips:** Place mono MP3 recordings (~48–64 kbps) in `public/audio/<page-slug>/` and link them in Markdown as `[Play](/audio/<page-slug>/ex1.mp3)`.
