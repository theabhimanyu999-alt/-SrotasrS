# SROTAS — "BOOK VIA PRESCRIPTION": FULL FLOW SPEC (v1, for approval)

Goal: beat Healthians on design, flow, speed and trust. Healthians = upload photo, "Thank you", advisor calls 10 AM to 7 PM. Srotas = scan, instant reading, one-screen booking, live status.

## 1. Healthians baseline (from your video) vs Srotas
| Step | Healthians | Srotas |
|---|---|---|
| Entry | Upload Image / Take Photo tiles | Bottom sheet: Scan, Gallery/PDF, WhatsApp, or reuse a clinic prescription |
| Capture | Plain camera or gallery | Guided scanner: auto-edge, auto-capture, blur/glare/dark hints, up to 5 pages |
| Guidance | Static sample + Do's and Don'ts | Live guidance while shooting + annotated sample |
| After upload | "Thank you", advisor calls 10 AM to 7 PM | Tests read in seconds, matched to our catalogue, shown as editable list |
| Booking | Advisor books for you | Member, address, slot, price, payment on 2 screens |
| Saving | None | Cheaper package suggested only if it truly costs less |
| Status | None visible | Live tracker + saved in Records |
| Fallback | Tele-consult banner | In-clinic doctor visit; the new prescription attaches automatically |

## 2. Entry points
Home card "Book via Doctor Prescription"; Care tab upload icon; Records > Prescriptions > Add; search bar camera icon; clinic visit result ("Use this prescription"); Call/Chat advisor can also push a prescription link.

## 3. Screens
**S0 Entry sheet (bottom sheet).** Title "Upload your prescription". Buttons: Scan with camera (primary), Choose photo or PDF, Send on WhatsApp. If Records has a recent prescription: "Use Dr. {name}'s prescription from {date}". Line: "We read it in seconds. Free. Upload any time, 24x7." Collapsible "What is a valid prescription?" with an annotated sample (doctor details, date, patient, tests) and good vs bad photo examples.

**S1 Scanner.** Full-screen camera with a document frame. Auto-detects page edges, auto-captures when steady (haptic tick). Live hints: Move closer / Too dark / Glare, tilt phone / Hold steady. Torch toggle, gallery shortcut, page counter "Page 1 of 5". Permission denied: friendly screen with "Open settings" and "Choose from gallery" instead.

**S2 Review pages.** Thumbnails strip. Per page: adjustable crop corners (auto-applied), rotate, "Make it clearer" (document mode), delete, reorder. Quality chip per page (Good / Blurry, retake). Buttons: Add another page, Continue. Accepts JPG, PNG, PDF; compress anything over 5 MB silently.

**S3 Reading.** Animated scan line over the page, steps: "Reading your prescription" > "Finding tests" > "Matching to Srotas". If it takes over 20 seconds or fails: "Our care team will read it" and go to S8. Privacy line: "Only you and our care team can see this."

**S4 Tests found (core screen).** Header "We found 6 tests". Detected chips: Dr. name, date, patient (check against selected member).
- Each test row: matched Srotas name, the original handwriting snippet, a status (Matched / Check this), swipe or tap to remove.
- Amber rows for uncertain matches: pick between 2 suggestions.
- "Add a test" opens search.
- "Needs our team" list for lines we could not match, with "Ask advisor".
- Smart saving card: shown only when a Srotas package covers all tests for less than buying them separately, e.g. "Advanced Health Check covers these 6 and more for Rs X (save Rs Y)". One tap swaps, one tap dismisses.
- Partner items (scans, genetics, Pap smear) show "At partner centre" and are booked by callback.

**S5 Who, where, when.** Member selector with Add member; address (saved or locate me); slot picker (next 7 days, morning and evening bands, earliest slot highlighted). Auto fasting reminder from the tests' fasting rules ("Fast 10-12 hrs: dinner by 8 PM tonight"). Home collection only; partner items skip slot.

**S6 Review and pay.** Test list, price, bundle saving if any, collection fee (existing Rs 999 / Rs 149 rule shown as "Free home collection on orders Rs 999+"), wallet, payment methods, Confirm booking. Show the total before the user taps; no surprises after.

**S7 Confirmation.** Stamp-style check animation. Summary card, order id, "Prescription saved in Records", WhatsApp confirmation sent, "What happens next" timeline.

**S8 Advisor path.** For unreadable prescriptions or when the user chooses "Let the team book". Promise a time ("within 30 minutes, 7 AM to 10 PM; otherwise by 9 AM") and show chat and call buttons. The advisor can send the matched list back into S4 for the user to confirm.

**S9 Status tracker.** Uploaded > Reviewed > Tests confirmed > Slot booked > Collected > Report ready. Shown in Records > Prescriptions and as the Home "Next step" card. "Report ready" opens Report Story.

## 4. States and edge cases
Offline: save a draft, upload automatically when back online. Not a prescription (selfie, screenshot): "This doesn't look like a prescription." Old prescription (over 6 months): warn, allow. Wrong patient name: ask to confirm the member. Duplicate upload: "You already booked these tests on {date}." Upload failure: retry with the draft kept. Handwriting unreadable: S8. Tests we don't offer: show "Not available" and offer the nearest item. Minors: member age under 18 shows a guardian line. Large PDFs: compress. Accessibility: screen-reader labels, large-text safe, haptics optional. Hindi mode: all UI text Hindi, test names stay English.

## 5. Reading and matching rules
- Use a vision model to extract lines. Never invent tests. Map only to catalogue tests (`name`, `alsoKnownAs`, shorthand list below). Low confidence = "Check this". Unmatched = advisor list.
- Shorthand to map: CBC, Hemogram, LFT, Liver profile, KFT, RFT, Lipid, TFT, TSH, T3 T4 TSH, HbA1c, FBS, PPBS, RBS, Vit D, Vit B12, Ferritin, ESR, CRP, Urine R/M, Stool R/M, HIV, HBsAg, Widal, Dengue NS1, MP (malaria), Uric acid, Calcium, Creatinine, SGPT/ALT, SGOT/AST, PSA, Beta HCG, USG, X-ray, ECG, 2D Echo, TMT.
- The user always confirms the final list. Our care team reviews the booking and calls only if something looks wrong. Show "Matched by AI, checked by our team" on the review line.
- Never send the prescription image to the lab. Send only the confirmed test list.

## 6. Privacy and trust
Prescription images are sensitive health data. Ask consent on first upload, encrypt in storage, keep them only in the member's Records, let the user delete any time, and keep access to the user and assigned advisors. Check retention and consent wording against India's data protection law with your counsel before launch.

## 7. Design direction
- Feel: calm, clinical, premium. Paper-white document card on soft teal, one primary action per screen, a 3-dot stepper (Scan > Tests > Book).
- Motion: scan line sweep, auto-capture tick, matched chips "snap" into the list, saving card slides up, success stamp. All under 400 ms except the reading animation.
- Graphics to produce (our own, not copied): annotated valid-prescription sample, good vs bad photo examples (cropped, blurry, glare, flat bright), scanning illustration, success illustration, advisor illustration.
- Microcopy: short and warm ("Hold steady", "Got it", "We found 6 tests").

## 8. Decisions needed from you
1. Pay online only, or also pay at collection?
2. Advisor hours and the callback promise (the 30 minutes / 7 AM to 10 PM above is my proposal).
3. Does the vision reading use your Gemini key inside AI Studio?
4. Allow PDFs and WhatsApp upload now, or later?
5. Prescription age limit (6 months proposed).
6. Who verifies each booking (care team for every booking, or only flagged ones)?

## 9. Success measures
Upload to booked time, share of tests auto-matched, share of bookings needing an advisor, drop-off per screen, prescription-to-report completion rate.
