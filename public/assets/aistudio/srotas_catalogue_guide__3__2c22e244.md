# Srotas Catalogue — Data Guide for AI Studio

`srotas_catalogue.json` is the single source of truth for every test, package, browse row, scan and service in the app. Read this guide first, then the JSON.

## Top-level keys
| Key | What it is | Used for |
|---|---|---|
| `meta` | currency, demo flag, couple/family discounts, language rule, collection-fee note | global config |
| `rules` | hard rules in plain words | obey in every screen |
| `tiles` | 4 entry tiles (Blood Tests, Specialized Tests, Full Body Checkup, Scans & Imaging) with their `categories` | top tiles and landing pages |
| `filterChips` | filter chips for package rows + rotating search placeholders | chips, search |
| `homeSections` | 9 browse rows, each with `destinations` that already list live item ids | Home rows, destination pages |
| `tests` | 170 individual tests (lab, scans, DNA) | Test detail, lists, search |
| `packages` | 95 packages with `includes` (profiles) and `pricing` | Package cards and detail |
| `services` | every Healthians-type service and Srotas status (Have / Build / Partner / In catalogue) | decide what to build or hide |
| `benchmarks` | internal comparison with a competitor | INTERNAL ONLY. Never show in the app |

## Test fields
`id, tile, category, name, alsoKnownAs[], sample, fasting, fastingLabel, instructions, testsCount, measuredCount, calculatedCount, countLabel, reportHours, reportLabel, concerns[], organs[], lifestyle[], labRuns, mrp, price, discountPct, status, partnerNeeded (imaging | genetics | clinic | null), homeCollection, popular, reviewNote, parameters[] (name + Measured/Calculated, only for panels), inPackageIds[]`.
- `testsCount` = number of results printed on the report (a panel like Liver Function Test = 12). Single tests = 1.
- `popular:true` marks the rows for the "Popular Blood Tests" list.
- `inPackageIds` powers "Also included in these packages" on a test page.

## Package fields
`id, name, tile, fullBodyTier, gender (Male|Female|All), ageBand, carePlan, concerns[], organs[], lifestyle[], season, whoFor, profilesCount, testsCount, measuredCount, calculatedCount, headlineLabel ("83 tests"), subLabel ("8 profiles"), countLabel (full text), fasting, reportHours, reportLabel, sampleTypes[], valueIfSeparate, mrp, price, discountPct, savingVsSeparate, pricing{single, coupleTotal, couplePerPerson, familyTotal4}, badges[], popular, homeCollection, partnerItemIds[], status, priceCheck, includes[] {testId,name,testsCount,calculatedCount}, testIds[]`.
- `mrp` is the combined price if each test was bought separately; `discountPct` is the real bundle saving.
- Show the member selector (1 / 2 couple / 4 family) only if `pricing.coupleTotal` is not null.
- `homeCollection:false` means at least one item needs a partner centre: show a chip and "Request a callback".

## homeSections
Each row: `axis, title, uiNote, minLiveDestinations, showsOnHome, destinations[]`.
Each destination: `title, slug, intro, imageSlot, minItemsToGoLive, liveTestIds[], livePackageIds[], live`.
- Build the destination page directly from `liveTestIds` and `livePackageIds`.
- Show a row only if `showsOnHome` is true; show a card only if `live` is true.
- Image file name = `imageSlot`. If the file is missing use a brand gradient with an icon.

## Pages these data build
1. Blood Tests landing  2. Specialized Tests landing  3. Full Body Checkup landing  4. Scans & Imaging landing  5. Destination pages (concern, organ, lifestyle, season, care plan, tier, scan type)  6. Package detail  7. Test detail  8. Search.

## Counting and pricing display
- Card: `headlineLabel` big, `subLabel` small. Detail: `countLabel`. Inside the package: every `includes[]` profile with its own `testsCount` ("Liver Function Test (12 tests)").
- Never show an app-wide total.
- Price block: strike-through `mrp`, `price`, `discountPct`, and the line "vs booking separately".
- Cart collection fee: keep the existing Rs 999 / Rs 149 rule on the cart total.

## Demo data
`meta.demoData` is true. Prices and `labRuns` are placeholders. Keep one flag so real values replace them later. Never show the word "demo" to users.

## v2.1 additions (card system)
- `cardSystem` defines exactly what each card type may show. Follow it. Cards show only what Healthians-style cards show; everything else belongs on the detail page.
- `cardDescription` (tests, packages, destinations) is the one-line text for cards. Keep it to 1–2 lines.
- Destinations carry `cardType`, `startingPrice`; organ destinations also carry `featured` {name, price, mrp} and `featuredPackageId` for the organ card.
- `tiles[].internalNote` and `homeSections[].internalNote` are developer notes. NEVER display them.
- `meta.promo.maxRealPackageDiscountPct` is the highest real consumer-package discount. Any "up to X%" text must be computed from it and rounded down. Never hard-code a percentage.

## v2.2 corrections
- Section headings: use `displayTitle`, `rowLabel` and `rowTitle` only. `internalLabel` is a developer label and must never be shown (it contains words like rows, tiers, types).
- `placement.home` says whether a section appears on Home. Full Body tiers and Scans appear only on their own landing pages.
- Scan cards use `cardType:'scan'` with a View button.

## v2.3 (design pass)
- Price shows only on package cards, test rows and organ cards. `internalStartingPrice` is for planning only; never display it.
- Tests use `imageSlot` = one image per test category; packages use `imageSlot` = a group illustration. `srotas_image_slots.csv` lists every slot with ratio and size.
- `homeLayout.order` is the exact Home order; `homeLayout.removeFromHome` lists what must not appear on Home.
- Seasonal row: show only the season whose `activeMonths` contains the current month.

## v2.4 (allergy)
- New sections `Allergy Tests` (cardType 'allergy': rounded-square photo, UPPERCASE `cardLabel`, outlined Book Now, no price) and `Food Intolerance` (cardType 'foodIntolerance', priced single card).
- Allergy tests carry `parameters[]` with `group` (the allergens), `allergyCard` and an `imageSlot` like `allergy_pets.png`.
- `opens` on an allergy card says whether it opens a test detail page or a destination page.
- Search must index `parameters[].name` for allergy tests.

## v2.5 (member tiers)
- `pricing` now also has `tripleTotal3` (3 members). Tiers: single, coupleTotal (2), tripleTotal3 (3), familyTotal4 (4). Show per-person price = total / members. `meta.pricing.tripleDiscount` and `memberTierRule` describe the rule.
- Image slots are now listed in `srotas_image_slots_v2.csv` (241 slots with batch and type).
