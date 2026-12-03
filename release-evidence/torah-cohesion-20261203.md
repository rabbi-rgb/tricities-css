# Carousel and registration cohesion

Published directly in the ChabadOne page body. torah-cohesion.css and torah-cohesion.js are embedded reference copies, not external loaders. The latest editor source was read after a separate editing session released the editor. Its existing gold accents and other changes were preserved. Shared stylesheets and header/footer were not changed.

The lead lesson takes 83% of the desktop track and 90% on phones. Desktop artwork sits beside the text; phones stack them. Unannounced lessons are narrower and do not take half the stage. The first card and its copy are cream. The facts boxes are replaced by one readable essentials line. The redundant swipe hint and its aria-describedby are removed together.

The native form keeps its nodes, action, field names, event handlers and date submission. An idempotent iframe stylesheet provides 52px fields, softer warm borders, smaller CSS dropdown arrows with a forced-colors native fallback, and larger date choices. Selected dates have a light neutral fill, muted wine border, and small burgundy check. There are no solid burgundy date tiles or large burgundy panels. On narrow phones the date grid switches to one column when the iframe is 280px or less. The parent form remains aligned with the page.

The previous arrow now disables by the first active card index, avoiding rounding errors after resizing. The source reference in torah-carousel.js matches the embedded change. A 771–959px header adjustment avoids an awkward four-line headline.

Validation: independent review found no blockers. Three new tests preserve native nodes/listeners/choices/action, guard unrelated pages, preserve dates/frame, and check the neutral selected state. The six carousel and cohesion tests pass after the final navigation adjustment. Full suite before final minor spacing/navigation adjustments: 78 pass, 3 existing unrelated failures (school navigation and two bundle checks). No form was submitted.

The preview was inspected on desktop and phone. The public page was visually checked at CSS widths 320,390,768,820,1024,1280. No horizontal page overflow. Form and schedule widths match at each width. Two dates were selected together, confirmed in the enabled native notes field, and cleared. The native attendance selector changed to Zoom and back to blank. Field height measured 52px, date tiles 54px. Carousel arrows and first-card disabled state work. Console errors empty. Temporary viewport overrides reset.

Rollback: replace the page body through ChabadOne Source with torah-before-cohesion-20261203.html and Save. The after snapshot records the intended published source.
