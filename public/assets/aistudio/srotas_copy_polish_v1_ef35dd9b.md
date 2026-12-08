# SROTAS BENEFIT-FIRST COPY RULES, COPY DECK AND PHASE 1D PROMPT

Attach this file with the prompt. It becomes a standing project rule: Studio saves it as `docs/copy_rules.md` and reads it before every later phase.

---

## 1. BENEFIT-FIRST RULES (apply to every screen, every phase)

1. **Lead with what the customer gets.** If a promise has a condition, it is one short phrase on the same line, never a sentence: "Free home collection on Rs 999+".
2. **Full terms live on policy pages** (Terms, Collection Policy, Help). Promotional surfaces carry a small asterisk. At most one small footer line per page: "*Free collection on orders Rs 999 and above. Terms apply."
3. **Do not repeat the same promise twice on one screen.**
4. **Decision screens (cart, pay) frame money positively but show it plainly:** progress bar ("Add Rs 360 more for free home collection"), "Free home collection unlocked", fee shown struck through once unlocked.
5. **Three things are never softened or hidden:** the price at checkout, medical limits and safety notes (one calm line, never a red warning box), and anything that changes what the customer receives (partner centre, report time range).
6. **No claims we cannot prove:** best, No. 1, accredited, certified, guaranteed, 100%.
7. **Voice:** warm, short, plain. Sentence case. Headline up to 8 words, subtitle up to 14. No exclamation marks, no jargon, no internal words (demo, TODO, page IDs).
8. **Hindi** follows the same rules; mark every Hindi string "needs translator review".

## 2. WHERE THE FREE-COLLECTION LINE MAY APPEAR (replaces the 16 places Studio used)
| Surface | What it shows |
|---|---|
| Home hero (slide 1 only) | Chip: "Free home collection on Rs 999+*" |
| Home footer area | One small line: "*Free collection on orders Rs 999 and above. Terms apply." |
| Home Collection landing | Hero chip (same text) + footer line |
| Landing pages (Blood, Specialized, Full Body, Allergy) | One item in the trust strip: "Free home collection on Rs 999+*" |
| Location sheet and pincode result | One positive line: "Home collection available in 110016" then "Free on Rs 999+" |
| Cart | Progress bar with "Add Rs X more for free home collection"; when unlocked "Free home collection unlocked" |
| Review and Pay | Bill line only: Home collection Rs 149 (or FREE with Rs 149 struck through). No policy sentence |
| Explore More, About, Help, Collection Policy sheet | Full policy wording (informational pages) |
| Language page (first launch) | Short line only, no Terms dialog (Terms are accepted at login) |
Remove the line from: Home promo carousel slide, Home "Why trust" card, Book Lab Tests card, prescription Review and Pay note, cart bill policy note, support helpline sheet and prescription upload dialog.

## 3. COPY DECK (English; use exactly unless the data supplies the value)
**Home hero slides**
1. "Doorstep blood tests" / "Sample collected at home. Reports in your app." / Button "Book a test" / chip as in section 2.
2. "Full body checkups" / "Understand your health in one visit." / Button "View checkups" / badge "Up to X% off" (X from data).
3. "Reports you can understand" / "Report Story explains every result in plain language." / Button "See how it works".
4. "Have a prescription?" / "Upload a photo or PDF. We find the tests." / Button "Upload prescription".
5. "Care for the whole family" / "Checkups for parents, partners and children." / Button "Explore plans".

**Section titles (title + one-line subtitle)**
- "Popular checkups" / "Packages people book most" only if the data supports it; otherwise no subtitle.
- "Shop by health concern" / "Start with what you are feeling."
- "Care plans for you" / "Checkups by life stage."
- "Scans and imaging" / "Booked for you at partner centres."

**Buttons:** packages "Book"; tests "Add"; detail sticky bar "Book now" or "Add to cart"; cart "Continue"; advisor card "Call now" and "Request a call".

**Advisor card (replaces "Talk to our health advisors for attractive discounts"):** "Not sure what to book?" / "Talk to a health advisor. 7 AM to 10 PM."

**Partner-centre scans (replaces the amber warning card):** "Scan at a partner centre near you." / "Our team books your slot and confirms the price." Button "Request a callback".

**Trust strip (replaces the 2x2 "Why trust Srotas" grid; one row of three, data-true items only):** "Partner laboratories", "Reports in your app", "Report Story in plain language".

**Reviews cold start:** "New on Srotas" badge, and "Be the first to share your experience."

**Empty cart:** "Nothing here yet." / "Browse checkups to get started." Button "Browse checkups".

**Medical note (one calm line, small grey, once per page):** "Results are for information and do not replace a doctor's advice."

---

## 4. PHASE 1D PROMPT (send after 1C is Done)
```
Phase 1D: benefit-first copy and polish. Attached is srotas_copy_polish_v1.md. Save it in the project as docs/copy_rules.md and read it before every later phase. Change only what is listed. Do not change page structure, routes, data or logic.

1. COPY. Apply section 1 rules and the section 3 copy deck exactly. Strings come from the i18n files (English and Hindi); add Hindi marked "needs translator review". Do not invent claims or numbers; where the deck says X, read it from data.
2. FREE COLLECTION LINE. Place it only where section 2 says. Remove it everywhere else, including the Terms dialog on the language page. Cart and bill follow section 1 rule 4.
3. TRUST STRIP. Replace the 2x2 "Why trust Srotas" grid on Home and the four landing pages with the single-row strip (3 items, section 3). Keep Refer and Earn as is.
4. POLISH, selectively:
a. One discount pill style everywhere (mint background, green text, small) and one "Free" pill style.
b. Section header pattern everywhere: title, one-line grey subtitle, "See all" on the right. Consistent sizes: section title 20 semibold, subtitle 13, price 20 bold.
c. Add to cart feedback: the button changes to "Added" with a check, the cart badge bumps once. Cards scale to 0.98 on press. Skeletons shimmer softly. Respect reduced-motion.
d. Partner-centre scan card and partner-only banners use the deck wording in a calm neutral style (no amber warning look).
e. Medical note: one calm line per page, not boxes.
5. SEARCH ORDER (All tab). If the typed query matches an individual test by name or alias (exact or starts-with, ignoring case and small typos, e.g. "cbc", "LFT", "thyroid", "HbA1c"), the All tab shows: (1) "Matching tests": up to 3 best-matching test rows first; (2) "Packages that include CBC": the top 3 package cards, then "See all N" that opens the Packages tab (use the test's short name from data, not the user's casing); (3) "More tests": the rest. If the query matches package names better (e.g. "full body", "fever"), packages stay first. Hide any tab with 0 results (e.g. "Allergens (0)"). Tests and Packages tabs keep their own lists.
6. MEASURED / CALCULATED. Remove every visible "Measured" and "Calculated" label, the "Calculated" legend and the green line "61 tests . 6 profiles (45 measured + 16 calculated)" (the pill "61 tests . 6 profiles" stays). On "Tests included" put a small round "i" button next to the heading; tapping it opens one grey line inline under the heading (no pop-up): "Some results are worked out from other tests in the panel, such as ratios and averages." Inside an expanded profile, parameters are a clean two-column list of names, 13 px, with a small dot bullet, no tags. Apply the same on the test detail page. Counts stay as they are.
7. SMALL FIXES. a. Package concern tag uses primaryConcern; packages in the Full Body tile or general checkups show "Full body" (not Heart, Anaemia or another first-alphabetical concern). b. Packages whose description says adults, healthy adults or seniors get eligibility minAge (18, or the senior age from config) so a child cannot be booked on them; same member rules as Phase 1B. c. On package cards, centre the title vertically with the icon tile when the title is one line.
Nothing else. If you think any item makes a page worse, skip it and say so.

REPORT (plain text)
A. Items 1 to 7: Done / Not done.
B. BEFORE and AFTER table of every user-visible string you changed (maximum 60 rows, grouped by screen).
C. List of screens where the free-collection line now appears (must match section 2).
D. Anything skipped and why. E. For the searches CBC, LFT, Thyroid, HbA1c, Vitamin D, Dengue: the order of sections and the first 3 items of each. F. List of packages that received minAge in 7b. G. Anything you could not verify visually.
```
