# Provoz portfolia

## Od pull requestu k ověřenému vydání

1. V samostatné větvi postupujte podle [návodu aplikace](../tym-trampolin-astro/README.md). Ověřte `dist` a `production-dist`. Příkazem `npm run preview:production` otevřete sestavený web. K náhledu nepotřebujete přístup k odběratelům ani do interní administrace.
2. V [GitHub Actions](../.github/workflows/deploy.yml) zkontrolujte úlohu `build`. Na pull requestu je `deploy` přeskočen. Projděte oba jazyky, členy, zdroje, články, mapu, ovládání klávesnicí, přehrávání i odkazy na PDF. Vizuálně zkontrolujte změněné stránky PDF.
3. Před sloučením poznamenejte poslední funkční commit nasazený na doméně a získejte souhlas s vydáním. Změny na `main` i ručně spuštěný běh nad `main` mohou nasadit web na vlastní doménu.
4. Po schváleném nasazení zkontrolujte doménu v Pages a přes HTTPS otevřete `/`, `/cs/`, `/academics/`, `/cs/pro-instituce/`, `/projects/energomapa/`, oba překlady článku, `/press/press-kit.zip`, `/sitemap-index.xml` a starší `/kontakt.html`. Chybná česká cesta má zůstat na původní adrese se stavem 404 a českým textem. V anonymním okně má `/admin/` zobrazit přihlašovací formulář.
5. Ověřte QR odkazy dokumentů proti živému webu, zejména nové cesty profilů a studií. Před vydáním vedou na cílovou doménu, kde mohou stále být starší stránky.
6. Pokud je třeba návrat, v nové větvi z posledního `main` připravte reverzní commit dané změny. U klasického merge commitu zvolte původní hlavní větev jako prvního rodiče. Zkontrolujte rozdíly a výsledný artefakt, poté návrat schvalte a vydejte stejným postupem. Návrat přes hranici této migrace vrací i dřívější sestavování z editorialu.

## Rozhraní a bezpečný náhled

- Aplikace využívá Supabase. [Patka](../tym-trampolin-astro/src/components/Footer.astro) řeší odběry. [Měření událostí](../tym-trampolin-astro/src/scripts/track.ts) rozlišuje produkční domény a místní náhled. E-mail patří pouze do odběrového požadavku. Chybné adresy stránek se do událostí neukládají.
- Integrační testy otevírají dočasný prohlížeč. Odpovědi newsletteru simulují bez přístupu k síti, včetně stavů 201, 409 a 503. Lokální server podporuje čtení přes GET/HEAD a nepovoluje přímé spojení skriptů s produkční databází. Testovací registrace v produkci nejsou součástí ověření.
- Přístup k [dashboardu](../tym-trampolin-astro/src/scripts/dashboard.ts) závisí na skutečném oprávnění a serverové kontrole tokenu. Token i načtený přehled zůstávají jen v paměti stránky. Obnovení stránky vyžaduje nové přihlášení.
- Samostatné hry používají vlastní klient. Při změně uložených souborů aktualizujte také verzi mezipaměti v `public/sw_doom.js` a ověřte spuštění offline po prvním načtení.
- [Příprava Pages](../tym-trampolin-editorial/prepare-production.mjs) kontroluje historická média a zachovává `CNAME` i `.nojekyll`.

## Předávací záznam

V popisu vydání oddělte změněný obsah od výsledků testů. Přiložte revizi a odkaz na proběhlou kontrolu, jazykové varianty, čísla vydání deníku a seznam změněných dokumentů. Uveďte i případy, které kontrola neumí rozhodnout. Odkazy a QR kódy míří na cílovou doménu. Před nasazením ověřujte jejich cesty v lokálním balíčku.

Před sloučením potvrďte následující body.

- Každý člen viděl vlastní profil a věcně schválil zveřejněné role. U neveřejných projektů zveřejňujte pouze povolené podklady. [Osobní CV a pracovní deníky](academic-workflow.md) mají samostatný režim.
- Odpovědná osoba potvrdila, které fotografie, videa, zvukové nahrávky a cizí rozhraní lze použít i v odvozených souborech. U starých cest prověřte původní i náhradní soubor.
- Provozovatel prošel [bezpečnostní kontrolu](SECURITY.md), včetně oprávnění Supabase, pravidel pro uchování dat, případných starších služeb a obou jazykových verzí informací o soukromí.
- Vlastník schválil nasazení konkrétního commitu. Zelená kontrola pull requestu sama neopravňuje ke sloučení ani ke spuštění workflow nad `main`.

## Obnova po změně dat

Pro běžnou opravu použijte další vydání deníku s odkazem na původní verzi. V případě osobních údajů nebo sporu o práva má přednost omezení přístupu. Zkontrolujte také ZIPy, duplicity, hostované kopie a minulá vydání. Předešlý artefakt znovu nenasazujte, pokud by obsahoval právě stažené údaje. Rušení přístupů, odstranění cizího nasazení a přepis historie jsou samostatná provozní rozhodnutí.
