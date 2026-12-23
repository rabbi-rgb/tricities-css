# Website change and release safeguards

These assets style https://www.jewishtricities.com on ChabadOne. The content editor and GitHub are separate sources of change. A successful GitHub Pages deployment does not prove the website renders correctly.

For every website styling or script change:

1. Read the affected page's current DOM and the existing page-specific styles/scripts. Do not infer correctness from a working homepage or stylesheet loading successfully.
2. Preserve native form nodes, names, IDs, action, validation handlers, and the visitor's choices. Move existing nodes rather than cloning or replacing payment/contact controls. Never submit a test donation.
3. Keep shared rules scoped. Check exclusions for Chai (`.tc-chai`), High Holidays (`.tc-high-holidays-minisite`), and syndicated pages before adding global overrides.
4. Run `pnpm install --frozen-lockfile` and `pnpm test`. Add a regression case for the actual failure being fixed. Export the freshly loaded public Chai DOM using approved browser tools, then run `pnpm check:markup /absolute/path/to/chai-dom.html` to check current markup compatibility; this is structural, not a visual check. Direct automated requests may be blocked by ChabadOne, so CI uses the saved fixture rather than pretending to verify the live site.
5. Before publishing, independently review the code. For this user's work, use another agent when available and resolve its actionable findings.
6. Visually inspect the affected pages in a preview, then on the freshly loaded public website after publishing. Include the homepage, Chai, and any other page families touched by shared CSS. Check at phone (320/390), tablet (768/820/1024), and desktop (1280) widths. Check overflow, headings, navigation, gift controls, and FAQ/partners disclosures. Record screenshots. Tests using a DOM simulator cannot approve layout.
7. For Chai, check Bronze/Silver/Gold selection exclusivity, custom amount enabling/clearing, recurring opt-out persistence beyond the initialization retries, FAQ expand/collapse, and the hero jump. Inspect console errors. Do not enter card details or submit payment.
8. Save exact before/after assets and ChabadOne header/footer, and a rollback instruction. Change only the intended loaders. Wait for successful asset deployment before activating a new cache version. Each asset has its own version: Chai JS is loaded in the ChabadOne header; refinement CSS is loaded inside `chai-club.js`. Bump the relevant loader whenever that asset changes.
9. Verify the public page uses the intended version and repeats initialization without duplicate sections. Report precisely what was checked, what was not, and whether an independent review occurred. Never claim all pages are verified from representative samples.

The CI workflow detects regressions on pushes/PRs. It is not a deployment gate: the existing GitHub Pages publishing workflow runs independently. Do not claim deployments are blocked by these checks or that CMS-only changes trigger them.


## Performance and loader contract (required for every change)

The deployed Custom Header Code and Custom Footer Code are maintained in `deployment/chabadone-header.html` and `deployment/chabadone-footer.html`. Read [the deployment instructions](deployment/README.md) before touching either. Edit the canonical templates first, rather than appending more global overrides in ChabadOne.

- Maintain one shared theme stylesheet and reuse/consolidate existing CSS and JS. Never load a new page-specific asset globally. Use `tcLoadPageAsset` with the exact article/event ID and canonical-path handling; preserve conservative fallbacks on registration receipts and unknown native registration routes. All scripts must initialize safely when loaded after DOMContentLoaded and must be idempotent. Keep the documented exceptions until those files are proven safe to defer or scope.
- Homepage must load `homepage-v3.js` once. It alone loads the upcoming-events data using one date-range request (today through three months ahead); the dedicated Upcoming Events page uses one six-month request. Never restore the legacy homepage calendar carousel script or per-month requests. When changing the v3 version or first hero image, update its matching root-only preload.
- Until native homepage HTML can be rendered in ChabadOne, preserve the root-only first-paint guard, immediate release on successful v3 activation, and unconditional two-second fail-open fallback. Never hide navigation, footer, or non-home page content. Test script failure/disabled JavaScript as well as successful activation.
- Keep CMS inline JS tiny. Write logical AND with spaces (` && `) so ChabadOne cannot convert sequences such as `&&registration` into named HTML entities. Verify the actual published source and syntax, not just the GitHub file.
- Baseline (2026-12-22): 16 custom external script/stylesheet tags on the homepage, reduced from 45; one theme stylesheet. Treat that as a maximum, not a target to exceed. Any additional asset requires a documented necessity and offset or an explicit approved exception; prefer consolidation. Count actual rendered tags and unique resources, checking duplicates and page placement. Native ChabadOne assets are separate. Measure mobile first paint and timing with a throttled network when tooling allows; do not infer load performance from tag counts alone.
- Run `node --test tests/chabadone-performance.test.cjs` alongside the full test suite. Add regression cases for any changed route, asset, or rendering mechanism. Preview and verify a fresh public home, calendar, relevant content pages, donation/Chai, form registrations and receipt routes as applicable; never submit a donation/reservation.
- Keep public repo sources limited to safe deployable code. Save exact live CMS backups privately before changing them, not in the public repository. Do not delete older pinned files that are needed for rollback.
