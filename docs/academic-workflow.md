# Akademické portfolio v roce 2027

V prosinci 2026 vznikl [výzkumný deník](../tym-trampolin-astro/src/components/site/ResearchLog.astro) zpětně. Obsahuje osm kontrol, které provedl Codex. U každé najdete odkaz na původní práci, metodu, výsledek, omezení a data. Nový pokus začněte vlastním datovaným zápisem. Zpětnou kontrolu nelze dodatečně označit za předem registrovaný experiment.

## Co patří k jakému tvrzení

| Tvrzení | Podklad a hranice závěru |
| --- | --- |
| Umístění | Odkaz na výsledkovou listinu, kolo, datum, řádek a jmenovatel. U Energetické olympiády oddělte 410 registrací, 384 hodnocených v online kole a 26 ve finále. |
| Osobní příspěvek | Činnost konkrétního člověka a ukázka, revize či potvrzení spolupracovníka. Účet, název týmu ani počet commitů nerozdělují autorství. |
| Pomoc při práci | Kdo vymezil úlohu, co navrhl či provedl nástroj, které části student ověřil a jak. Chybějící údaje o AI nechte jako neznámé. Funkce AI uvnitř výrobku má vlastní popis. |
| Samostatná práce agenta | Uveďte nástroj, jeho rozhodnutí, soubory, výpočty a zásahy člověka. Pozdější kontrolu čísel připište tomu, kdo ji opravdu provedl. |
| Interní pokus | Uveďte původ, výběr vzorku, chyby i nedostupné vstupy. Zveřejněte jen povolený souhrn. Čtenář musí poznat, kterou část si sám nepřepočítá. |
| Dopad | Odlište modelovou situaci, uskutečněnou aktivitu a skutečně změřenou změnu. Z účasti školy nevyplývá úspěch každého žáka. |

Například ClearMessage vytvořil Hugo Kubíček samostatně pod značkou Tým Trampolín. [Devpost](https://devpost.com/software/clearmessage-ai-phishing-detection) uvádí jediného tvůrce a druhé místo na EvoHacks2026. Hugo uvedl pomoc Codexu s implementací a testy. Prosincový přepočet z [publikovaných součtů](https://github.com/hphugosm/clearmessage-evohacks/blob/8b248e0408472cbcc4a6df6a0b572e1115274497/docs/data/approved-model-audit-v1.json) provedl Codex pro portfolio. Neproběhlo nové hodnocení modelu.

K pojmenování činností pomáhají role [CRediT](https://credit.niso.org/contributor-roles-defined/). U práce s agenty vycházíme z [doporučení Evropské komise](https://research-and-innovation.ec.europa.eu/news/all-research-and-innovation-news/era-living-guidelines-responsible-use-generative-ai-research-updated-2026-10-16_en). Tato vodítka sama neurčují autorství.

## Při práci na projektu

1. Zkopírujte [šablonu pokusu](experiment-template.md) do místního adresáře `review-research/`. Na začátku pojmenujte otázku, očekávání, vzorek, způsob měření a srovnání. Rozlište čas plánu, provedení a interpretace. Původní plán uložte samostatně. Pokud potřebujete doložit předregistraci, použijte vhodný [časově doložený postup](https://www.cos.io/initiatives/prereg) před analýzou a zkontrolujte pravidla soutěže.
2. V průběhu připojujte datované řádky včetně neúspěšných pokusů, zamítnutých návrhů AI a změn metody. Uložte revizi a stručný důvod rozhodnutí. Do veřejného GitHubu nepatří surová osobní data, privátní odkazy, kompletní konverzace s AI ani nepublikované soutěžní řešení.
3. Požádejte druhého člena o kontrolu zdrojů, výpočtu a hranic závěru. Poznamenejte si, co opravdu provedl. Souhlas s popisem účasti studenta a nezávislé ověření výsledků jsou různé úkony.
4. Pro zveřejnění vyberte bezpečný výňatek, odkazy a omezení v obou jazycích. Pracovní poznámky zůstávají mimo web. `.gitignore` brání náhodnému zařazení běžným příkazem Git, soubory nešifruje.

## Jak opravit nebo přidat záznam

Z kořene repozitáře spusťte následující příkazy. Datum je příklad. Použijte skutečné datum přípravy. U další změny téhož dne nástroj nabídne vyšší číslo.

```sh
python3 tools/records.py
python3 tools/records.py --draft 2027-01-15
```

- V souboru, který příkaz oznámí v `review-research/`, vyplňte dvojjazyčné `change` a `production.verification`. Projděte také zadání, samostatné kroky agenta a ilustrace. Na každé položce rozlište `student`, `assistance`, `addition`, `basis` a veřejné odkazy. Hodnota `assistance: null` znamená neznámý rozsah.
- Pole `production.review` ponechte prázdné (`null`), pokud nemáte zveřejnitelný doklad s datem, rozsahem v obou jazycích a adresou. Věcný souhlas s jedním projektem nepřenášejte na celé vydání. Každý nový návrh začíná bez schválení.
- Změnily se podklady výpočtu? Podle [datového návodu](portfolio-data.md) obnovte minimální tabulky, skripty a obě části [návodu pro čtenáře](../tools/portfolio/reproduction.md). Sestavte balíček příkazem `python3 tools/evidence_bundle.py`. Přepočítejte metriky a aktualizujte číselné údaje i význam výsledků v obou jazycích. Nový výpočet potřebuje své stabilní ID, kapitolu, vstupy, funkci v přepočtu a odkaz z deníku. Ověření hodnot neprověřuje interpretaci textu.
- Pro nový projekt veďte stejné ID v [projektu](../tym-trampolin-astro/src/data/portfolio.ts), deníku a [profilu](../tym-trampolin-astro/src/data/evidence.ts). Zachovejte adresy starších ročníků. Při dalším kole změňte datovanou zprávu, známé události a termín příští kontroly. Umístění přidejte do výsledků až s dokladem. Historické milníky upravujte v [časové ose](../tym-trampolin-astro/src/data/history.ts).
- Zkontrolujte náhledy pro sdílení a [výběr do tisku](../tools/portfolio/selection.mjs). Data vydání profilů, tiskovin a návrhů CV se nastavují jednotlivě v `editionsAsOf`. Datum původního rozboru ponechte u výpočtu. Upravujte ho jen při novém rozboru.

Teprve po kontrole publikovatelnosti převeďte návrh do veřejné složky. Tento krok zapisuje do místního repozitáře. Soubor před dalším příkazem porovnejte se schválenou verzí.

```sh
python3 tools/records.py --freeze review-research/2027-01-15-v1.json
python3 tools/records.py --base "$(git rev-parse HEAD)"
python3 tools/test_records.py
python3 tools/security/release.py --supply-only
(cd tools/portfolio && npm ci --ignore-scripts && npm run test:content && npm run materials)
```

Dokončete [sestavení a kontrolu obou výstupů](../tym-trampolin-astro/README.md), poté spusťte `npm test` v `tools/portfolio`. Kontrola PR porovná začátek rejstříku s cílovou větví. Starší JSON i ZIP musí zůstat dohledatelné přes dosavadní adresy. Opravu popište v novém vydání. Při úniku údajů platí [postup stažení](SECURITY.md) a samostatná kontrola historie. Princip propojení verzí vychází z [DataCite](https://support.datacite.org/docs/versioning). Portfolio nepřiděluje DOI.

## Individuální Academic CV

V `tools/portfolio` po instalaci spusťte `npm run cv`. [Generátor](../tools/portfolio/cv.mjs) sestaví do `review-cv/` české a anglické návrhy A4. Podkladem jsou pouze zveřejnitelné údaje. Zdroj generátoru je součástí veřejného repozitáře. Exporty se nebalí do Pages ani do ZIPu pro média.

Každý student projde společné výsledky, vlastní roli, školu, odkazy a zvolený rozsah. Chybějící individuální údaje nedoplňujte odhadem. Doplňte je až po doložení a potvrzení člena. Vlastní přihlášku připraví uchazeč podle podmínek konkrétní školy. Uplatnění návrhu ověřte před odesláním, zejména tam, kde škola omezuje generovaný obsah. Viz [pravidla Yale](https://admissions.yale.edu/ai-policy), [doplňkové materiály Yale](https://admissions.yale.edu/supplementary), [technická portfolia MIT](https://mitadmissions.org/apply/firstyear/portfolios-additional-material/) a [doporučení Oxfordu k CV](https://www.careers.ox.ac.uk/cvs).

## Navržený rytmus na rok 2027

| Kdy | Odpovědnost a výstup |
| --- | --- |
| 15. ledna | Hugo a Daniel ověří stav Tour de App a pravidla zveřejnění. Při čekání na výsledek ponechají datum poslední zprávy. |
| Při každém pokusu | Autor zapíše plán, verzi a své rozhodnutí. Před publikací určí, kdo zkontroluje výsledky a povolení k užití dat. |
| Měsíčně a při upozornění | Správce zkontroluje závislosti, funkčnost dokladů, přístupy a zastaralé termíny. Zkontroluje také starší kopie a vnější odkazy. |
| Do konce března | Ověřit přínos členů na konkrétních výstupech. Vyzkoušet první nový zápis od plánu až po kontrolu jiným člověkem. |
| Do konce června | Vybrat reprodukovatelný pokus a porovnat s původním výsledkem včetně chyb a změn metodiky. |
| Září | S jednotlivými členy vybrat a vytisknout podklady podle požadavků škol, prověřit zdroje, QR a pravidla AI. |
| Prosinec | Uzavřít ročník novým záznamem, přezkoumat média a soukromí, ponechat stará vydání citovatelná a aktualizovat seznam otevřených otázek. |
