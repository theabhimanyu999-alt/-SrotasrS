# SROTAS — PHASE 3: PRESCRIPTION FLOW (build from scratch)

Attached: `srotas_prescription_flow_spec.md` (the full spec), `srotas_catalogue.json`, `srotas_catalogue_guide.md`, and the Healthians video (reference for the baseline flow only: upload, sample, thank you). Our flow must be clearly better in design, flow, graphics and presentation.

## Do
1. Delete the existing prescription screens and logic completely. Rebuild S0 to S9 exactly as the spec describes, in that order, with all states and edge cases from section 4.
2. Reading: send the pages to a vision model, return structured JSON (doctor, date, patient, lines). Match lines only to tests in `srotas_catalogue.json` using `name`, `alsoKnownAs` and the shorthand list in the spec. Never invent tests. Low confidence becomes "Check this", unmatched becomes "Needs our team".
3. Show the Smart saving card only when a package from the JSON covers every matched test and its `price` is lower than the sum of the tests' `price`. Otherwise hide it.
4. Partner items (`partnerNeeded` not null) show the "At partner centre" chip and book by callback.
5. Pricing and collection fee: existing Rs 999 / Rs 149 rule on the cart total, shown as in S6. Member count follows the catalogue rules.
6. Save every prescription and its status in Records > Prescriptions. Show the tracker (S9) there and in the Home "Next step" card only when a real order exists.
7. Use the Srotas brand look. Motion and microcopy as in spec section 7. No blank image boxes: use illustrations or brand gradients.
8. Language purity: the whole flow follows the chosen language. Test names stay English.
9. Open decisions in spec section 8 are unanswered: build with sensible defaults behind named config flags (payAtCollection=false, advisorHours "7 AM to 10 PM", prescriptionMaxAgeMonths=6) so they can change without code edits.

## Reuse the current app
Use the app's existing components (buttons, cards, chips, bottom sheets, skeletons, colours, fonts). The catalogue is now v2.4 and includes allergy panels; test matching must include them.

## Do not
Do not copy Healthians' images, text or layouts beyond the baseline. Do not show any competitor name. Do not change the bottom nav or other tabs.

## Output
Return the updated code, then list: screens built, states handled, config flags added, anything you could not build.
