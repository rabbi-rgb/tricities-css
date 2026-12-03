# Weekly Torah Class finishing pass

Published directly in the ChabadOne page body. torah-finishing.css is embedded in the body, not a new external loader. Header/footer and shared assets were not changed.

Removed the JLI break notice markup at the user's request. The 11 existing class dates, January–March gap, automatic rollover, native registration iframe, full-width alignment and carousel remain intact. Tightened the welcome and location copy. Added restrained shadows to the next-class card, lesson cards and native form container, a 2px desktop hover lift, arrow hover colors and a 450ms next-card entrance. Animated effects only apply when prefers-reduced-motion is no-preference.

Independent review found no blocking issues. Two added tests pass, covering preservation of dates/frame/jump and reduced-motion handling. Full suite: 71 pass, 3 existing unrelated failures (school navigation and two bundle integrity tests).

The preview was visually checked at 390px. Public phone and desktop views were visually checked. No page overflow at 320, 390, 768, 820, 1024 or 1280. Form and schedule widths match at every checked width. Native form width is 1056px at the 1280 viewport. Live carousel arrow navigation works. Console errors: none. No test registration submitted.

Rollback: replace the Weekly Torah Class body through ChabadOne Source with torah-before-finishing-20261203.html and Save. This restores the prior carousel page without changing shared assets. The after snapshot stores the final intended source.
