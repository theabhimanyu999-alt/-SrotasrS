# SROTAS — PHASE 1: HOME SCREEN (Healthians-pattern rebuild)

Rebuild ONLY the Home tab. Do not touch other tabs, routes, data or logic. Keep bottom nav exactly: Home, Care, Journeys, Records, Profile (existing pill style). Copy the Healthians Home pattern (layout, order, card anatomy, spacing, motion) as closely as possible. Change ONLY brand identity: Srotas name, logo, Srotas teal palette (dark teal gradient where Healthians uses navy), Srotas copy, our own generated images in the same crops.

## Hard rules
1. Never show app-wide totals ("X tests available on our app"). A package may show its OWN test count (e.g. "4 tests").
2. Catalogue is small and self-created: use only existing Srotas packages/tests/doctors/labs. A section renders only if it has 3+ real items; otherwise hide it (never an empty or half-filled row).
3. Keep the existing Rs 999 / Rs 149 collection-fee rule exactly as is.
4. Language purity: the whole screen follows the chosen language (English or Hindi). No mixed-language labels.
5. Remove every "DEMO", "(demo no. MC-0000)" and placeholder text from view.
6. No blank image boxes anywhere. If an image is missing, show a brand-tinted gradient with the section icon, never an empty circle.
7. Claims must be true for Srotas (accreditation only for what our partner lab really holds).

## Section order (top to bottom)
1. **Sticky dark-teal gradient header:** "Hi, {first name}" + location chip (single chip; remove the duplicate "South Delhi • 110016" line) + wallet chip (Rs balance) + bell (unread dot) + cart (count badge). Search bar sits inside the header. On scroll the header compresses to the search bar only.
2. **Search:** rotating placeholder every 2.5s with a vertical slide: CBC, LFT, HbA1c, Thyroid, Vitamin D (only terms that exist in our catalogue). Mic icon at right. Tap opens search with recent and popular chips.
3. **Hero banner carousel (full-bleed image, auto-play 4s, dots):** campaign images with CTA. The 3 intent tiles overlap the banner bottom: Blood Tests, Specialized Tests, Full Body Checkup. Each tile has a small diagonal offer ribbon (e.g. "UP TO 30% OFF", only if a real discount exists) and an illustration.
4. **Two action cards side by side:** "Book via Doctor Prescription" (blue-teal, "New" tag, prescription image, opens upload flow) and "Book Lab Tests @ Home" (photo, "Doorstep sample service" strip).
5. **Next step tracker + Fasting Guide** (keep existing, move here, only when an active order exists).
6. **Popular Packages:** title + arrow, filter chips (Popular, Vitamins, Thyroid, Diabetes, Heart...; only chips that have 2+ items), green "Get up to X% off on all bookings" strip, then horizontal package cards. Card anatomy: name, "N tests" pill, "Know more+", report time, EXCLUSIVE OFFER strip with strike-through MRP and price, full-width teal "Book Now". Tap chip switches the row with a fade.
7. **Advisor banner:** "Talk to our health advisors for attractive discounts" with Call Now and Chat With Us buttons (WhatsApp).
8. **Promo carousel:** 3 to 5 campaign banners (auto-play, dots).
9. **Shop by Health Concern:** tall photo cards (9:16-ish, bottom teal fade, concern name, outlined Book Now). "See all" button top right.
10. **Care Plans That Match You:** Women, Men, Elderly, Kids cards (portrait + subtitle).
11. **Book Tests by Organ:** photo cards with price, strike-through and Book Now.
12. **Lifestyle Concerns** (Alcohol, Smoking, Stress, Junk food...): same tall photo cards. **Allergy Tests** and **Food Intolerance** as separate rows only if 3+ items.
13. **Seasonal alert row** (e.g. "Winter Health Alert"): 3 package cards, outlined Book Now. Title has one accent-coloured word.
14. **Health Score / Report Story card:** keep Report Story, add image. Add "Behind your report" with real photos (no flat gradients).
15. **Why trust Srotas:** 2x2 grid of true claims with icons. Then "How collection works" 4-step vertical journey with dotted connector and real icons (no blank squares).
16. **Make Your Own Package card:** "Choose only the tests you need" with "Start Now". Opens custom package builder (route to existing Tests list with multi-select if no builder exists).
17. **Refer & Earn card** (reward image), then **Your opinion matters** feedback card.
18. **Consult specialists in clinic:** keep doctor cards (fee, metro, experience, View profile).
19. **Partner labs:** keep, with real names only.
20. **Articles for you:** horizontal article cards (image, title, read time) + Read More. Also a "Health videos" row if videos exist. This replaces a Community tab.
21. **Last viewed tests** row (hidden until the user has viewed something).
22. **Footer:** Srotas logo, "Clear from the source.", lab-range disclaimer, Made in Delhi.

## Global elements
- **Floating "Call to Book" pill** (orange-red phone icon, white pill, bottom-right above nav) on Home, Care and package pages. It pulses softly every 6s. Tap opens Call Now / Chat sheet.
- **First-launch order:** language sheet, then splash, then Home. After the first "Book Now" tap, show a small bottom sheet "Help us know you better" (name, age 5-99, gender chips, optional referral code, Save Member button that enables when valid). Skip if the member already exists.
- **Offer ribbons and strike-through prices** only where a real discount exists.

## Motion and feel
- Skeleton shimmer for every section while loading (never a spinner-only screen). Sections fade-up 12px as they enter the viewport.
- Cards: press scale to 0.97, 120ms. Book Now buttons: ripple. Carousel snap scrolling.
- Cart icon bumps when an item is added. Wallet chip counts up on first load.
- Bottom nav and header never jump during load; reserve image heights to avoid layout shift.

## Marketing psychology to preserve
Intent first (search, then 3 tiles), reward before purchase (wallet chip, referral), fallback for hesitant users (Call pill, advisors), price anchoring (strike-through plus offer strip), emotion-based browsing (concerns, lifestyle, organ), proof after products (trust grid, partner labs), content last.

## Output
Return the full updated Home screen code. List any section hidden because it had fewer than 3 items, and any image slot that is still missing.
