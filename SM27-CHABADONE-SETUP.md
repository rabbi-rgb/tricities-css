# SM27 — ChabadOne setup handoff (draft branch)
Do not activate this branch directly. Live DOM access was unavailable when drafted. Follow AGENTS.md before merging or publishing. No shared files modified.

## Native event — already created and active
- **Do not create a duplicate.** Event ID `24537`, segment ID `33226`. Public RSVP: https://www.jewishtricities.com/SM27 (verified redirect to https://www.jewishtricities.com/tools/events/register_cdo/eventid/24537). The native registration currently has a zero-cost Adult category, optional Additional Donation field and suggested $25 per person text; old Shabbat-specific sponsorship form was detached, and receipt messages updated. Capacity 25 inherited; confirm with Rabbi Mottel if a different capacity is needed. The selectable donation controls and flyer/visual styling remain pending.
- Admin Page Options: https://www.chabadone.org/platform/sitecontrol/admin/modules/reservations/pageoptions.asp?id=24537&pid=33226&v=pageoptions. Replace the inherited icon, upload the flyer and verify the resulting media URL. Previous upload attempted from the connected Chrome browser failed because the generated file was not available on the browser's device. Download the Library asset to that device before using the file chooser.
- Name: The Chevra: Smoked Meat Winter Social
- Thursday January 7, 2027, 7:00 PM America/Vancouver, Coquitlam. Do not invent end time or street address.
- Description: Join us for an evening of smoked meat, Scotch and good company.
- Native guest registration and contact/payment fields. Suggested $25 CAD contribution, higher options and custom amount exactly like Shabbat, not a mandatory $25 ticket plus another $25 donation. Preserve the native totals; verify multiple guests, custom amount, changes, back/forward, and no unintended double charge; no actual test charge.
- Confirmation: Thank you for registering for the Chevra's Smoked Meat Winter Social! We look forward to seeing you Thursday, January 7 at 7:00 PM in Coquitlam.
- Virtual path SM27 is already created; recheck after visual changes.
- Use final saved flyer "Vintage smoked meat social flyer.png" (Library ID libfile_c6490b906c5481919768ba80c3c64826, 3069612 bytes, logo and b”h, Scotch and brisket). Upload to ChabadOne media; copy actual HTTPS URL.

## Design
Based on Babka Bake event 24525: responsive split hero, compact info strip, native reservation form below. Existing source: babka-bake.css / babka-bake.js. SM27 uses deep teal, warm cream and copper with full uncropped flyer. No payment fields are touched. Confirm actual live DOM #RegisterSinglePage and #Performances. Inspect duplicate #RegisterHeader; only suppress it if verified redundant and no controls/notices are lost. Do not blindly copy Babka's $25 fixed ticket or optional *additional* gift code.

## Activate only after review
1. Use event ID 24537 and the uploaded image URL. Run AGENTS.md tests (pnpm install --frozen-lockfile; pnpm test; markup compatibility check, actual regression case, independent review; preview phone/tablet/desktop). Merge draft branch to main only once verified. Wait for GitHub Pages deployment.
2. Add these **new** references to existing ChabadOne custom header/footer; leave all current code and Babka references intact. Short versioned loaders only. Substitute actual ID and flyer URL, never placeholders:
```html
<link rel="stylesheet" href="https://rabbi-rgb.github.io/tricities-css/sm27-event.css?v=1">
<script>window.tcSm27Config={eventId:"24537",flyerUrl:"UPLOADED_FLYER_HTTPS_URL"};</script>
<script defer src="https://rabbi-rgb.github.io/tricities-css/sm27-event.js?v=1"></script>
```
3. If custom code requires acknowledgment, follow user approval requirements. Recheck actual loaded URLs/status and no duplicate hero, native form, totals/payment without submitting. Verify Shabbat, Babka, homepage, Chai, and mobile widths per AGENTS.md. Publish only with user authorization. Rollback: remove just the three SM27 references; native event remains accessible. 
