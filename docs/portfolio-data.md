# Evidence and data in the portfolio

Last reviewed 29 December 2026. A static build uses the checked-in assets and does not request upstream data. To reproduce the two maps from clean local checkouts use Node 22.12 or later at the repository root.

```sh
git clone https://github.com/hphugosm/energomapa-cr.git ../atlas-source
git -C ../atlas-source checkout 94d30a807f307c67afd1c1bcc3a3c5a56ea59545
git clone https://github.com/hphugosm/TT-Decin.git ../migration-source
git -C ../migration-source checkout b765a69e0dafe012dbf181f16ddc790c41c3ae21
node tools/export-atlases.mjs ../atlas-source ../migration-source
git diff --exit-code -- tym-trampolin-astro/src/data/energy.json tym-trampolin-astro/public/media/portfolio
```

## What the export measures

- EnergoMapa Česka 0.6.1 has 6,258 distinct municipality-level codes including four military districts. The export validates the revision, geographic inventory, source availability, national totals, region outlines and data-library counts before the diagrams are used. The map has 22 available verified indicators and a separate unavailable MWh entry. The 43 data-library datasets contain 71,005 rows. See the [versioned manifest](https://github.com/hphugosm/energomapa-cr/blob/94d30a807f307c67afd1c1bcc3a3c5a56ea59545/public/data/manifest.json) and [input permissions](https://github.com/hphugosm/energomapa-cr/blob/94d30a807f307c67afd1c1bcc3a3c5a56ea59545/docs/data-permissions.md).
- For each region and the whole country, filter records with a finite value. For PVGIS divide the sum of each yield times its area by the sum of reporting areas. This yields 1,075.50854 kWh/kWp/year nationally, climate period 2005–2023. Sum assigned licensed solar capacity from ERÚ (3,142.90455 MW on 1 October 2026, 4,484 codes) and public charging points from MPO (6,601 on 30 September 2026, 530 codes). Preserve measured zeroes. The counts in the CSV refer to areas reporting data. Missing records carry no assumption of zero. The web figure shows rounded numbers and seven steps across each layer's regional range.
- The migration cover uses Czech Statistical Office municipal demographic data ([source](https://csu.gov.cz/databaze-demografickych-udaju-za-obce-cr), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) via [TT-Decin](https://github.com/hphugosm/TT-Decin/blob/b765a69e0dafe012dbf181f16ddc790c41c3ae21/data/radar-provenance.md). The adaptation divides arrivals minus departures in 2025 by the 1 January population of each municipality. Colour shows the sign, saturation the magnitude, capped at 2.125%. The 354 areas and 9,204 annual rows are checked. Geographic outlines in both maps are simplified from the projects' ČÚZK / RÚIAN geometry, projected locally and rounded for display. The population-data license applies to the statistical records.
- StudyLab redraws finite, published examples from the pinned evaluation reports. The migration comparison uses historical 2015–2021 tests. The NoKitchen comparison holds the scenario and the package type fixed. ClearMessage shows one class out of the larger test split. No model is fitted, no inference endpoint receives messages and no client data is used.
- The two rank graphics use the official lists. The standalone [island calculator](https://hphugosm.github.io/eon-kalkulacka-2026/) contains the final's stored cases and the cost model. Hugo’s SHAKE report is the team's perspective. His atlas is a separate project.

## Reproducing the island comparison

Check out the [13 November public release](https://github.com/hphugosm/eon-kalkulacka-2026/tree/b63906555f5aec934d0c300df237ee641517822d) locally, then run the following at the website repository root.

```sh
node tools/portfolio/extract-island.mjs ../eon-kalkulacka-2026/index.html
git diff --exit-code -- tym-trampolin-astro/src/data/island-results.json tym-trampolin-astro/public/media/portfolio/island-cases.csv
```

The extractor reads inert JSON and emits only numeric inputs, flags and case identifiers. For each of F16, F16P, F24 and F24P, match the 88 case IDs and compare reserve restoration in minutes rounded to six places. The public CSV has a column per design. The longest times are 88 and 87 minutes in R3-H07. Adding the pumped-storage unit reduces the time in nine cases, leaves 76 unchanged and increases it in three. The same counts hold at both battery sizes. Raw pass flags differ from the physical service assessment in three named cases. The public record leaves the explanation open. No new operating cases were simulated. This comparison is a retrospective analysis and carries no competition rank of its own.

The 25-year price sensitivity adjusts the cost of battery energy capacity only. The nominal EUR/MWh coefficient is converted to EUR/kWh. With an investment change D, annual fixed costs change by 0.02 D, an equal-cost replacement occurs in year 15 and the year-25 residual value is D/3. Discount each term at 5% and add D to obtain the change in present cost. The UI presents total costs in billions to three decimal places. Its pairwise comparison uses the unrounded amounts. For the source’s own caveats see its conventions and limits fields.

## Reproducing the paired evaluations and teaching exercise

The [reader guide](../tools/portfolio/reproduction.md) is in English and Czech. Use the same EnergoMapa and TT-Decin checkouts as above. Save the [NoKitchen 1.4.1 JSON](https://github.com/hphugosm/nokitchen/blob/7814b13670eaf5ea7e460dd58f36e7196e03e4fa/docs/decision-results-1.4.1.json) as an unmodified local file. After the island comparison and the two atlas exports, run from the repository root with Python 3.9 or newer.

```sh
python3 tools/export-evidence.py /path/to/energomapa-cr /path/to/TT-Decin /path/to/decision-results-1.4.1.json
python3 tools/evidence_bundle.py
```

The second command builds `public/media/portfolio/reproduce.zip` in the Astro project. It contains ten UTF-8 tables, the bilingual guide, three standard-library scripts and a manifest of seven official workbooks. Static site verification compares every bundled file to its current original and rechecks arithmetic against the view data. Regenerate the PDF materials after an update to source figures. The classroom worksheet and HTML share `src/data/solar-problem.ts`.

Each [frozen edition](../tym-trampolin-astro/public/research/index.json) contains the same tables, scripts and guide as the analysis ZIP at that revision. Run `python3 tools/records.py` to verify the current edition and the archive history. Follow [the publishing steps](academic-workflow.md) to record changes. An edition date is the date the portfolio account was assembled. The original project dates are separate. A checksum identifies files and does not establish a student's contribution.

- **Licensed solar** holds assigned power constant and changes only the denominator. The two per-person layers share one scale. Regional ranks exclude the country. No missing value is imputed. The new comparison is an analysis for this portfolio.
- **Charging** retains only the original row numbers, group keys and point counts of 314 ambiguous records. Count differences within each of the 149 groups. In the hypothetical comparison keep the earliest row number in each group and sum the charging points on all other rows. The difference is not an explanation for the separate mismatch with the header. Check the pipeline against its real workbook and isolated cases with `python3 tests/test_charging.py -v` in the pinned atlas checkout with its Python dependencies installed.
- **Migration** uses published predictions, pairing annual model errors by municipality code and taking absolute errors of net migration. Count ties to within 10⁻⁸ people. Each municipality has seven equally weighted observations, so subtracting one municipal mean from 354 times the overall mean and dividing by 353 gives the leave-one-out mean. All 354 exclusions are evaluated. Removing Bílina alone reverses the sign. We keep it in the main estimate. Selection and fitting are held fixed. This is a sensitivity check on the reported metric, without retraining or a statistical significance claim.
- **NoKitchen** uses all four stored receipt decisions. The recommendation depends on approval status, the two strategies' allocations stay fixed across those statuses. The per-meal table enumerates changes only. Sum the before-to-after differences by household and verify them against each household's weekly total. Different recipes can have identical portion counts.

## ClearMessage test set

ClearMessage was developed independently by Hugo Kubíček under the Tým Trampolín name and won second place at EvoHacks2026. Hugo confirmed the distinction between the brand and his authorship. [Devpost](https://devpost.com/software/clearmessage-ai-phishing-detection) lists him as the sole creator and records the award. [Development notes](https://github.com/hphugosm/clearmessage-evohacks/blob/8b248e0408472cbcc4a6df6a0b572e1115274497/docs/submission/DEVPOST.md) describe assistance from Codex. The calculations below were made later by Codex from the public audit.

Use the [versioned audit](https://github.com/hphugosm/clearmessage-evohacks/blob/8b248e0408472cbcc4a6df6a0b572e1115274497/docs/data/approved-model-audit-v1.json) from 11 October. In `evaluations.test` read `classifier.confusion_matrix` in the order ham, spam and smishing. For `historical_goal02_cli_policy.warning_confusion_matrix` the rows are all other labels and smishing. The columns count reviews and alerts. For `current_policy_unspecified_language` all 880 results are reviews, with 88 smishing annotations. See [the report](https://github.com/hphugosm/clearmessage-evohacks/blob/8b248e0408472cbcc4a6df6a0b572e1115274497/docs/MODEL_CARD.md) for the annotation audit and limitations. Extract only these totals, without message text or row identifiers.

The three arrays in `src/data/message-counts.json` present the same messages under different decisions. `tools/evidence_bundle.py` writes them to `message-counts.csv` and verifies them after regrouping with `recalculate.py`. The label comparison shows recall and precision side by side. The threshold is a separate calculation. The application test without a language hint produced no warnings, so precision has no denominator. This reproduction checks the published numbers. It provides no independent test of the trained model.

## Retrospective forecast for 2023–25

This additional analysis was produced by Codex for the portfolio on 29 December 2026. Its web and PDF credits distinguish this work from the students’ original hackathon and from the published evaluation for 2015–21. It has no competition placement or peer review.

Use the 2020–25 subset of the [October atlas data](https://github.com/hphugosm/TT-Decin/blob/b765a69e0dafe012dbf181f16ddc790c41c3ae21/data/radar-data.json). Check each of 354 municipalities in each of six years against columns H, I and K of the seven district workbooks in the [Czech Statistical Office database](https://csu.gov.cz/databaze-demografickych-udaju-za-obce-cr). The archived [manifest](../tools/portfolio/czso-workbooks.json) records the exact versions checked. Their 2,124 counts of arrivals, departures and net balances match. The [population definition changed in 2022](https://csu.gov.cz/pohyb-obyvatelstva-metodika). These aggregate counts cannot establish a cause.

A point forecast for year t uses either the observation at t−1 or the arithmetic mean at t−3, t−2 and t−1. Use the same vintage for observations and targets. Every year advances the window by one. Calculate the absolute error of each forecast before averaging. Keep the 1,062 equally weighted municipality-years separate from the three regional forecasts, which add local balances before evaluating the forecasts. The Python routine uses rational numbers, while TypeScript operates in thirds. Both round only for output.

After extracting the ZIP, run `python3 recalculate.py` for all eight checks or `python3 regional_forecast.py > results.csv` for the 1,065 forecast pairs. To check the primary sources, save the seven original XLSX files under their listed names and run `python3 check_workbooks.py PATH_TO_SEVEN_XLSX`. This last step is optional. The checker reads only the known revisions, and makes no network requests. After an upstream revision, review the data before changing the manifest.

## One evening in two time zone releases

The [December release](https://github.com/hphugosm/santa/commit/d78a99b6f0108b0b04445c6c5e4a8239fe0795a4) credits Tým Trampolín. Its [search index](https://github.com/hphugosm/santa/blob/d78a99b6f0108b0b04445c6c5e4a8239fe0795a4/places/stats.json) has 5,173,476 place records. The itinerary is a separate, authored set of 1,014 timed stops. Start and return at the polar base are outside the comparison. The [geographic credits](https://github.com/hphugosm/santa/blob/d78a99b6f0108b0b04445c6c5e4a8239fe0795a4/THIRD-PARTY.txt) trace place data to [GeoNames](https://www.geonames.org/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Codex compared the [2026e](https://www.iana.org/time-zones/releases/2026e) and [2026f](https://www.iana.org/time-zones/releases/2026f) editions of the IANA time zone database. For each stop, add its elapsed seconds to 24 December 2026 at 05:00 UTC. Convert this instant to local time using the stop’s named zone. Count adjacent pairs where the new local date and time precede the previous local reading. UTC increases across all 1,013 steps. Local time moves back in 88 pairs with 2026e and 90 with 2026f. Only the offset in Havana and Santiago de Cuba changes. No visitor device data is collected. The plot is evenly spaced by stop index. Its line segments connect scheduled values and carry no intermediate time information.

To refresh the comparison from the repository root, use Python 3.9+ and the system `zic` time zone compiler. Work in a temporary directory. The extractor reads a literal data array, verifies the three original files and compiles the time zone files in isolation. It never executes the application or modifies the host's clock or time zone settings.

```sh
files="$(mktemp -d)"
curl -fsSL "https://raw.githubusercontent.com/hphugosm/santa/d78a99b6f0108b0b04445c6c5e4a8239fe0795a4/assets/index-Ct3dpGv4.js" -o "$files/index-Ct3dpGv4.js"
for v in 2026e 2026f
do
  curl -fsSL "https://data.iana.org/time-zones/releases/tzdata$v.tar.gz" -o "$files/tzdata$v.tar.gz"
done
python3 tools/export-flight.py "$files"
python3 tools/evidence_bundle.py
```

The offline ZIP uses only precomputed offsets. No system time zone database or compiler is required to repeat the summary with `recalculate.py`.

## Authorship and illustration

The [log component](../tym-trampolin-astro/src/components/site/ResearchLog.astro) links the student and tool credits to the independently addressable checks. OpenAI Codex selected, implemented and ran all eight retrospective checks in December 2026. Re-running these scripts verifies arithmetic on the stated inputs. It provides no independent review or field validation. The record distinguishes assistance in the original work from the later web publication and keeps the review field empty until documented.

`src/data/evidence.ts` contains the public proof links and profile credits. `src/data/portfolio.ts` distinguishes authors from publishing accounts and release credits. Team statements are identified where public rankings do not give details. A score reflects only the scope of its source. No private repository, correspondence or private submission is needed to reproduce this build.

The About page jumper, power-line print and envelope print are AI-assisted editorial illustrations. The jumper does not depict a team member. The grid and the flat island diagram are original SVG drawings. The home illustration is a procedural Blender model. Locations and counts are illustrative, while the labels report actual F24 capacities. Regenerate the artwork with Blender 5.2 and the locked portfolio tool dependencies.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/portfolio/art/island.py -- /tmp/island.png 1920 36
node tools/portfolio/art/island.mjs /tmp/island.png
```
The selected work map uses real municipal polygons, with an equirectangular projection adjusted at the centre of the country. The legend encodes the presence of a 2026 solar capacity record. White includes reported zeroes and orange indicates missing data. The build asserts all 6,258 distinct IDs and a 4,484 / 1,774 partition. The print and interactive study use the same release. Regenerate the print from the pinned 0.6.1 checkout with `node tools/portfolio/art/coverage.mjs /path/to/energomapa-cr`.

The photographs are from the existing team archive. Screenshots were captured from the linked public applications on 29 December 2026, including a recorded example in ClearMessage. The supplied team symbol retains its original geometry. License notices for the self-hosted web fonts are in `public/fonts`.

## Member profiles and source boundaries

- [LookUp #7](https://www.youtube.com/watch?v=1lBHlnD6FcQ&t=115s), published by the school, names the original trio. The school’s SHAKE roster and organiser’s Prague standings support membership and a team score only. No individual Prague score or specific task is assigned to Vojtěch. The thank-you card is a team artifact. The school’s final report names Daniel and Hugo.
- The [filming discussion](https://www.youtube.com/watch?v=1lBHlnD6FcQ&t=310s), [joint presentation](https://www.youtube.com/watch?v=1lBHlnD6FcQ&t=399s), [first site](https://www.youtube.com/watch?v=1lBHlnD6FcQ&t=842s) and [quiz task](https://www.youtube.com/watch?v=1lBHlnD6FcQ&t=1595s) are participants’ accounts. Keep the two students’ work joint and credit the teacher’s filming support. No clip or transcript is rehosted. The English excerpt of Hugo’s November SHAKE article is explicitly a translation.
- Hugo confirmed that [Jan “Honza” Smrž](https://hphugosm.github.io/honza-smrz-portfolio/) is the fourth team member. The [technical club course](https://czv.cvut.cz/b86f231a-1536-4f68-8af4-a78235e56fed-ovladame-roboty-2/) lists four instructors. The [school](https://www.gymnaziumdc.cz/udalost/dva-studenti-gymnazia-decin-byli-nominovani-do-souteze-stredoskolak-usteckeho-kraje-2026) identifies his teaching subjects and workshop responsibilities. The [Build the Change report](https://polar.cz/zpravy/ostrava/ostrava-poruba/11000050804/deti-z-porubskych-zs-stavely-porubu-z-lega-chtely-by-parky-a-kolotoce) identifies him as an instructor at the free Poruba workshop. Three schools took part. No individual teaching hours, pupil outcomes or subsequent city projects are inferred.
- [CTU’s 2024 results](https://www.ksi.fjfi.cvut.cz/informacni-deska/hackathon-mlai-2024-zna-sve-viteze) and [school report](https://www.gymnaziumdc.cz/udalost/skvely-vykon-v-hackathonu) credit first place to Robin János Morvai and Jan Smrž. This was before Tým Trampolín. Hugo confirmed he and Honza attended the October 2026 hackathon together. The public TT-Decin history supports Hugo's publishing credit. The attendee link carries no publishing or individual code credit. Neither a rank nor a division of labour is inferred.
- None of the photographs are labelled as individual portraits. The [robot model](../tools/portfolio/art/robot.py) is an original illustration of a line-following robot for the profile. It does not purport to show the course equipment or a student creation.
- The member pages use `@media print` to print the same dated selection the visitor can read on screen, with links to both sources for each entry. The printed version substitutes public source material for interactive links to the local preview. The full profile URL is canonical. It requires the new site to be released.

## A separate learning exercise

ELBOT’s [course page](https://elbot.cz/course/view.php?id=156) shows a flower club story, learning objectives, group credit and a list of seven lessons. These can be checked without enrolling. We do not represent full access as anonymous. The book club example, response slip, self-assessment and later room-allocation problem were created for this portfolio with AI assistance. They are separate from the competition course and no teaching effect was measured. Each reader can try 12 contact plans. Only the chosen channels enter a share link. The free-text reflection has no form, network request, storage key or tracking event.

## Experiments and work in progress

- Hugo confirmed that YEZAM was his own project despite the team credit on version 1.0. Codex assisted him. Results on the prospectively chosen test set are self-reported. The local report covers 34 negative examples and six foreground queries. The single wrong foreground selection failed the test. The browser exercise uses seven new fictional landmark pairs, integer times and equal votes. It does not import any recordings, reference fingerprints, test artifacts or recognition code. The Wang paper and MDN link are methodological background.
- Triple T’s team account distinguishes 9,027 active canvas draws from 9,030 video frames including lead-in and tail. The ten observed gaps above 100 ms are intervals between browser draws. They cannot establish dropped frames in an exported video or the latency of a projection system. The native texture comparison is a separate, later test. The portfolio's WebGL study is a new silent mesh and a pair of deliberately constructed clocks. Both have 30 intervals in one second. The second schedule has 12 even intervals, a 200 ms hold and 17 shorter intervals. The clocks, values and manual steps still work without WebGL. Without JavaScript, the text and timeline show the 570 ms comparison.
- Tour de App is a dated team update. Hugo confirmed the two participants, Hugo Kubíček and Daniel Voženílek. The two linked directories document the season and format only. Detailed claims about points or individual assessment deadlines have been omitted. The organiser's own dynamic page was returning a rendered error during review. A successful HTTP status alone was insufficient to consider it a working link. No entry, submission code, private link or result is included.
- The two research exercises are separate from the team's original implementations. The cover illustrations, timing examples and explanatory prose were made for this redesign. To regenerate all three plates use `node --experimental-strip-types tools/portfolio/art/plates.mjs` with the locked tools installed and Chrome with WebGL 2 available.
