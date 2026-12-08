# SROTAS — PHASE 2D: DESIGN PASS (replaces Phase 2C)

Attached: `srotas_catalogue.json` (v2.3, replaces the earlier file), `srotas_catalogue_guide.md`, `srotas_image_slots.csv`, and the Healthians video as visual reference. Apply every item below. Do not touch the bottom nav, Records, Journeys, Profile or the collection-fee rule.

## 1. Titles and internal text (data error, fixed in the JSON)
Use only `displayTitle`, `rowLabel` and `rowTitle` for headings. Never show `internalLabel`, `internalNote`, axis names, or the words rows, tiers, types. Gender and age: heading "Packages by Gender & Age" with small labels "For Men" and "For Women".

## 2. Price rule
Price appears only where the customer can buy: package cards, test rows and organ cards. Remove every price and "From Rs" from concern, lifestyle, care-plan, age, season, scan and tier cards. Age cards show no price and no counts.

## 3. Card designs (follow `cardSystem` in the JSON)
- **Test row:** left 56x56 rounded image box using the test's `imageSlot` (category image; tinted icon if missing, never blank or a dark rectangle), middle name (2 lines) + one-line `cardDescription`, right strike-through price over price and a round + button.
- **Package card (Healthians layout):** name (2 lines); left "N Tests" with a "Know more +" link; top-right 56px image box (`imageSlot`); bottom light-teal strip "EXCLUSIVE OFFER" with price and strike-through; full-width teal Book Now. Optional ribbon "UP TO X% OFF" from that package's own `discountPct`, only if 10 or more. Nothing else.
- **Organ card:** 4:3 image, organ name, featured package name as 2-line description, price with strike-through, Book Now.
- **Concern and lifestyle cards:** tall 3:4 image with bottom gradient, name, one-line description, outlined Book Now. No price.
- **Care-plan card:** portrait image, name, one-line description.
- **Age card:** tinted tile (blue men, pink women) with a small illustration, age text, chevron.
- **Scan card:** image or icon, name, description, "At partner centre" chip, "View" button.
Descriptions are short, shown in full (up to 2 lines); never cut text with "…".

## 4. Home (order in `homeLayout.order`)
Rebuild Home in exactly that order. Remove from Home: the Popular Blood Tests list, Full Body tier cards, Scans type cards and the feedback card (see `homeLayout.removeFromHome`). Those live on their own pages.
- **Popular Packages (most important row):** title with arrow, filter chips from `filterChips.popularPackages`, a green strip "Get up to X% off on bundled checkups" using `meta.promo.maxRealPackageDiscountPct` rounded down, then the horizontal package cards from section 3.
- **Seasonal:** show only the season whose `activeMonths` contains the current month (today = Winter). One row titled with `rowTitle` and the `accentWord` highlighted, containing that season's package cards. No season destination cards.

## 5. Fixes
- Floating Call to Book pill covers content: keep it bottom-right above the nav, add 96 px bottom padding on every scroll page, shrink to an icon while scrolling down.
- Care tab: the Blood Tests and Specialized Tests chips share one pink heart. Use distinct brand-colour icons.
- Hero: full-bleed image with headline and button, auto-play 4 s. No dark empty strips anywhere.

## 6. Images
Use the file named by each item's `imageSlot` (see `srotas_image_slots.csv` for ratio and size). If a file is missing, use a clean tinted box with the item's icon; never a dark or blank rectangle. List every missing slot in the output.

## Output
Return the updated code, then list each numbered section as done / partly / not done, and the missing image slots.
