# Portfolio • design and engineering notes

## Direction

The [team’s visual guidelines](../tym-trampolin-editorial/reference/brand/README.md) give the project its symbol, the blue ink (#173DA5) and the premise of experimentation. Keep the approved transparent symbol intact. Keep people, source dates and project versions visible.

Reference review, 29 December 2026: [FIELD](https://field.io/) for scale and motion, [MIT Media Lab](https://www.media.mit.edu/) for integrating people with the work, [MIT Visualization Group](https://vis.csail.mit.edu/) for the relationship between projects and publications, [The Pudding](https://pudding.cool/) for small, testable questions, [Pentagram](https://www.pentagram.com/) for differences between projects, and [Nadieh Bremer](https://www.visualcinnamon.com/) for pairing artwork with data. No third-party artwork copied.

| Concept | Opening composition | Value | Trade-off |
| --- | --- | --- | --- |
| A. Contact sheet | A large documentary photo with a narrow strip of dated frames. Each opens a caption and its source. | Real people and an immediate sense of place. | Photographs mostly cover a single competition and cannot stand for every member. |
| B. Atlas | A field of municipalities, a legend and a variable to change, followed by project connections. | An immediate test of the work, portable to a research profile. | Would make a project authored by one member appear to represent the entire group. |
| C. A study of a leap | A black-and-white cutout framed by a blue trajectory, adjustable parameters, a large two-line statement. | A distinctive mark at the size of a poster, intelligible without motion. | Requires a clear separation between the illustrative figure and photography of the actual students. |

Use C on the cover. Carry A through the competition record and team pages, and B into the municipal study. The opening illustration is a metaphor, never a portrait or evidence of participation. Keep actual results and interactive work within easy reach, with neither scroll interception nor a forced intro. Visitors using a keyboard, a reduced-motion preference or no scripting should still be able to read the work.

## Deployment decision

The old release job tested Astro and then overlaid a second set of prebuilt HTML documents. This concealed changes to profiles, the Czech article, the newsletter and metadata from the Astro checks. Use Astro as the authoritative source of public HTML, and verify the assembled Pages artifact as well as the standalone build. Preserve the existing Games and Svelte admin routes. A push to a feature branch must not deploy production.
