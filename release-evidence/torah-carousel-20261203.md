# Weekly Torah Class carousel and aligned form

Live page: https://www.jewishtricities.com/templates/articlecco_cdo/aid/6736121/jewish/Weekly-Torah-Class.htm

Published directly in the ChabadOne page body on December 3 UTC (December 2 Vancouver). torah-carousel.css and torah-carousel.js are embedded at the end of the page body. These source files are reference copies, not additional active loaders. Existing shared assets were not changed.

The iframe's injected .cco_templatelates_content max-width changed from 760px to 100%. The parent registration wrapper now has no narrower maximum. Native form nodes, names, handlers and submit behavior remain unchanged. The primary registration link points to #register.

The carousel moves original lesson nodes after the original rollover script captures them. That script continues to control past dates, next class, JLI break, season end and registration date availability. The slider observes hidden attributes for its own count and empty state. No autoplay.

Validation: independently reviewed. The new carousel tests pass (node preservation, duplicate initialization, arrows, keyboard navigation, rollover and empty state). Full suite: 69 passed, same 3 pre-existing failures (school navigation and two bundle integrity checks). Phone 320/390, tablets 768/820/1024, desktop 1280 visually inspected in the connected browser. No page overflow observed. Native form outer border and page content both measured 346px at 390 and 1056px at 1280. Multiple dates checked together and confirmed in the enabled native notes field, then cleared. No registration submitted. Live console had no errors.

Preview on the CMS domain cannot load the native registration form; the public website form was verified separately. Arrow navigation was verified live. Touch hardware swipe was not available; horizontal touch scrolling uses native overflow rather than custom gesture handlers.

Rollback: open the Weekly Torah Class page in ChabadOne Publishing, use Source and replace the body with torah-before-carousel-20261203.html, then Save. The after snapshot records the exact intended published source. Header/footer and existing external loaders are unchanged.
