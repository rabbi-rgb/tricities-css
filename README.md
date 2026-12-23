# Tri-Cities website assets

## Checks before releases

Use Node 22 and pnpm 10.18.3:

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm check:markup /absolute/path/to/fresh-chai-dom.html
```

Tests cover the Chai missing-wrapper incident, repeated initialization, existing/malformed markup, form control identity/handlers, unrelated pages, and gift choice behaviour. The read-only markup check exercises a fresh public Chai DOM exported through the browser against the repository script without executing external scripts or submitting a form.

GitHub runs the fixture regression tests on pushes and pull requests; they can also be run manually under Actions. They detect problems but do not block the separate GitHub Pages deployment. CMS-only edits do not automatically run these checks.

Follow [AGENTS.md](AGENTS.md) for the required desktop/mobile visual checks, independent review, cache versions and rollback evidence. Passing structural tests is not approval of the page's appearance or payment processing.

## Shared design stylesheet bundle

`site-polish-bundle.json` records the 11 original header stylesheets plus the now-explicit historical campaign/event override tail in original cascade order and their SHA-256 hashes. The generated polish CSS preserves every original byte; the reconciled content-named artifact is byte-identical to the formerly edited legacy bundle. The standard shared design bundle additionally removes standalone explanatory comments, exact retired carousel-only rules and reviewed earlier exact duplicate rules; source files remain available.

After changing one of those source files, run `node scripts/build-polish-bundle.cjs`. For changes to either the polish source bundle or `site-theme.css`, run `node scripts/build-shared-design.cjs` to generate the content-named shared stylesheet. Deploy the new files and update the canonical header to the new immutable pins before running `pnpm test` (which checks bundle freshness). Review responsive previews before activation. The legacy registration/receipt routes still load the previous order of separate polish and theme styles; preserve these exceptions and update those pins as applicable. Keep old bundle files available for rollback. Do not change a content-named file in place.

Rollback uses the exact pre-change ChabadOne header saved with the release backup. If other work has updated that header since, restore only the affected previous immutable bundle pin in its original position; preserve newer unrelated edits. Original component sources, site-shell and Chai-specific files remain available for rollback.


## Homepage first-paint and page-specific loading

The canonical ChabadOne deployment templates are in [deployment/](deployment/README.md). They provide the homepage's two-second fail-open first-paint guard, one theme loader, route-scoped assets, and consolidated archived registration code. Keep these templates synchronized with the live CMS. Run `node --test tests/chabadone-performance.test.cjs` for focused loading regression checks, and follow the mandatory performance contract in [AGENTS.md](AGENTS.md). The December 22 optimization reduced observed homepage custom CSS/JS tags from 45 to 16 and then 8; it is not a measured speed benchmark or a native-server-rendered homepage.

## Conservative CSS cleanup

`node --test tests/shared-css-cleanup.test.cjs` protects comments inside strings and URLs, legacy/native fallbacks, mixed selector lists and media-query order. Build both bundles deterministically; never hand-edit the generated assets. Use performance coverage as investigation evidence only. The December 22 CSS release reduced the standard shared stylesheet from 344,072 to 313,009 bytes, preserving the legacy registration cascade. The published page must be checked after any pin change.
