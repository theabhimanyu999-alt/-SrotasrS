# SROTAS — PHASE 2F: ALLERGY TESTS (same pattern as Healthians, in our current design)

Attached: `srotas_catalogue.json` (v2.4, replaces the earlier file), `srotas_catalogue_guide.md`, `srotas_image_slots.csv`, and the Healthians video (reference: the "Allergy Tests" and "Food Intolerance" rows near the bottom of its Home, and its allergy cards). Add allergy to the app using the same components, colours, fonts, buttons, chips and skeletons the app already uses. Do not redesign anything else. Do not touch the bottom nav, Records, Journeys, Profile, the Care tab design or the collection-fee rule.

## 1. Data
The JSON now has 11 allergy items (Total IgE, Veg and Non-Veg food panels, Dust & Mites, Grass, Trees & Weeds, Moulds & Yeast, Pets, Insects, Drugs, and the IgG Food Intolerance panel) with the allergen list inside each (`tests[].parameters[]` with `group`), 4 allergy packages, and two new Home sections: `Allergy Tests` and `Food Intolerance`. Read everything from the JSON. Hide a card or row that is not live.

## 2. Home: "Allergy Tests" row (after Lifestyle Concerns)
Copy the Healthians row exactly in structure, in our styling:
- Heading "Allergy Tests". No See all link on Home.
- A horizontal scroll of rounded-square photo cards, about 104 x 104, corner radius 20, soft tinted background, using each destination's `imageSlot` (Insects, Grass, Moulds & Yeast, Veg & Non-Veg, Drugs, Pets, Dust & Mites, Trees & Weeds, Total IgE).
- Under each photo: the label in UPPERCASE (`cardLabel`), small and semibold, centred.
- Under the label: an outlined "Book Now" button, full width of the card, 36 px high.
- No price and no counts on these cards.
- Tap: if `opens` is "testDetail" open that panel's detail page; if "destinationPage" (Veg & Non-Veg) open a page listing both food panels.

## 3. Home: "Food Intolerance" row (after Book Tests by Organ)
Heading "Food Intolerance" with the one-line subtitle from the JSON. One card like Healthians: photo on a bright teal panel (4:3), name "Food Intolerance Test", price with strike-through, Book Now. This card is buyable so price is allowed. Wording must stay "IgG response to foods" and never say it diagnoses an intolerance.

## 4. Allergy landing page
Header like the other landing pages. Short intro. The allergy cards as a 2-column grid (same card as the Home row). Below them an "Allergy packages" row using the normal package card (Complete, Respiratory, Skin, Food). Then three short steps "How allergy testing works" (blood sample at home, lab checks IgE for each allergen, you get results in about 3 days). A note: results show sensitisation, not a diagnosis; discuss them with a doctor. Reach this page from the Specialized Tests landing and from the Allergy health concern.

## 5. Allergen panel detail page
Use the normal test detail layout plus:
- Name and "N allergens tested" (from `testsCount`).
- An accordion by `parameters[].group` with the allergen names as small chips (for example Cereals, Pulses & Legumes, Nuts & Seeds for the vegetarian food panel).
- Lines: Sample: blood. No fasting. Report in about 3 days.
- "Good to know": blood IgE tests are not affected by antihistamines.
- Price block and Book Now. Packages use the member selector only if `pricing.coupleTotal` exists.
- The disclaimer from section 4.

## 6. Other places
- Specialized Tests landing: replace the plain Allergy test row with the allergy cards row from section 2, and show the Food Intolerance row.
- Search: also index allergen names (`parameters[].name`) so "peanut" finds the vegetarian food panel and "dust" finds Dust & Mites.
- Prescription matching and the Records tab treat these as normal tests.

## 7. Rules to keep
Card text in full (no mid-word cuts), distinct icons if a photo is missing (tinted rounded square with the allergen icon, never a dark or blank box), language purity (UI in the chosen language, test names English), no competitor names, no prices on browse cards.

## Output
Return the updated code, then list sections 2 to 6 as done / partly / not done, the image slots still missing, and anything in the JSON you could not use.
