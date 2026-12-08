# SROTAS — PHASE 2: LOAD THE CATALOGUE (Healthians-parity)

Attached: `srotas_catalogue.json` (single source of truth), `srotas_catalogue_guide.md` (data dictionary, read it first), and the Healthians video (visual reference: copy layout, order, card design, spacing and motion; change only Srotas brand identity). Do not touch the bottom nav, Records, Journeys, Profile logic or the Rs 999 / Rs 149 collection-fee rule.

## 1. Data
- Replace every hard-coded test, package, category and doctor-prescription package with data read from the JSON. Nothing about tests or packages stays hard-coded anywhere (Home, Care, search, cart, Records).
- Obey `rules` in the JSON on every screen. Use `homeSections[].destinations[]` (`liveTestIds`, `livePackageIds`, `live`) to build Home rows and destination pages. Hide any row or card that is not live. Never show an empty or half-filled row.
- `partnerNeeded` items (imaging, genetics, clinic) show an "At partner centre" chip and book via "Request a callback", not home collection.
- Keep one flag for `meta.demoData` so real lab prices can replace the placeholders later. Never show "demo" to users. Never show anything from `benchmarks` or any competitor name.

## 2. Counting rule
- Card headline = `headlineLabel` ("83 tests") with `subLabel` ("8 profiles") smaller beside it.
- Package detail: `countLabel` plus each `includes[]` profile with its own count ("Liver Function Test (12 tests)"), expandable to the test's `parameters[]` with a small "calculated" tag on derived values.
- Never show an app-wide total.

## 3. Pages (Healthians pattern, in this order)
1. **Blood Tests landing:** back + title + cart, location chip, search, "Browse by Health Concern" icon grid with See all, advisor banner (Call Now / Chat), Full Body packages row with `filterChips.popularPackages`, Popular Blood Tests list (tests with `popular:true`) with + add buttons, Packages by Gender & Age (male row, female row), Lifestyle grid, Book via Doctor Prescription banner, Care Plans row, footer.
2. **Specialized Tests landing:** same shell; one row per `tiles[].categories` value, then organ cards.
3. **Full Body Checkup landing:** tier cards in the order of the `Full Body Tiers` destinations, then gender and age rows, then Care Plans.
4. **Scans & Imaging landing:** one row per scan category.
5. **Destination pages** for every concern, organ, lifestyle habit, season, care plan, tier and scan type: title, `intro`, live tests and packages, filter chips, sort.
6. **Package detail** and 7. **Test detail** (section 4).
8. **Search:** index `name`, `alsoKnownAs`, `concerns`, `organs`, `lifestyle`. Rotating placeholder from `filterChips.searchPlaceholders`. Recent and popular chips on focus.

## 4. Detail page spec
- Header: name, `headlineLabel` + `subLabel`, `fasting` / `fastingLabel`, `reportLabel`, `whoFor`.
- Included profiles accordion with counts; parameters expandable.
- Price block: strike-through `mrp`, `price`, `discountPct`, small "vs booking separately" line.
- Member selector (1, 2 couple, 4 family) using `pricing`: show total and per person. Hide the selector when `pricing.coupleTotal` is null.
- Sticky Add to cart / Book Now, floating Call to Book pill, Report Story teaser line.
- Test detail adds "Also included in these packages" from `inPackageIds`, `instructions`, and `reviewNote` wording where present.
- Cart keeps member count per package. Collection fee follows the existing Rs 999 / Rs 149 rule on the cart total.

## 5. Look and feel
- One card design everywhere: name, test count pill, "Know more +", report time, offer strip with strike-through price, full-width teal Book Now.
- Image file per destination = `imageSlot`. If missing: brand-tinted gradient with icon, never a blank box.
- Skeleton shimmer while loading, fade-up sections, press scale 0.97, reserved image heights.
- Language purity: UI labels, section titles, concerns, organs, lifestyle and care plans follow the chosen language. Test and package names stay as English medical terms. Never mix two languages inside one label.

## 6. Home wiring
Rebuild the Phase 1 Home rows from `homeSections` with the same hide rule. Tapping a card opens its destination page.

## 7. Output
Return the updated code, then list: rows hidden by the rules, partner-only items shown with the chip, image slots still missing, and any JSON field you could not use.
