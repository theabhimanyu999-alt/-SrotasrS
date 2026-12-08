# SROTAS DESIGN SYSTEM v1 (for Google AI Studio)

One source of truth for look, feel, motion and writing. Every screen in `srotas_blueprint_v1.md` must use only what is defined here. Where Healthians is the reference, copy the PATTERN (layout, order, density, behaviour). Never copy their images, illustrations, logo, wording or colours.

## 1. Brand idea
Srotas means a stream or channel. The brand idea is "Clear from the source": clean, flowing, trustworthy. Visual language: deep teal water, mint light, soft curves, calm motion. Premium and clinical, never cold.

## 2. Colour tokens
| Token | Hex | Use |
|---|---|---|
| teal-950 | #072F3A | header gradient start, dark surfaces |
| teal-900 | #0B3C49 | headers, primary text on mint |
| teal-700 | #0F5C6B | primary buttons, key icons |
| teal-500 | #138A94 | links, active states, chips |
| mint-300 | #7EE0C3 | highlights, progress, success glow |
| mint-100 | #D6F3EA | selected chip fill |
| mint-50 | #EAF7F4 | card tint, offer strips |
| surface | #F3F9F9 | page background |
| white | #FFFFFF | cards |
| ink | #0B2B33 | body text |
| slate | #5B7480 | secondary text |
| line | #DCE8EA | borders, dividers |
| coral | #E8503A | Call to Book, urgent actions only |
| amber | #F4A62A | offer ribbons, stars, accent word |
| success | #1E9E6A | confirmed, ready |
| danger | #D64545 | errors, remove |
| lilac-100 | #ECE8FA | male / female age tints may use sky-100 #E3F1FB and rose-100 #FBE7EE |
Header gradient: linear 160deg teal-950 to teal-700. Offer strip: mint-50 with teal-900 text. Never put white text on mint or amber.

## 3. Typography
- Family: Plus Jakarta Sans (UI and headings). Hindi: Noto Sans Devanagari. Numbers use tabular figures.
- Scale (px / weight / line): Display 28/800/34, H1 22/700/28, H2 18/700/24, H3 16/600/22, Body 14/500/21, Caption 12/500/16, Micro 11/600/14 (UPPERCASE labels with 0.04em tracking).
- Accent word: in section titles one word may be amber or coral (for example "Winter Health Alert").
- Price: 20/800 teal-900; strike-through MRP 12/500 slate. Currency symbol always Rs sign "₹".

## 4. Layout and shape
- 4 pt grid. Page padding 16. Card gap 12. Section gap 28.
- Radius: chip 999, button 14, card 18, hero and sheet 28, image box 16.
- Elevation: e1 0 1 2 rgba(7,47,58,.06); e2 0 6 18 rgba(7,47,58,.10); e3 0 14 36 rgba(7,47,58,.16).
- Tap targets 44 px minimum. Safe-area aware. Max content width 480; centre on larger screens.
- Bottom nav: floating pill, 5 tabs, active tab shows a filled teal capsule with label; inactive icon + label. 72 px high, 12 px from the bottom.

## 5. Components (build once, reuse everywhere)
Header (4 variants: Home gradient with search, Landing with back + title + cart, Plain back + title, Large title), SearchBar, Chip (filter / choice / status), Button (primary, secondary outline, ghost, danger, icon-round), PackageCard, TestRow, DestinationCard (tall photo), OrganCard, AllergyCard, AgeTile, CarePlanCard, SeasonRow, SectionHeader (title, optional accent word, subtitle, "See all"), OfferStrip, AdvisorBanner, StepList, Accordion, FormField (label, helper, error), Stepper (for flows), MemberChip, PriceBlock, EmptyState, ErrorState, Skeleton, Toast, Banner (info / success / warning), BottomActionBar (sticky price + CTA), ListRow (title, subtitle, chevron, badge), Tabs (segmented), Timeline, Rating, Avatar, Badge.
Rules: one primary button per screen; icon + label for every nav item; loading uses Skeleton, never a spinner-only page; every list has an EmptyState and an ErrorState.

## 6. Textures and patterns (brand signature)
1. **Stream lines:** 6 to 10 flowing parallel contour lines, 1.5 px, mint at 8 percent opacity, over teal gradients (Home hero, My Health header, Score result, Profile header, success pages).
2. **Dot grid:** 16 px dot grid at 5 percent on page headers of lab-related pages (lab, reports, tests).
3. **Paper grain:** 3 percent noise on document-like screens (prescription, reports, invoices) to feel like paper.
4. **Soft mesh glow:** two blurred mint and teal blobs behind hero illustrations, never behind text.
5. **Capsule cut:** the active tab capsule and chips share the same rounded geometry.
Use each pattern sparingly: one per screen, never behind body text.

## 7. Iconography
Outline icons, 1.75 px stroke, rounded caps, 24 px grid, teal-700 default. One icon per concept, never reused across different concepts (for example every health concern has its own icon). Filled icons only for the active tab and selected states.

## 8. Imagery (see `srotas_image_brief_v1.md`)
Photography: warm, natural, Indian people and settings, shallow depth of field, teal shadows and warm highlights, no text, no logos. Illustration: flat-with-depth, mint, teal, amber and coral accents, soft shadows, friendly faces. Every image slot has a fallback (tinted box with its icon). No blank or dark rectangles.

## 9. Motion
- Durations: 120 (press), 200 (small), 320 (page and sheet), 480 (hero, success). Easing cubic-bezier(.2,.8,.2,1). Respect "reduce motion".
- Page transitions: push from the right (320); modal-like pages rise from the bottom (320). Shared-element move for card image to detail hero.
- Lists: items fade-up 12 px with 40 ms stagger (max 8 items). Skeleton shimmer 1.2 s.
- Press: scale .97 plus haptic light. Add-to-cart: item flies to the cart icon and the badge bumps. Prices count up 600 ms on first appear only.
- Success: check draws in 480 ms with mint ring pulse; confetti only on first booking and big savings.
- Scan line (prescription reading) sweeps top to bottom, 1.4 s loop.
- Number tickers, gauges and charts animate once, never on every re-render.

## 10. Writing
Voice: clear, warm, short. Active verbs. No medical jargon without a plain explanation. Never promise results or cures. Examples: "Hold steady", "We found 6 tests", "Your report is ready", "Fast 10 to 12 hours: dinner by 8 PM".
- Buttons: "Book Now" (packages, cards), "+" (tests), "Add to cart" (detail), "Continue" (flows), "Pay Rs X".
- Errors say what happened and what to do. Empty states invite the next action.
- Claims must be true and computed from data (discount, report time, counts). No fake ratings, booking counts, reviews or accreditation claims.
- Languages: English and Hindi. UI follows the chosen language; proper test and package names stay English medical terms. Never mix two languages inside one label.

## 11. Accessibility
WCAG AA contrast, large-text safe to 130 percent, screen-reader labels on every icon button, focus order follows visual order, error text not colour-only, minimum 44 px targets.
