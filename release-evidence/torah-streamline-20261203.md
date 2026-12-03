# Streamlined Weekly Torah Class opening

Published through the ChabadOne page body. No shared assets or header/footer were changed. The before/after snapshots are the rollback and intended published source.

Removed the duplicate next-class hero markup and every script reference that dereferenced it. The introduction now uses headline and welcome/actions columns on desktop and stacks on phones. The carousel alone shows class artwork, with Next class on the automatically featured first card. All 11 dates, date rollover, registration choices and end-of-season handling remain intact.

torah-streamline.css and torah-viewport.js are embedded reference source copies, not new external loaders. The viewport script adds width=device-width,initial-scale=1 only when the Torah root exists and no viewport meta is already present. It preserves pinch zoom and is idempotent.

Independent reviews found no actionable issues in the absent-banner handling, layout CSS, or viewport guard. Four new tests execute all inline scripts with initial, post-class, JLI-gap and season-end dates and pass. Full suite: 75 pass, 3 existing unrelated failures (school navigation and two bundle integrity checks). The four tests also pass after the viewport addition.

Phone and desktop previews and freshly loaded public views were visually inspected. Live CSS widths 320,390,768,820,1024,1280 have no horizontal page overflow. Registration and schedule widths match throughout; the native form measures 1056px at 1280. Carousel arrows work, first featured date remains December 15, all 11 cards remain present, and console errors are empty. No registration submitted. Browser viewport overrides were reset.

Rollback: replace the page body in ChabadOne Source with torah-before-streamline-20261203.html and Save. This restores the previous hero and script together.
