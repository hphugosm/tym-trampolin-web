# Tým Trampolín • Eight checks from ten tables

**29 December 2026** · [Český návod](#osm-kontrol-z-deseti-tabulek)

Unzip the folder. Open the CSVs as UTF-8, with a comma separator and a decimal point. Keep municipality codes as text. You can follow the recipes below in a spreadsheet. To repeat all eight checks from a terminal, use Python 3.9 or later in the unzipped folder.

```sh
python3 recalculate.py
```

The script reads local tables only. It needs no packages or network connection. The formulas check published outputs. They cannot establish who wrote the original software, reproduce the training process or tell us how a system performs in the field.

### 01a • Solar capacity

In `solar-population.csv` exclude the national total `CZ` before ranking regions. Multiply `assigned_MW` by 1,000. First divide it by `known_population_2025`, the population of areas with a matching capacity record. Sort from highest to lowest. Repeat using `all_population_2025`. The lead changes from South Bohemia (0.602 kW per resident) to Plzeň (0.533). The numerator is licensed solar capacity matched to areas on 1 October 2026. A missing record leaves capacity unknown.

### 01b • Charging records

In `charging-groups.csv` each row represents a flagged station record. Matching address, position, postcode, municipality and operator place two or more records in a group. The 314 rows belong to 149 groups. Compare `points` within each group. In 18 groups, the number varies. To simulate keeping only the first entry, filter to `row` **different from** `group_first_row`. Count these rows and sum `points`. That rule would remove 165 rows carrying 270 charging points. The atlas retains them all. The original workbook has no stable ID that could establish whether two rows refer to one device.

### 02a • Forecast evaluation

Each line of `migration-errors.csv` pairs annual forecasts for one municipality. For each of `B2_net` and `selected_net` subtract `actual` and take the absolute value. Subtract the first error from the second. Group by `code` and average the seven differences within each group. Of the 354 places, 166 have a lower error with the selector, 20 tie within 0.00000001 people and 168 have a higher error. All groups have the same size, so the overall change is also the mean of the 354 averages.

Filter out code 567451 and recalculate. The difference changes from −0.082272 to +0.151996 people. The observation remains in the main result. This exercise changes evaluation weights only. The years cover 2015–2021. The source forecasts use earlier data for each test year.

### 02b • New follow-up, 2023–2025

In `migration-input.csv` subtract departures (`outgoing`) from arrivals (`incoming`) within a municipality and year. For each of 2023, 2024 and 2025 predict net migration from either the previous year or the preceding three years’ mean. Use only earlier observations. Average the absolute differences from the observed counts. With 1,062 equally weighted municipality-years, the errors are 25.348399 and 19.921532 people. For 2024 and 2025 alone, they are 15.296610 and 21.022599. These are retrospective comparisons of two fixed rules, separate from the earlier model selector.

To recreate `migration-forecasts.csv`, run `python3 regional_forecast.py > my-forecasts.csv`. There are 1,062 municipal and three regional comparisons. The regional series (`CZ042`) sums the 354 local net balances before taking errors. Never pool those three records with the municipal rows. The script uses exact fractions and rounds only when writing the table.

For an optional check against the primary sources, download the seven district spreadsheets to a separate folder using the URLs in `czso-workbooks.json`. Run `python3 check_workbooks.py PATH_TO_SEVEN_XLSX`. The checker reads only the pinned revisions. A mismatch after an update means the file needs review. No spreadsheets are needed for the seven offline calculations.

### 03 • Island storage

In `island-cases.csv` subtract the F24 reserve restoration time from F24P for each case. Round differences to six decimal places in minutes. Nine cases are faster with pumped storage, 76 show no change and three are slower. The evaluated status flag is true across all four designs in 88 cases. The raw flag agrees in 85. The files do not explain why the flags differ. These times measure restoration of a power reserve. Household outage duration was not measured.

### 04 • A simulated donation

Filter both `kitchen-portions.csv` and `kitchen-changes.csv` to `packs=12` and `status=approved`. Sum weekly `after` by `strategy` in the first table, once for each household. Keeping the plan covers 309 servings. Replanning covers 310. In the second table, filter to `strategy=coverage` and `kind=removed`. H03 loses Friday dinner and H08 loses Saturday breakfast, three servings each. Entries marked `changed` can change the dish without changing the portion count. The eight households are fictional.

### 05 • A story in two time zone releases

In `flight-stops.csv` follow `stop` in order. The 1,014 scheduled arrivals exclude two polar base endpoints. Add `elapsed_s` seconds to 24 December 2026 at 05:00 UTC. For the local time add `offset_2026e_min` minutes, keeping the date. Count consecutive pairs where local time moves backwards. Repeat with `offset_2026f_min`. Both place all stops between 18:00 inclusive and 23:00 exclusive on 24 December, despite 217 UTC arrivals falling on 25 December.

Of 1,013 steps the count changes from 88 to 90. Only Havana and Santiago de Cuba change offset, from −300 to −240 minutes. Times in this exercise use the two named releases, independent of the host system. We cannot infer which release a visitor had installed.

### 06 • Two ways of counting the same match

Use `message-counts.csv`. First filter to `stage=labels`. Sum `count` by source `annotation` (rows) and model `outcome` (columns). The three labels are ordinary messages (`ham`), `spam` and SMS phishing (`smishing`). There are 88 test examples of SMS phishing. The model chose that label 83 times. These groups overlap on 74 messages. Recall is 74/88 and precision is 74/83.

For each class, take twice the diagonal count and divide it by the sum of its row total and column total. The unweighted mean of the three F1 scores is 0.863645. Always picking the largest class would agree with 726/880 labels and miss both other classes entirely.

Now select `threshold`. At a score of at least 0.60, 68 of 75 alerts would match the phishing label. Finally select `policy`. With no language specified the application deferred all 880 messages for review. There is no precision to report for zero alerts. Each stage describes the same test split, so never add their totals. The counts measure agreement with source labels. The exercise cannot verify actual fraud or performance in a particular language.

# Osm kontrol z deseti tabulek

Rozbalte archiv. Tabulky CSV mají kódování UTF-8, oddělovačem je čárka a desetinným znaménkem tečka. Kódy obcí ponechte jako text. Níže uvedené postupy zvládnete v tabulkovém procesoru. Pro všech osm výpočtů najednou spusťte v rozbalené složce tento příkaz s Pythonem 3.9 nebo novějším.

```sh
python3 recalculate.py --cs
```

Skript čte pouze místní tabulky, nepotřebuje síť ani další balíčky. Ověříte tak výpočty z publikovaných výstupů. Z tabulek nelze určit autorství původních aplikací, zopakovat trénování modelů ani vyhodnotit výsledky v běžném provozu.

### 01a • Výkon fotovoltaiky

Při řazení krajů vynechte v `solar-population.csv` celostátní součet `CZ`. Hodnotu `assigned_MW` vynásobte tisícem. Vydělte ji nejprve počtem obyvatel území s přiřazeným výkonem (`known_population_2025`) a kraje seřaďte sestupně. Pak totéž zopakujte s celou populací kraje (`all_population_2025`). V prvním pořadí vede Jihočeský kraj (0,602 kW na osobu), ve druhém Plzeňský kraj (0,533). Čitatel obsahuje přiřazený výkon licencovaných elektráren k 1. říjnu 2026. Tam, kde chybí záznam, výkon neznáme.

### 01b • Záznamy o dobíjení

V `charging-groups.csv` je 314 záznamů stanic ve 149 skupinách se shodnou adresou, pozicí, PSČ, obcí a provozovatelem. Ve sloupci `points` porovnejte počty bodů uvnitř skupin. V 18 skupinách se liší. Kdybychom nechali vždy jen první záznam, o kolik údajů bychom přišli? Vyberte řádky, kde se `row` **liší** od `group_first_row`. Zjistěte jejich počet a součet ve sloupci `points`. Pravidlo by odstranilo 165 řádků s 270 dobíjecími body. Atlas všechny zachovává. Bez stálého identifikátoru nelze ze sešitu zjistit, zda dva řádky označují stejné zařízení.

### 02a • Vyhodnocení předpovědí

Každý řádek `migration-errors.csv` obsahuje dvě předpovědi pro jednu obec a rok. U sloupců `B2_net` a `selected_net` odečtěte `actual` a vezměte absolutní hodnotu. Od druhé chyby odečtěte první. Seskupte řádky podle `code` a pro každou obec vypočtěte průměr ze sedmi rozdílů. Výběr modelu má menší chybu ve 166 obcích a větší ve 168. Ve 20 obcích je shoda do 0,00000001 osoby. Všechny skupiny mají stejnou velikost, takže celkový rozdíl získáte i průměrem 354 obecních průměrů.

Vynechte kód 567451 a výpočet zopakujte. Rozdíl se změní z −0,082272 na +0,151996 osoby. V hlavním výsledku obec zůstává. Zkoušíme pouze změnu vah při vyhodnocení. Test pokrývá roky 2015–2021. Předpovědi pro každý rok vycházejí z dřívějších dat.

### 02b • Nový rozbor let 2023–2025

V `migration-input.csv` odečtěte v každé obci a roce od počtu přistěhovalých (`incoming`) počet vystěhovalých (`outgoing`). Pro roky 2023, 2024 a 2025 předpovězte saldo pomocí loňské hodnoty nebo průměru předchozích tří let. Vždy použijte jen údaje z dřívějších let. Zprůměrujte absolutní rozdíly oproti skutečnosti. Při stejné váze všech 1 062 dvojic obec a rok vyjde chyba 25,348399 a 19,921532 osoby. Pro samotné roky 2024 a 2025 vyjde 15,296610 a 21,022599. Jde o zpětné srovnání dvou pevných pravidel, které stojí odděleně od staršího výběru modelů.

Tabulku `migration-forecasts.csv` znovu vytvoříte příkazem `python3 regional_forecast.py > moje-predpovedi.csv`. Obsahuje 1 062 obecních a tři krajská srovnání. U kraje (`CZ042`) se nejprve sečtou salda 354 obcí a teprve poté se určuje chyba. Tyto tři řádky vyhodnoťte odděleně od obcí. Program počítá s přesnými zlomky a zaokrouhluje až při zápisu tabulky.

Pro volitelnou kontrolu původních údajů stáhněte do zvláštní složky sedm okresních sešitů podle odkazů v `czso-workbooks.json`. Spusťte `python3 check_workbooks.py CESTA_K_SESITUM`. Skript porovnává přesně určená vydání. Pokud se soubor změnil, je potřeba novou verzi prověřit. Pro sedm výpočtů bez internetu sešity nepotřebujete.

### 03 • Akumulace na ostrově

V souboru `island-cases.csv` odečtěte pro každý scénář od času obnovy rezervy F24P čas F24. Rozdíly v minutách zaokrouhlete na šest desetinných míst. S přečerpáváním je obnova v devíti případech rychlejší, v 76 stejná a ve třech pomalejší. Po vyhodnocení mají všechny čtyři varianty příznak úspěchu v 88 případech. Původní příznak souhlasí v 85. Z dostupných souborů nelze vysvětlit příčinu rozdílu. Časy měří obnovu výkonové rezervy. Délku výpadku v domácnostech jsme neměřili.

### 04 • Modelový dar potravin

V `kitchen-portions.csv` i `kitchen-changes.csv` vyberte `packs=12` a `status=approved`. V první tabulce sečtěte týdenní počty porcí `after` všech domácností zvlášť pro každou strategii (`strategy`). Při zachování plánu vyjde 309 porcí, při přeplánování 310. V druhé tabulce vyberte `strategy=coverage` a `kind=removed`. H03 přijde o páteční večeři a H08 o sobotní snídani, vždy po třech porcích. Záznamy `changed` mohou změnit pokrm při stejném počtu porcí. Všech osm domácností je fiktivních.

### 05 • Jeden příběh ve dvou vydáních časových pásem

V `flight-stops.csv` postupujte podle sloupce `stop`. Mezi 1 014 přílety nepočítáme start a návrat na polární základnu. K 24. prosinci 2026 v 05:00 UTC přičtěte `elapsed_s` sekund. Místní údaj získáte přičtením `offset_2026e_min` minut. Zachovejte i datum. Spočítejte, kolikrát je místní čas v následující zastávce nižší. Totéž proveďte s `offset_2026f_min`. V obou případech jsou všechny přílety 24. prosince od 18:00 do 22:59:59 místního času, i když 217 z nich připadá podle UTC až na 25. prosince.

Z 1 013 přechodů se čas vrátí v prvním vydání 88krát a ve druhém 90krát. Pouze v Havaně a Santiagu de Cuba se změní posun z −300 na −240 minut. Výpočty využívají dvě pevně daná vydání databáze nezávisle na nastavení počítače. Nevíme, které vydání měli původní návštěvníci.

### 06 • Dva pohledy na stejnou shodu

V `message-counts.csv` nejprve vyberte `stage=labels`. Sečtěte `count` podle označení v datech (`annotation`, řádky) a výstupu modelu (`outcome`, sloupce). Třídy jsou běžná zpráva (`ham`), `spam` a SMS phishing (`smishing`). V datech má označení phishing 88 SMS. Model ho zvolil 83krát. Obě skupiny mají společných 74 zpráv. Záchyt je 74/88 a přesnost 74/83.

Pro každou třídu vydělte dvojnásobek čísla na úhlopříčce součtem příslušného řádku a sloupce. Prostý průměr tří hodnot F1 vychází 0,863645. Pokud bychom každou zprávu zařadili do největší třídy, dosáhli bychom 726 shod z 880. Obě zbývající třídy bychom úplně minuli.

Vyberte `threshold`. Při skóre alespoň 0,60 by se 68 ze 75 varování shodlo s označením phishing. Nakonec zvolte `policy`. Bez údaje o jazyce aplikace předala všech 880 zpráv k posouzení. Nevydala žádné varování, takže přesnost varování nelze určit. Všechny tři kroky popisují stejnou testovací sadu. Jejich počty nesčítejte. Porovnání s původním označením nedokládá skutečný podvod ani účinnost pro konkrétní jazyk.

## Data and provenance • Původ dat

- EnergoMapa Česka 0.6.1 • ERÚ. [Licensed capacity / Výkon](https://github.com/hphugosm/energomapa-cr/blob/94d30a807f307c67afd1c1bcc3a3c5a56ea59545/public/data/metrics/solar_capacity.json), [population / obyvatelstvo](https://github.com/hphugosm/energomapa-cr/blob/94d30a807f307c67afd1c1bcc3a3c5a56ea59545/public/data/territories.json), [source notes / poznámky ke zdrojům](https://github.com/hphugosm/energomapa-cr/blob/94d30a807f307c67afd1c1bcc3a3c5a56ea59545/docs/data-permissions.md).
- Ministry of Industry and Trade / MPO • 30. 9. 2026. EnergoMapa Česka 0.6.1 • [Methods / Metodika](https://github.com/hphugosm/energomapa-cr/blob/94d30a807f307c67afd1c1bcc3a3c5a56ea59545/docs/charging-methodology.md), [record groups / skupiny záznamů](https://github.com/hphugosm/energomapa-cr/blob/94d30a807f307c67afd1c1bcc3a3c5a56ea59545/public/data/charging-validation.json), [point counts / počty bodů](https://github.com/hphugosm/energomapa-cr/blob/94d30a807f307c67afd1c1bcc3a3c5a56ea59545/public/data/points/charging_stations.json).
- Migration / Migrace • Derived from [Czech Statistical Office municipal records / údaje ČSÚ za obce](https://csu.gov.cz/databaze-demografickych-udaju-za-obce-cr) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) via [TT-Decin](https://github.com/hphugosm/TT-Decin/blob/b765a69e0dafe012dbf181f16ddc790c41c3ae21/data/radar-provenance.md). Paired forecasts and calculated errors / Upravená data, spárované předpovědi a dopočtené chyby. [B2](https://github.com/hphugosm/TT-Decin/blob/b765a69e0dafe012dbf181f16ddc790c41c3ae21/results/migration_2022/backtest_predictions.csv) • [Selector / Výběr](https://github.com/hphugosm/TT-Decin/blob/b765a69e0dafe012dbf181f16ddc790c41c3ae21/results/migration_2022/selector_backtest_with_balance.csv).
- Follow-up / Nový rozbor • Derived from CZSO / Upravená data ČSÚ, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Annual counts / Roční počty](https://github.com/hphugosm/TT-Decin/blob/b765a69e0dafe012dbf181f16ddc790c41c3ae21/data/radar-data.json) · [Definition changed in 2022 / Změna definice v roce 2022](https://csu.gov.cz/pohyb-obyvatelstva-metodika). 2020–25 subset, paired forecasts and errors / Výběr 2020–25, dopočtené předpovědi a chyby. AI-assisted portfolio analysis, 29 Dec 2026 / Rozbor s pomocí AI pro portfolio, 29. 12. 2026.
- [Energy Olympiad calculator / Kalkulačka pro finále Energetické olympiády](https://github.com/hphugosm/eon-kalkulacka-2026/tree/b63906555f5aec934d0c300df237ee641517822d) • 13. 11. 2026.
- [NoKitchen • Decision records / Záznamy rozhodnutí 1.4.1](https://github.com/hphugosm/nokitchen/blob/7814b13670eaf5ea7e460dd58f36e7196e03e4fa/docs/decision-results-1.4.1.json) • 23.–29. 11. 2026.
- ClearMessage • Hugo Kubíček. [Test results / Výsledky testu](https://github.com/hphugosm/clearmessage-evohacks/blob/8b248e0408472cbcc4a6df6a0b572e1115274497/docs/data/approved-model-audit-v1.json) · [Model card / Popis modelu](https://github.com/hphugosm/clearmessage-evohacks/blob/8b248e0408472cbcc4a6df6a0b572e1115274497/docs/MODEL_CARD.md). Mishra & Soni, [SMS dataset / Datová sada SMS](https://doi.org/10.17632/f45bkkt8pr.1), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Aggregate counts only / Pouze souhrnné počty.
- Operation: Silent Night 2.10.0 • [Public timetable / Veřejný letový plán](https://github.com/hphugosm/santa/blob/d78a99b6f0108b0b04445c6c5e4a8239fe0795a4/assets/index-Ct3dpGv4.js) · [GeoNames](https://www.geonames.org/) / [Tým Trampolín](https://github.com/hphugosm/santa/blob/d78a99b6f0108b0b04445c6c5e4a8239fe0795a4/THIRD-PARTY.txt), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Fictional route, selected columns and added offsets / Fiktivní trasa, výběr sloupců a dopočtené posuny. IANA [2026e](https://www.iana.org/time-zones/releases/2026e) · [2026f](https://www.iana.org/time-zones/releases/2026f). Comparison by Codex / Srovnání připravil Codex, 29. 12. 2026.

Tým Trampolín • team@tymtrampolin.cz
