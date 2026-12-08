=== DOCTORS DESIGN DOCUMENT v4 ===

1. PURPOSE AND THE NEW-USER RULE
Doctors = find a clinic doctor, book, and connect the visit to your reports. A first-time user must understand the tab in 5 seconds and take a first step in one tap. Three discovery paths sit near the top via Why are you visiting? (ReasonCards), Specialities (3x2 grid), and Popular concerns (ConcernCards), alongside Doctor Match in the hero. Visits (upcoming, past, summaries) live in My Health, not here.

2. RULES
a. No repetition: each fact once per screen; a doctor once per screen; "clinic visit" said once in the hero.
b. Never say what we do not do ("no video calls", "in-clinic only").
c. No invented data: no waiting averages; availability comes only from SlotEngine (never show exact clock times on cards, rows, or the Doctor Profile Overview); a rating shows only inside Doctor Profile & Reviews when 5 or more reviews exist, and NEVER on cards or rows; hide any row with missing data.
d. No "Best", "Top", "No. 1". Ranking is by fit ("Recommended").
e. "Registration verified" badge appears on Doctor Profile only (never a verified tick on doctor avatars on cards, rows, or profiles); never an empty "Reg. No." label; council wording "National Medical Commission or State Medical Council".
f. Text never breaks inside a word. Headings wrap balanced, 2 lines max. Subtitles are written short (28 characters or fewer) so nothing truncates. Card title 2 lines max, 1 supporting line per card.
g. Full pages, not pop-ups. Only a one-line confirmation layer is allowed.
h. Booking is its own flow (Booking steps 1-4). Exact slot times appear only inside the Booking slot picker.
i. No emojis. No page IDs or internal words on screen. English and Hindi (Hindi marked "needs translator review").
j. Skeleton, empty, error and offline states on every page.
k. Accessibility: tap targets 44 px or more, text scales, colour never only signal, reduced-motion respected, "Show as list" alternative on symptom body regions.
l. Floating CallToBookPill is hidden across the entire Doctors tab and all Doctors routes.
m. Calm one-line disclaimer appears once at the bottom of Doctors home and at the bottom of Doctor Profile only.
n. No scheduling information on the doctor profile: no availability, no "Available today", no next slots, no clinic timings, no opening hours, and no "Next available" anywhere on Doctor Profile or on the Similar doctors cards. Availability and clinic hours appear only inside the booking flow. The small day-level availability label stays only on list rows and home/listing carousel cards.
o. Doctors are described by expertise in their field, never by a list of symptoms: remove the word "Treats" and symptom chips from Doctor Profile and from doctor cards/rows.
p. Consultation fee appears once on the Doctor Profile, in the sticky bottom CTA bar (never duplicated in At a glance or a Fees and policy card).
q. All dates on screen use the form "1 Dec 2026", never 2026-12-01. All slot and clinic times use 12-hour format without a leading zero (e.g., "9:30 AM", never "09:30 AM").

3. UNIFORM FOUNDATION AND VISUAL SYSTEM
Match Home's uniform Srotas design system:
- Card backgrounds: white (#FFFFFF) and mint (#EAF7F4) only across Doctors. Page surface #F3F9F9.
- Maximum 7 distinct text colours across all Doctors modules:
  1. #0B2B33 (Ink-900 titles and primary text)
  2. #5B7480 (Ink-600 supporting copy)
  3. #788F99 (Ink-400 tertiary lines such as clinic · locality)
  4. #0F5C6B (Teal links, availability status, verified profile link, mint box icon)
  5. #FFFFFF (Hero and primary button text)
  6. #A86A0A (Calm amber warnings, offline indicator)
  7. #D64545 (Validation errors and urgent emergency action)
- Zero decorative SVG or CSS shapes: no blobs, orbs, curved dividers, dot grids, cropped duotones, SVG road maps, or body silhouettes. Only Lucide icons (16 to 20 px controls, 24 px inside missing ImageSlot mint boxes) and QRCodeSVG inside VisitPass.
- Typography: Plus Jakarta Sans / Noto Sans Devanagari; Fraunces italic optional on hero only; Hindi never uses italic or Fraunces. Tabular numerals on fees, distances, counts, and dates.

4. SEARCH PLACEMENT RULES (STRICTLY 7 ALLOWED)
Search inputs exist ONLY in:
1. Doctors Home header (tap-to-search 52 px pill with mic icon)
2. Doctors Search page (live grouped search: Doctors, Specialities, Concerns)
3. Concern Picker page ("Search a symptom")
4. All Specialities page (single search field above Specialities | Concerns)
5. Doctors List page (header search icon toggling inline search for doctor/clinic name)
6. Filters page -> Area or Metro (shown ONLY if > 10 areas exist)
7. Doctor Match -> Step 2 Symptoms (shown ONLY if the selected symptom list has > 8 items)
Nowhere else in Doctors.

5. AVAILABILITY LABEL RULES
Derived strictly from SlotEngine future available slots (never exact HH:MM AM/PM times):
- Open slot today: "Available today" (paired with a small #16A34A green dot + text label)
- Next open slot tomorrow: "Next available: Tomorrow"
- Next open slot within 7 days: "Next available: Mon, 7 Dec"
- No open slot in the next 7 days: "Fully booked this week" (CTA switches from "Book" to "Notify me", opening Waitlist)

6. UNIQUE COMPONENT SET (src/components/doctors/)
- HeroBanner: Teal gradient banner ("Find the right doctor" / "Clinic visits across South Delhi. Book in a minute."), white CTA button ("Find my doctor"), 3-item benefit strip below button ("Verified doctors", "Free reschedule", "Pay online or at the clinic") with 16 px icons, optional config-driven seasonal line (off by default), and right-side framed 4:3 ImageSlot (hero_match).
- ReasonCard: White card (~160 x 132), radius 20, top ImageSlot (~72 px tall, radius 16), 1-line bold title, 1 short supporting line (<= 28 chars).
- ConcernCard: Horizontal carousel card (w-[128px]) or 2-col grid card, square speciality ImageSlot (radius 16), concern title, doctor type only (max 2 lines).
- SpecialityTile: 3-column grid item, rounded-square (~96 px, radius 20) ImageSlot + speciality name below (2 lines max).
- ForYouCard: White card radius 20, 40 px mint icon box, title, short line, action CTA.
- FamilyRow: Horizontal row of member initial discs (#EAF7F4) + first name + "Add" disc; tapping a member opens Doctor Match pre-selected for that member.
- DoctorCard: Horizontal carousel card (160 px), top ImageSlot or mint monogram (NO verified tick), name, speciality, first 2 expertise items separated by " · ", availability label (on home/list carousels ONLY; hidden on Similar doctors variant, which shows years of experience instead), tabular fee (NO rating star).
- DoctorRow v2: List card (~150 px), zero nested boxes, 64 px avatar/monogram (NO verified tick, NO rating star):
  - Line 1: Doctor name
  - Line 2: Short degrees (<= 2) · N yrs
  - Line 3: First 2 expertise items separated by " · " (no "Treats:" prefix)
  - Line 4: Clinic · Locality · X.X km (if location known) or Metro
  - Footer left: Availability label ("Available today" with small green dot / "Next available: Tomorrow" / "Next available: Day, D Mon" / "Fully booked this week")
  - Footer right: Tabular fee + "Book" (or "Notify me" when fully booked this week)
- ImageSlot: 1:1 or 4:3 container, radius 16; displays loaded asset or falls back to #EAF7F4 box (plain mint for reason_report / reason_notsure; 24 px teal Lucide icon for others).

7. DOCTORS HOME ORDER (10 SECTIONS)
1. Sticky header: "Doctors" + location chip. 52 px search pill ("Search doctor, speciality or symptom") + mic.
2. HeroBanner ("Find the right doctor").
3. "For you" when active member has an unreviewed report ("Your [report] is ready" / "[n] values to discuss with a doctor" / "Find a doctor") placed directly under hero.
4. "Why are you visiting?" ("Pick what fits best"): 2-col grid of 8 ReasonCards.
5. "Specialities" + "View all": 3x2 SpecialityTiles (HOME_SPECIALITY_ORDER).
   ("For you" when user has no reports sits here: "Test first, doctor next" / "Book a test".)
6. "Popular concerns" + "View all": 1 horizontal carousel of 8 ConcernCards.
7. "Available today": 1 horizontal carousel of DoctorCards (max 8; hidden when none).
8. "Book for family": FamilyRow (tap member -> Doctor Match for that member).
9. "Need help choosing?" advisor card ("Call" + "Request a call").
10. One calm grey disclaimer line.
Removed vs v3: Quick finds section, Areas tab on All Specialities, Common concerns chip row, "Why see a doctor after a test?", CallToBookPill on Doctors, repeated disclaimers.

8. CONCERNS, CHECK-UPS, SPECIALITIES, LIST, FILTERS & SORT
- Concern Picker Page (DR_CONCERNS): Opens from ReasonCard or Popular concerns "View all". Has "Search a symptom", 2-col ConcernCards, "Who first" member picker step if "Child's health" is opened for an adult/unknown member, and quiet bottom "Not sure? Try Doctor Match".
- Check-up Page (DR_CHECKUPS): Opens from "Routine check-up" ReasonCard. Member-filtered check-up cards (General Physician, BP & sugar, Heart, Women's wellness for women only, Child growth check for children only) + "Add a full body checkup at home".
- All Specialities Page (DR3): Segmented "Specialities | Concerns" (2 segments, no Areas tab) with 1 search bar above both. Specialities = rounded-square photo tiles; Concerns = A-Z list with sticky letter headers + "Usually seen by [Speciality]".
- Doctors List (DR6): Header back, context title, search icon for inline doctor/clinic filter, Filters (count only when active), Sort. Quick toggles: Today, Female doctor, Nearby (<= 5 km, only if location known), Reset (only when active), plus removable concern chip when applicable. Empty state: "No doctors match these filters." + "Widen filters" + "Notify me".
- Filters (DR7): Availability (Today, Tomorrow, Next 7 days), Gender (Any, Female, Male), Experience (Any, 5+, 10+, 15+ years), Fee range (from seed bounds), Location (nearby distance if known + Area or Metro), Clinic features (Parking, Wheelchair access, Lab on site, Pharmacy), Other languages (regional only spoken by >= 2 doctors; NEVER Hindi or English). Removed: Free follow-up, Hindi, rating filters. CTA: "Show N doctors".
- Sort (DR8): Recommended, Earliest available, Nearest, Fee low to high, Fee high to low, Experience (NO Rating sort).
