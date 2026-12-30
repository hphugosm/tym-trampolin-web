# SHAKE · The AI Trick That Works by Refusing to Help You

The [English article](https://tymtrampolin.cz/blog/the-ai-trick-that-works-by-refusing-to-help-you/) and its [Czech version](https://tymtrampolin.cz/cs/blog/ai-ktera-pomaha-tim-ze-neporadi/) share one editorial identity. Keep both paths stable for existing bookmarks and printed links. The [October 2026 online article in SHAKE](https://sites.google.com/acga.cz/shake-magazine-october-2026/home/tech-corner) credits Hugo Kubíček. No print issue or page numbers are asserted.

## What the exercise illustrates

The [working paper](https://api.crossref.org/works/10.2139/ssrn.5604932) credits Stefanos Poulidis, Hamsa Bastani and Osbert Bastani. The [2026 proceedings record](https://api.crossref.org/works/10.5465/AMPROC.2026.383bp) lists Stefanos Poulidis and Osbert Bastani. Cite each version separately. The chart uses the two conditions shown on [the study site](https://stefanospoulidis.github.io/aichesstraining/). Hugo wrote the original school article. Codex edited the web adaptation. The short jacket-price exercise is an editorial suggestion for readers. The study did not evaluate a 30-second rule. Preserve this distinction in translations, captions and social copy.

## Source files

- [en.md](src/content/blog/the-ai-trick-that-works-by-refusing-to-help-you/en.md) and [cs.md](src/content/blog/the-ai-trick-that-works-by-refusing-to-help-you/cs.md) contain the two article bodies. In each, keep the markers `<!-- shake:results -->`, `<!-- shake:challenge -->` and `<!-- shake:closing -->` once each, in that order.
- [blog-slugs.json](src/i18n/blog-slugs.json) maps the folder ID to each public URL. [BlogArticle.astro](src/components/site/BlogArticle.astro) selects the feature template. Ordinary posts use `standard`.
- [ShakeArticle.astro](src/components/shake/ShakeArticle.astro) composes the article inside the common navigation, metadata and footer. [shake-study.ts](src/data/shake-study.ts) supplies both languages, the complete study prompt, sources, chart and challenge. [Client logic](src/scripts/shake-study.ts) controls the countdown, hints, tabs and copying.
- The [material generator](../tools/portfolio/social.mjs) renders both social covers. Its [instructions](README.md) also cover the public print set.

## Verification

Run the [site checks and packaged browser suite](README.md). In both languages verify the archive link, main headline, reading progress, countdown, hints, solution, reset, comparison tabs and manual clipboard fallback. The response and optional explanation stay in the page. A disabled-script session must still be able to read the question, reveal the solution and copy the prompt as text. For print, test the actual final public URL on a phone before distributing new QR codes.
