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
- Přístup k [dashboardu](../tym-trampolin-astro/src/scripts/dashboard.ts) závisí na skutečném oprávnění a serverové kontrole tokenu. Token a dočasná data používají úložiště prohlížeče. Neukládejte je do repozitáře ani do snímků obrazovky. Pro test přihlášených funkcí použijte prostředí s oddělenými daty. Neveřejné sekce jsou vyřazeny ze sitemapy.
- Samostatné hry používají vlastní klient. Při změně uložených souborů aktualizujte také verzi mezipaměti v `public/sw_doom.js` a ověřte spuštění offline po prvním načtení.
- [Příprava Pages](../tym-trampolin-editorial/prepare-production.mjs) kontroluje historická média a zachovává `CNAME` i `.nojekyll`.

---

# Historický postup pro původní HTML web

Následující poznámky platí pro původní experimentální sběr dat a původní administraci. Současný web používá postup výše.

## Local testing

1. Open pages directly in browser or run static server.
2. Verify `TTTracking.getEndpoint()` in DevTools.
3. Verify events queue in localStorage key `tt_analytics_event_queue_v1`.

## Admin workflow

1. Open `admin.html`.
2. Set analytics endpoint.
3. Save endpoint.
4. Flush queue.
5. Refresh dashboard.

## Release checklist

1. Run `tools/security/audit.sh`.
2. Check no hardcoded endpoint/token leaks.
3. Confirm docs are updated.
4. Verify `tracking.js` changed behavior on staging.
5. Smoke-test key pages:
   - `index.html`
   - `admin.html`
   - `eshop_tym_trampolin.html`
   - `album-listen.html`
   - `kilometry-jdes.html`
   - `tym_trampolin_doom.html`

## Incident handling

If analytics endpoint leaks or is abused:

1. Rotate endpoint/backend URL.
2. Update admin endpoint setting.
3. Invalidate/clear queued sensitive payloads if needed.
4. Review logs for suspicious traffic and block sources.

## Purge last 24h from collector

1. V Google Apps Script nastav Script Property `ADMIN_TOKEN`.
2. Spust:

```bash
./tools/security/purge_recent.sh "https://<collector>/exec" "<ADMIN_TOKEN>" 24 "tym-trampolin-web"
```

3. Over summary endpoint (`?mode=summary`) a refreshni admin dashboard.
