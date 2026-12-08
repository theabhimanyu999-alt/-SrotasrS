# SROTAS — PHASE 2E: FIX THE "EMPTY LONG BLOCK" LAYOUT BUG

Attached: 3 screenshots of the bug. Fix the shared components only. Do NOT redesign the Care tab (that comes later), and do not touch the bottom nav, Records, Journeys, Profile or the collection-fee rule.

## What the screenshots show
1. **Scans & Imaging page, X-Ray row:** each test card is about 1000 px tall and almost empty; the real content (icon box, name, description, price, call button) floats in the middle of a huge white block.
2. **Care tab, All Tests list:** the 4th row (TSH) is a huge empty card, and its name is squeezed into a one-letter-wide column, so it reads "T S H ( T h y r o i d …" vertically.
The same test-row component is used in many places, so the same bug will appear on Specialized Tests rows, destination pages, search results, Last viewed and the Care tab.

## Required behaviour
- **Test row (list):** grid with 3 columns `56px | 1fr | auto`. The middle column has `min-width: 0`; names wrap by whole words, never per letter. The image box is fixed 56 x 56 and does not shrink or grow. The price and button column does not shrink and is at most 96 px wide. Row height equals its content (about 84 to 110 px).
- **Test card inside a horizontal scroller (Scans, Specialized rows):** fixed width (about 82 percent of the screen, 300 px max), `align-self: flex-start`, height `auto`. The scroller uses `align-items: flex-start`, so one tall card can never stretch its neighbours.
- Remove anything that can create the big block: `height: 100%`, `min-height` or viewport heights on cards, `aspect-ratio` on the row or its image slot, placeholder or skeleton heights that stay after content loads, `content-visibility` or `contain-intrinsic-size` values that are too large, and virtualization that does not measure real heights.
- If the image file is missing, show the tinted 56 px box with the category icon. Never a block that fills the card.

## Wording fix
On a single package, the corner ribbon must say "81% OFF" (its own discount), not "UP TO 81% OFF". Keep "UP TO" only for section-level claims that use `meta.promo.maxRealPackageDiscountPct`.

## Test before you finish
Render the longest names (for example "HbA Variant Analysis / HPLC (Thalassemia Screen)", "Estimated … Food Allergy Panel - Non-Vegetarian") on: Scans page (every row), Specialized Tests landing rows, a destination page, search results, Last viewed, and the Care tab tests list. Check at 320 px and 412 px widths. No test row may be taller than 120 px and no name may wrap per letter.

## Output
List each screen you checked with the tallest test row you measured, and name the exact cause you found and fixed.
