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
- The island drawing is conceptual. The competition marks encode the two published rankings only. The team's own SHAKE article is the source for the calculator and the 88 known scenarios. The atlas and the final were separate outputs.

## Authorship and illustration

`src/data/evidence.ts` contains the public proof links and profile credits. `src/data/portfolio.ts` distinguishes authors from publishing accounts and release credits. Team statements are identified where public rankings do not give details. A score reflects only the scope of its source. No private repository, correspondence or private submission is needed to reproduce this build.

The home cutout, power-line print and envelope print are AI-assisted editorial illustrations, not images of students or photographs of the submissions. The grid and island are original SVG drawings. The photographs are from the existing team archive. Screenshots were captured from the linked public applications on 29 December 2026, including a recorded example in ClearMessage. The supplied team symbol retains its original geometry. License notices for the self-hosted web fonts are in `public/fonts`.
