# Portfolio • design and engineering notes

## Screenshots

On 30 December the cover returned to the original jumper, vermilion circle and three mesh shapes from the first proposal. The type and introductory text follow the release candidate. The same interactive grid now appears below Selected work and in the Energy Olympiad case study next to the F24 figures. Both copies use native radio buttons. Only the jumper is preloaded on the homepage. The comparison below documents the earlier stages.

Three stages on 29 December 2026. Each column uses the same browser viewport as its neighbours. Open a screenshot for full size. The earlier homepage shows the existing production design. The Czech baseline was rendered from a local copy. The two proposals are local builds of [be448eb](https://github.com/hphugosm/tym-trampolin-web/commit/be448eb309c73fe335e9add3952fc1e0ade49161) and [5f34662](https://github.com/hphugosm/tym-trampolin-web/commit/5f3466262bc0d7ed0511554cccd595596550e501).

| Existing design | First proposal | Revised portfolio |
| --- | --- | --- |
| ![English, 1440 × 960. Original headline and suspended rock](portfolio/before-en.webp) | ![English, 1440 × 960. Jumper on a wire mesh](portfolio/first-en.webp) | ![English, 1440 × 960. Island model with four numbered controls](portfolio/after-en.webp) |
| ![Czech, 390 × 844. Rock above the headline](portfolio/before-cs.webp) | ![Czech, 390 × 844. Jumper and mesh controls below the introduction](portfolio/first-cs.webp) | ![Czech, 390 × 844. The interactive grid and its caption fit below the introduction](portfolio/after-cs.webp) |

In version two the island connected the first screen to a decision from the Energy Olympiad final. All four settings work without JavaScript. The earlier mesh remained interactive on the team page. The illustrations of the island and classroom robot were modelled for this portfolio. The pictures above show the site in a browser and are kept outside the production package.

## Direction

The [team’s visual guidelines](../tym-trampolin-editorial/reference/brand/README.md) give the project its symbol, the blue ink (#173DA5) and the premise of experimentation. Keep the approved transparent symbol intact. Keep people, source dates and project versions visible.

Reference review, 29 December 2026: [FIELD](https://field.io/) for scale and motion, [MIT Media Lab](https://www.media.mit.edu/) for integrating people with the work, [MIT Visualization Group](https://vis.csail.mit.edu/) for the relationship between projects and publications, [The Pudding](https://pudding.cool/) for small, testable questions, [Pentagram](https://www.pentagram.com/) for differences between projects, and [Nadieh Bremer](https://www.visualcinnamon.com/) for pairing artwork with data. No third-party artwork copied.

| Concept | Opening composition | Value | Trade-off |
| --- | --- | --- | --- |
| A. Contact sheet | A large documentary photo with a narrow strip of dated frames. Each opens a caption and its source. | Real people and an immediate sense of place. | Photographs mostly cover a single competition and cannot stand for every member. |
| B. Atlas | A field of municipalities, a legend and a variable to change, followed by project connections. | An immediate test of the work, portable to a research profile. | Would make a project authored by one member appear to represent the entire group. |
| C. A study of a leap | A black-and-white cutout framed by a blue trajectory, adjustable parameters, a large two-line statement. | A distinctive mark at the size of a poster, intelligible without motion. | Requires a clear separation between the illustrative figure and photography of the actual students. |

The first implementation used C on the cover. The figure expressed the slogan, but a reader had to scroll to see what the students built. The second version opens with the F24 proposal for a fictional island from the Energy Olympiad final. A purpose-built Blender model gives visitors four labelled capacities they can inspect without JavaScript. The quantities come from the competition calculator. The number and locations of the objects are illustrative. In that version the leap study moved to About. The contact sheet informed the member pages. The atlas became a map of solar records in Selected Work. Each piece retains a plain-language caption.

## Review criteria for the second version

| Reader and reference | Shortcoming in the first version | What a visitor can check now |
| --- | --- | --- |
| Admissions · [MIT maker portfolios](https://mitadmissions.org/apply/firstyear/portfolios-additional-material/) and [Yale research materials](https://admissions.yale.edu/supplementary) | A category such as “data” gave little information about a particular student's work. | Open the dated code change and test, listen to a joint account at a specific time or follow the credit to a school publication. A team placement never becomes a personal score. The profiles are supporting evidence. Each institution has its own submission process. |
| Engineering · [Swiss Solar Boat at EPFL](https://make.epfl.ch/projects/15/make-swiss-solar-boat-15) | An image of a finished project concealed the engineering trade-offs. | Compare storage variants against all 88 inputs or inspect a charging-station edge case and its test at a pinned release. Separate preparation, entry and later evaluations. |
| Scholarship · [Technovation](https://technovationchallenge.org/senior-rubric/) and [TU Delft’s Project MARCH](https://www.projectmarch.nl/pilot) | A plausible beneficiary could be mistaken for a measured outcome. | Check which fictional household loses breakfast, run the book-club activity or print a solar worksheet with a separate answer key. Neither exercise has measured learning outcomes. No partner or pilot is implied. |
| Research · [Distill](https://distill.pub/2019/activation-atlas/) and [Our World in Data](https://ourworldindata.org/grapher/electricity-mix) | A single average hid a reversal. | Choose a time window or omit one town, trace a computation, download inputs, recreate the figures offline and check the seven original workbooks. The added forecast is credited separately. |
| Interaction design · [Bartosz Ciechanowski](https://ciechanow.ski/bicycle/), [Nicky Case](https://ncase.me/trust/) and [The Pudding](https://pudding.cool/2025/08/onions/) | A gallery image could communicate a topic without showing what the visitor could learn. | Change one input and see one consequence. A synthetic offset, a clock interruption and a change of denominator each alter the result in a different way. The interactivity uses original artwork and data. |

The comparisons guide design decisions. There is no claim of affiliation, endorsement or ranking. See [the data notes](portfolio-data.md) for calculation methods and limits on attribution.

## Reading and sharing

Keep the source and main result available without scripting. The animated comparison requires a deliberate start and supports static manual steps. Use native controls, direct labels, pattern as well as colour, and a concise text update for changed results. Preserve public settings when switching language. Copy links scoped to one experiment, drop unrelated parameters and exclude free text. On mobile place the main creative exercise before the longer explanation.

## Deployment decision

The old release job tested Astro and then overlaid a second set of prebuilt HTML documents. This concealed changes to profiles, the Czech article, the newsletter and metadata from the Astro checks. Use Astro as the authoritative source of public HTML, and verify the assembled Pages artifact as well as the standalone build. Preserve the existing Games and Svelte admin routes. A push to a feature branch must not deploy production.
