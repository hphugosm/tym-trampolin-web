# Tým Trampolín • We take leaps.

Dvojjazyčné portfolio studentského technologického týmu založeného v Praze. Anglické stránky začínají na [tymtrampolin.cz](https://tymtrampolin.cz/), české pod [adresou /cs/](https://tymtrampolin.cz/cs/). Hlavní aplikace je v [tym-trampolin-astro](tym-trampolin-astro/README.md).

## Místní náhled před vydáním

Použijte Node.js 22.12 nebo novější, npm a Python 3.9 nebo novější. Pro vývoj stačí po instalaci spustit `npm run dev`. Následující příkazy zkontrolují i výslednou složku pro GitHub Pages.

```sh
python3 tools/security/release.py --supply-only
cd tym-trampolin-astro
npm ci --ignore-scripts
npm audit --ignore-scripts --audit-level=high
npm run check
npm run build
npm run verify:site
npm run package:site
npm run verify:production
npm run preview:production
```

Na [127.0.0.1:4392](http://127.0.0.1:4392/) uvidíte lokálně připravený web. Pro správný výsledek otevírejte stránky přes HTTP. Náhled vypíná indexaci, odběry a odesílání událostí do produkce. Odkazy na e-mail jen otevřou rozepsanou zprávu.

Na počítači s prohlížečem Google Chrome spustíte z kořene repozitáře také praktické testy nad již sestavenou složkou `production-dist`.

```sh
cd tools/portfolio
npm ci --ignore-scripts
npm test
```

## Kde co upravit

- [Aplikace a pracovní postup](tym-trampolin-astro/README.md) vysvětlují projekty, soutěže, profily členů, přepínání jazyků a přípravu materiálů.
- [Akademický postup pro rok 2027](docs/academic-workflow.md) zahrnuje individuální životopisy, [pracovní zápis experimentu](docs/experiment-template.md), přiznání pomoci AI a nové vydání [výzkumného deníku](tym-trampolin-astro/public/research/index.json).
- [Bezpečnost a soukromí](docs/SECURITY.md) popisují obsah veřejného balíčku, kontrolu médií, závislostí a oprávnění služeb.
- [Datové podklady](docs/portfolio-data.md) obsahují přesné revize obou atlasů a postup přepočtu. [Výtvarný směr](docs/portfolio-design.md) popisuje tři posuzované přístupy a zvolenou kompozici.
- [Publikování na TT Blogu](tym-trampolin-astro/BLOG.md) a [interaktivní článek SHAKE](tym-trampolin-astro/SHAKE-ARTICLE.md) mají samostatné návody.
- [Provoz](docs/OPERATIONS.md) popisuje načtení artefaktu, správu, integrace, vydání a návrat k předchozí verzi. [Mapa repozitáře](docs/REPOSITORY_STRUCTURE.md) odlišuje aplikaci od starších souborů.

## Vydání

[GitHub Actions](.github/workflows/deploy.yml) sestaví větev pull requestu a spustí kontroly. Na GitHub Pages se dostane jen ověřený výstup `production-dist/` z větve `main`. Sloučení do `main` spustí nasazení na vlastní doménu. Před sloučením zkontrolujte obsah, práva k médiím, výsledky testů a souhlas s publikací.

Statické HTML v kořeni a složky `archive/` a `tym-trampolin-editorial/` dokumentují dřívější verze. Sestavení přebírá jen chybějící historické soubory z povolených umístění. Stránky, články, metadata, PDF, přesměrování a sitemapu vytváří nebo dodává hlavní aplikace.
