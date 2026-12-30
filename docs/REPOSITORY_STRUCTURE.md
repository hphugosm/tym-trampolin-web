# Repository structure

## Current build

- [tym-trampolin-astro](../tym-trampolin-astro/README.md) contains the static application, localized content, route definitions, game and media archive, admin pages and press downloads. Use `src/pages` for page composition and `src/data` for shared evidence.
- [tools/verify-site.py](../tools/verify-site.py) checks routes, links, authorship, metadata, data downloads, paired languages, admin entry points and the press ZIP from local files.
- [tools/portfolio](../tools/portfolio) is an isolated npm project. It owns Chrome tests, image encoding, print layout and sharing artwork. [tools/export-atlases.mjs](../tools/export-atlases.mjs) rebuilds the two map assets from the pinned public datasets.
- [tym-trampolin-editorial/prepare-production.mjs](../tym-trampolin-editorial/prepare-production.mjs) keeps the deployed URL inventory intact. The editorial HTML is historical. Keep its `dist` directory available for media compatibility and route checks.
- `tym-trampolin-astro/dist` and `production-dist` are generated locally. [The workflow](../.github/workflows/deploy.yml) verifies both. Only `production-dist` is uploaded from the main branch.
- [tools/serve-preview.mjs](../tools/serve-preview.mjs) serves the packaged files on loopback. It denies writes and adds a preview-only indexing restriction by default.

## Historical implementation

The following inventory describes the earlier HTML site. For the current release process see [operations](OPERATIONS.md).

## Top-level pages

- `index.html` - main landing page
- `admin.html` - admin dashboard
- `eshop_tym_trampolin.html` - e-shop page
- `album-listen.html` - album player/listening analytics
- `kilometry-jdes.html` - runner game
- `tym_trampolin_doom.html` - doom game
- `memes.html` - meme interactions

## Shared runtime logic

- `tracking.js` - analytics queue + endpoint config + local metrics

## Backend

- [The former Apps Script collector](../backend/google-apps-script/README.md) has been retired from this tree. Its hosting status must be checked separately. For the active Supabase clients see [security and privacy](SECURITY.md).

## Documentation

- `README.md` - project overview and onboarding
- `docs/SECURITY.md` - security model and hardening details
- `docs/OPERATIONS.md` - deployment and operational procedures
- [Academic workflow](academic-workflow.md) and [experiment notes](experiment-template.md) cover evidence updates. [records.py](../tools/records.py) checks and creates dated editions in the Astro public directory. Local drafts in `review-research/` and `review-cv/` stay out of version control and Pages.
- `docs/REPOSITORY_STRUCTURE.md` - this file

## Legacy files

- `archive/html/` - historical html snapshots kept for reference

## Security tooling

- [Release audit](../tools/security/audit.sh) checks the assembled artifact, media and archive contents, script policies, client key allowlist, package sources and pinned Actions. [Materials check](../tools/materials.py) detects drift between print and social files and their inputs.
