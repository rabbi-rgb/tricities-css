# ChabadOne deployment and performance maintenance

These are the canonical public-code templates for the global Custom Header Code and Custom Footer Code, synchronized to the December 22, 2026 live performance release. ChabadOne may normalize markup; never paste new patches onto the end of its global code.

## Release procedure

1. Read the fresh live public DOM and both CMS code fields. Save the exact existing values privately as a rollback backup. Compare them to these templates; merge legitimate intervening changes rather than overwrite them.
2. Modify the source asset or template in GitHub. Keep a single shared theme stylesheet. Move matching rules into the existing owner stylesheet; use one existing page-specific script for each page feature. Keep page-specific files route scoped using `tcLoadPageAsset(scope, tag, attributes)`. The router bases matching on the current path, canonical URL, article/event ID and native form nodes when they exist. Receipt/unknown-registration fallback intentionally favors preserving native workflows. Do not change or recreate native payment code.
3. Keep all pinned URLs immutable and bump the relevant pin only after verifying the asset has deployed. The first hero image and v3 preload must match the v3 asset and current photo. Keep the home guard root-only and fail-open after 2,000 ms.
4. Run the focused tests (`node --test tests/chabadone-performance.test.cjs`), full tests and required markup checks in [AGENTS.md](../AGENTS.md). Test script syntax as it appears after ChabadOne saves it; separate ` && ` from surrounding tokens, since the CMS can decode a named entity prefix.
5. Preview the CMS code, publish, reload public pages from scratch, and verify script execution, duplicate counts, form controls, scoped routes, responsive layouts and console. Check homepage, Chai, donate, Upcoming Events, any touched article and event pages, and non-submitting registration/receipt views. Never enter payment information or submit transactions.
6. Record the deployment, exact private backup location, tested routes, viewport sizes, observed asset counts and unresolved checks. CI currently detects regressions but does not prevent GitHub Pages or CMS changes from being published.

## Current scope and safe exceptions

- Root homepage: one v3 script, its preload, the native signup integration, shared code; no old homepage calendar carousel or known registration/donation-specific assets.
- Article/event pages: relevant event assets and consolidated archived Chanukah CSS/JS. Some shared form/donation helpers remain on nonhome pages to preserve aliases and native generated forms; narrow them only after verifying their real DOM and initialization timing.
- Chai JS and the older Hebrew School footer-09 script remain static for timing compatibility. Do not switch them to dynamic loading until their startup behavior is tested and repaired where necessary.
- The homepage has 16 observed custom external script/stylesheet tags (previously 45). The raw custom CMS code fell from roughly 156k characters to about 25k. Neither is a network byte or latency measurement. Platform-native resources remain separate.

## Rollback

Restore the exact private pre-release CMS header/footer saved by the operator; avoid resurrecting superseded code if subsequent changes have landed. If only a particular asset fails, restore its previous pinned URL and corresponding preload, leaving unrelated working changes intact. Recheck live routes and the homepage two-second fallback. Keep historical assets available; do not delete referenced older pins.

## Next phase: true native first paint and further bundling

This release is the safe intermediary; v3 still creates the design client-side. The native homepage editor did not expose a verified supported full-width custom-HTML placement during this release. Do not claim the homepage is server-rendered, or replace its native content with an untested injection. To complete the native migration:

1. Confirm a supported ChabadOne homepage custom HTML area in a non-public preview and verify that its exact markup appears in the initial server response, with JavaScript disabled.
2. Extract the existing v3 static markup and scoped CSS and retain its layout; render the markup natively with evergreen placeholders for changing data. Use one versioned homepage stylesheet, preferably shared where appropriate. Preserve header/footer and the native signup form and identity.
3. Refactor v3 into an idempotent hydration script that updates only the events, gallery, learning/inspiration, Shabbat times, signup and slider interactions. Do not duplicate DOM creation or request the calendar more than once. Use the current date-range endpoint, three months on home and six months on Upcoming Events.
4. Verify visual parity, mobile performance, accessibility, failed-network behavior and fallback before activating. Then remove the transitional first-paint guard, obsolete renderer, unused CSS and script loaders. Consolidate remaining shared assets and page-specific code in a measured, dependency-aware stage rather than concatenate blindly. Keep the prior release available for rollback.
