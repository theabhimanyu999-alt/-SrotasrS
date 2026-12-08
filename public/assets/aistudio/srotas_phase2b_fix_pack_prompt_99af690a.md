# SROTAS — PHASE 2B: FIX PACK (23 problems found in the last recording)

Attached: updated `srotas_catalogue.json` (v2.1), `srotas_catalogue_guide.md`, and the Healthians video. Apply every fix below. Do not touch the bottom nav, Records, Journeys or Profile logic, or the Rs 999 / Rs 149 collection-fee rule.

## A. Card system (problem 21, applies everywhere)
Follow `cardSystem` in the JSON exactly. Cards show only what Healthians cards show:
- Package card: name, "86 Tests" + "Know more +", offer strip with strike-through price and price, Book Now. Nothing else (no profiles, report time, fasting, savings line, badges).
- Test row: name, optional one-line `cardDescription`, strike-through price and price, small + button.
- Organ card: image, organ name, featured package name as description, price + strike, Book Now.
- Concern, lifestyle, care-plan cards: image, name, `cardDescription`, Book Now (concern may show "From Rs startingPrice").
- Age cards: icon, age band, "From Rs startingPrice". Same icon style on all.
All extra detail lives on the detail page. Text wraps to 2 lines, never truncates with "…" mid-name.

## B. Critical fixes
1. **Developer text leak:** never display `tiles[].internalNote`, `homeSections[].internalNote` or any "Landing page: …" text.
2. **Discount claims:** compute every "up to X%" from `meta.promo.maxRealPackageDiscountPct` rounded down, never hard-coded. Remove "vs booking separately" and "Save up to 89.7%" text. Prefer "Save Rs X" on offer strips.
3. **Wallet:** one source of truth. It changes only when a real transaction happens. Count-up animation only on first launch.
4. **Home loading:** keep Home mounted and cached (show last data instantly, refresh quietly). Never show skeletons again on return and never render a partial page or a blank gap.
5. **Search:** one short rotating placeholder on every page (CBC, LFT, HbA1c, Thyroid, Vitamin D from `filterChips.searchPlaceholders`). Remove "Dr. Verma" and the long static line.

## C. Design fixes
6. **Photography:** use `imageSlot` files for every destination. If a file is missing show a clean brand gradient with its icon. Remove the dark rectangle strip behind icons everywhere (broken image slots in hero and promo slides).
7. **Hero:** full-bleed campaign image with headline and button; auto-play 4 s with dots. Text in the slide, not only an icon.
8. **Icons:** every concern, organ and lifestyle slug gets its own distinct icon. No two share one (Jaundice, Liver, Hepatitis and Immunity currently share a shield; Fever and STD share a thermometer; Kidney and Diabetes share a drop).
9. **Browse by Health Concern:** Home and Blood Tests show one horizontal scrolling row of the first 8 live concerns. "See all" opens a new page with the full searchable grid. No inline expansion.
10. **Popular Blood Tests:** only tests with `popular:true` (max 8) as compact rows with a small + button, then "See all tests" to a full list page.
11. **Full Body Checkup page:** one filtered row of package cards with chips (All, Basic, Essential, Vital, Advanced, Comprehensive, Premium, Life Maximiser, Senior Care, Corporate), then gender and age rows, then Care Plans. No one-block-per-tier layout.
12. **Destination page header:** fix "6 options" wrapping (single line, no overlap), show hero image or gradient without a box, keep chips (All, Packages, Tests, No fasting) and sort in one clean row.
13. **Care tab:** replace the old light header and Compare boxes with the new landing components (same header, cards and chips). Keep the Doctors tab.
14. **Truncation:** care-plan descriptions and test names wrap to 2 lines.
15. **Scans row on Home:** move it below the two action cards (Doctor Prescription and Home Collection) and make it a slim one-line row. Primary actions stay at the top.

## D. Consistency
16. Buttons: "Book Now" on packages and on concern, organ, lifestyle cards; "+" on test rows. No "Explore", "See all" or "Add to cart" as card buttons.
17. Use "hrs" everywhere; show "profiles" only on detail pages.
18. Add trust grid, Refer and Earn and Articles sections at the end of Blood Tests, Specialized Tests and Full Body pages, as on Home.
19. Hide the "Next step ORD-1001" card unless a real order exists (debug flag only).

## E. Later phases (do not build now)
Prescription flow (Phase 3), package and test detail pages, cart and checkout, Care/Journeys/Records/Profile redesign, search results.

## Output
Return the updated code, then list each numbered fix as done / partly done / not done, and any image slot still missing.
