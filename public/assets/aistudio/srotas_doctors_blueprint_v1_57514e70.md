# SROTAS DOCTORS: COMPLETE PLAN FOR GOOGLE AI STUDIO (v1)

Supersedes blueprint section 4.8 (CN1 to CN11) and the old Phase 6 prompt. Everything else in `srotas_blueprint_v1.md` and `srotas_design_system_v1.md` still applies (Aurora tokens, full pages not pop-ups, states on every page, language purity, price only where someone can buy, no competitor names or images, no fake numbers).

## 0. What changed and why (critical review)
1. **Old CN section was thin and self-contradicting.** It said "from the comfort of your home" and "certified experts" while decision D2 says in-clinic only. Both removed. Tele-consult stays built-in-code but hidden behind `teleConsult` (off).
2. **Lessons from Apollo 24|7 and Practo (public pages and app-store reviews).** Doctor cards show experience, qualifications, clinic, fee and a patient-recommendation percentage. Both offer in-person and online. Apollo gives text follow-up for 7 days. Practo lists only registered practitioners checked with medical councils and limits reviews to real bookings. The common complaints in reviews are long waits, platform-side cancellations without explanation, rushed doctors and weak follow-up. **Srotas answers each of these in the design** (sections 4 and 5).
3. **Our edge nobody else has: Care Flow.** Test, report, doctor, follow-up in one thread. A doctor visit can start from a report, carry the reports into the visit, and end with tests booked from the prescription in one tap.
4. **No fake faces.** Doctor photos must be real photos with the doctor's written consent. Until then show a tinted initials avatar. Never AI-generated "doctor" faces or invented registration numbers.
5. **No "Best", "Top", "No. 1" doctor labels, no paid ranking, no outcome claims.** Doctors' advertising is restricted in India; have the lawyer confirm wording before launch. Ranking is by fit (availability, distance, speciality match), never payment.

## 1. Name and positioning
- Section name: **Doctors** (Hindi: डॉक्टर). Booking flow name: **Clinic Visit** (क्लिनिक विज़िट). Headline: "A doctor, one visit away." (already approved).
- Branded features: **Doctor Match** (सही डॉक्टर चुनें), **Visit Brief** (विज़िट सारांश), **Care Flow** (existing).
- Where it lives (nav stays 5 tabs): Home tile "Doctors" and Home strip for the next appointment; search; Care Flow cards on Report Story; My Health > My Doctor; Profile > Appointments; Call tab "Help me choose".
- Reference: Apollo 24|7 and Practo for patterns (list density, filters, profile blocks). Copy patterns only, never text, images or colours.

## 2. Page map (IDs prefix DR; old CN IDs shown)
| ID | Page | Notes |
|---|---|---|
| DR1 | Doctors home (old CN1) | Hub, section 3 |
| DR2 | Doctor search | Recents, voice, typo-tolerant, Hindi words ("bukhar", "pet dard") map to symptoms |
| DR3 | All specialities (CN2) | Image tiles, only specialities that have doctors, no counts |
| DR4 | Symptoms A to Z (CN3) | Emergency banner at top; each symptom maps to specialities |
| DR5 | Doctor Match (new) | 3 steps: who, what, preference. Result = speciality + doctors |
| DR6 | Doctor list (CN4) | Cards, sticky Filter and Sort buttons |
| DR7 | Filters page | Full page, section 4.3 |
| DR8 | Sort page | Full page |
| DR9 | Doctor profile (CN5) | Section 3.2 |
| DR10 | Clinic page | Map, facilities, doctors there |
| DR11 | All reviews | Verified visits only |
| DR12 | Select patient | Member list, add member, "for a parent" mode |
| DR13 | Date and slot (CN6) | Same slot component as B6; waitlist when full |
| DR14 | Visit details and Visit Brief | Reason, questions, share reports (consent per item) |
| DR15 | Review and pay (CN7) | Choose **Pay online** (same as B7) or **Pay at clinic** (no payment now); one primary button whose label follows the choice |
| DR16 | Visit confirmed (CN8) | Details, directions, add to calendar, what to bring |
| DR17 | Appointment detail (CN10) | Status timeline, directions, check-in, reschedule, cancel |
| DR18 | Reschedule | Free until 2 hours before (D7) |
| DR19 | Cancel | One-line confirmation layer allowed |
| DR20 | Check-in and live status | Only real check-in data; no invented queue numbers |
| DR21 | Visit summary | Prescription, advice, next steps (book tests, follow-up, reminders) |
| DR22 | Rate your visit | Structured, 30 seconds |
| DR23 | Follow-up booking | Prefilled from the last visit |
| DR24 | My doctors (MH14) | Saved and visited doctors |
| DR25 | Appointments list (P10, CN11) | Tabs Upcoming, Past, Cancelled |
| DR26 | Dietitian (CN9) | Same flow, speciality "Dietitian" |
| DR27 | Notify me | Waitlist for a doctor or a date |
| DR28 | Share doctor | WhatsApp text with a link, no health data |

## 3. Layouts

### 3.1 DR1 Doctors home (top to bottom)
1. Landing header: back, title "Doctors", location chip (Delhi, pincode), cart icon.
2. Search bar: "Search doctor, speciality or symptom", mic. Rotating single hint.
3. Slim emergency strip: "Emergency? Call 112" (always visible, calm style, not red-alarm).
4. Next appointment strip (only when one exists): doctor, time, "Directions", "Details".
5. **Doctor Match card** (hero, teal gradient, one CTA "Find my doctor"): "Not sure whom to see? Tell us what you feel." Secondary link "I have a report" (opens DR5 with report path).
6. Specialities: 8 image tiles + "View all" (no counts).
7. Common symptoms: 8 icon chips + "View all".
8. "Available today": horizontal doctor cards. Hidden when none.
9. Care Flow card (only if the member has a report with items outside range): "Discuss your report with a doctor" with the report name. Opens DR5 pre-filled.
10. Dietitian banner (opens DR26).
11. Trust block "How we list doctors": registration checked with the medical council, reviews only from completed visits, no paid ranking. Tappable to a short explainer page.
12. Advisor banner "Need help choosing? Talk to us (7 AM to 10 PM)".
Floating Call to Book pill with 96 px bottom padding.

### 3.2 DR9 Doctor profile
- Header: photo or initials avatar, name, speciality, qualifications, experience, languages, gender.
- Badge **Registration checked** with date; tap opens the explainer (council name and number shown only when verified).
- Stat row: Experience, Rating (only from 5 real reviews, else "New on Srotas"), Visits on Srotas (only from 50 real completed visits).
- Fee card: consultation fee, follow-up policy ("Free follow-up within N days" only if the doctor sets it), payment options.
- Next available slots preview (Today, Tomorrow chips).
- About (short), "Sees patients for" chips (doctor-provided conditions, no cure or outcome claims).
- Clinic card: name, address, metro and walking time, map thumbnail, facilities icons (parking, wheelchair access, lab on site, pharmacy, women-friendly), Directions.
- Reviews carousel with Verified visit badge and "See all" (DR11). Under 5 reviews: cold-start text, never invented.
- Before you visit: what to bring, fasting or tests the doctor usually asks for (doctor-set only).
- Similar doctors, Share, Save.
- Sticky bar: fee on the left, **Book visit** on the right.
- Medical disclaimer at the bottom.

### 3.3 DR6 Doctor card (list), max height 150 px
Photo or avatar 64 px, name, speciality, qualifications and years, clinic and metro distance, languages (short), rating chip (only if 5+ reviews), fee, next-slot chip ("Today 5:30 PM"), button **Book visit**. Whole card opens DR9. Tags: "Free follow-up", "Female doctor", "Speaks Hindi" only when true.

### 3.4 DR13 Slot page
Header with doctor line and fee. Patient dropdown. Date strip (next 14 days, config; days with no slots greyed with the next free day hinted). Slots grouped Morning, Afternoon, Evening as chips. Slot lock 5 minutes (timer shown quietly). Full day: "Notify me" (DR27). Coupon row. Fee summary. Sticky "Continue".

## 4. Features that fix what other apps get wrong
1. **Doctor Match (rule-based, no AI, no diagnosis).** Step 1 who is it for (member). Step 2 what is happening: body area map or symptom search, duration chips, a short red-flag screen (chest pain, breathing trouble, sudden weakness, heavy bleeding, thoughts of self-harm) that stops and shows the emergency page with 112 and a crisis line before any booking. Step 3 preferences (female doctor, language, today, near a metro). Result: "A General Physician is a good first visit" with a plain reason, then doctors. Always shows "This suggests a type of doctor. It is not a diagnosis."
2. **Report to doctor.** From Report Story, items outside range offer "Discuss with a doctor". Maps the report group to a speciality through a controlled table (for example thyroid values to Endocrinology or General Physician). Reports auto-attach to the Visit Brief if the patient agrees.
3. **Visit Brief.** One page the patient builds in 60 seconds: reason, how long, current medicines, allergies, up to 3 questions, selected reports. Shared with the doctor only with per-item consent, viewable by the clinic before the visit, revocable. Patient keeps a copy. This also reduces rushed consults.
4. **Honest time.** Before visit: "Reach 10 minutes early." After the patient taps "I have arrived" and the clinic desk marks it, show real status (Waiting, With doctor) and, only from real data, a wait estimate. If the doctor runs late, the clinic marks a delay and the patient gets a notification. No invented queue numbers ever.
5. **If we or the clinic cancel.** Automatic full refund, an apology message with the reason, and top-priority rebooking with the same doctor or the next three best slots. Never a silent cancellation.
6. **Reminders:** 24 hours, 2 hours, and "Leave now" with travel time. Add to calendar. WhatsApp option. A caregiver (family member added) can receive the same reminders with permission.
7. **Discreet mode.** For sensitive specialities (psychiatry, sexology, HIV and similar) notifications and lock-screen text say only "Appointment reminder". Names of speciality never appear in push text.
8. **Book for a parent.** Member picker with "Parent mode": larger text, one-tap call to the clinic, language filter first, accessibility facilities shown first (wheelchair, lift, ground floor), and a share-to-WhatsApp summary for the child who is not present.
9. **Verified reviews.** One per completed visit. Structured ratings (listening, clarity, wait time, clinic) plus optional text. Doctors can reply but cannot delete. Report button. The average shows from 5 real reviews; "Recommended by X% of N patients" only from 10 real reviews.
10. **After the visit.** Visit summary page: doctor's advice and prescription (uploaded by clinic or by the patient), then three actions: Book recommended tests (matched only to catalogue items, partner-only items by callback), Set medicine reminders (opens tracker), Book follow-up. This closes the Care Flow loop.
11. **Fees without surprises.** Show consultation fee and "Booking fee Rs 0" (config). Receipt download for insurance claims.
12. **Search that understands Indians.** Hindi and Hinglish symptom words, doctor name, clinic, metro station, condition. Recent searches. Voice search.
13. **Waitlist.** "Notify me" when a doctor has no slots; push when one opens.
14. **Compare doctors** built, flag `compare` off.
15. **Accessibility.** Large-text safe, screen-reader labels, colour never the only signal.

## 5. Business rules and data
- **Slot:** length 15 to 30 minutes by doctor, booking window 14 days (config), slot lock 5 minutes.
- **Cancellation:** free reschedule or cancel until 2 hours before (D7). Refund to source in 5 to 7 working days (config text). Late cancel: policy text from config.
- **Payment (decided: online or offline).** Patient chooses on DR15. **Pay online** uses the same PaymentProvider as B7. **Pay at clinic** books without payment; the fee is paid at the desk by cash, UPI or card, and the clinic marks it paid (Paid at clinic) so the receipt appears in the app. Flag `payAtClinic` is **on for doctors only**; `payAtCollection` for lab tests stays off (D3).
- **No-show protection for pay at clinic:** a confirm tap is requested 2 hours before ("Still coming?"); no reply keeps the slot but flags it; the clinic can release it after 15 minutes late. After 2 no-shows the account must prepay online for the next booking (config), with a clear message. A doctor can choose to offer online only.
- **Pay-at-clinic fee display:** the same fee as online, no surcharge. Online may carry a visible small benefit only if it is real and from config (for example Srotas Cash); never a hidden fee.
- **Ranking default "Best match":** speciality match, earliest slot, distance. Never payment. Sort options: Earliest, Nearest, Fee low to high, Experience, Rating (only doctors with 5+ reviews).
- **Listing a doctor requires:** registration number checked with the medical council, identity check, clinic address, written consent for photo and profile text. Profile shows "Profile reviewed on [date]".
- **No app-wide counts** ("1000 doctors") anywhere. A doctor may show their own counts when real.
- **Data model (JSON now, backend later):** `doctors` (id, name, speciality ids, qualifications, experienceYears, languages, gender, clinicId, fee, followUpDays, registration {council, number, verified, verifiedOn}, photoConsent, bio, treats[], isDemo), `clinics` (id, name, address, pincode, lat, lng, metro, facilities[]), `slots` (doctorId, start, end, status), `appointments` (id, memberId, doctorId, slotId, status, fee, payment {mode online or clinic, status, receiptId}, confirmedStillComing, brief, createdAt, history[]), `reviews` (appointmentId, ratings, text, reply, status), `briefs` (appointmentId, items, consent[]), `visitSummaries` (appointmentId, notes, prescriptionFileId, nextSteps[]).
- **Appointment states:** Requested, Confirmed, Checked in, In consultation, Completed, Rescheduled, Cancelled by you, Cancelled by clinic, No show. **Payment states:** Paid online, To pay at clinic, Paid at clinic, Refunded.
- **Pilot operations:** concierge. Ops staff keep slots and statuses updated by phone or WhatsApp with the clinic desk; a small admin screen (hidden) lets the team mark check-in, delay and completion. Real clinic console comes after first revenue.
- **Prototype data:** seed about 24 clearly fictional doctors across 8 specialities in 6 South Delhi clinics, all `isDemo: true`. Names and registration numbers are fictional and shown only while `SHOW_DEMO_LABELS` is on; the flag hides every demo label and the registration row for demo doctors. Avatars are initials, not faces.

## 6. Compliance and trust (lawyer to confirm before launch)
- Doctors' advertising and solicitation rules: no "Best/Top", no guarantees, no before/after, no paid ranking.
- Registration verification against the medical council register; keep the check date.
- DPDP: explicit consent for Visit Brief and reports, per item, revocable, with delete.
- Doctor Match and symptom pages never diagnose or prescribe. Emergency page and 112 are always one tap away.
- Minors: guardian is the account holder. Mental-health bookings use discreet mode.
- Reviews and counts come only from real completed visits.

## 7. Decisions needed (defaults apply if you do not reply)
D15 Payment: **online or at clinic, patient's choice** (decided). Lab tests stay online only. D16 Booking fee: Rs 0. D17 Free follow-up window is set per doctor, default none. D18 Doctor Match is rule-based, no AI. D19 Photos: initials until real consented photos. D20 Dietitian uses the same flow with its own fee.

## 8. Build order and prompts
**Send after Phase 2 (booking)**, because Doctors reuse the slot page (B6), payment (B7) and confirmation (B10). Remix before each part; attach this file, the blueprint, the design system and the catalogue JSON in 6A only. Record the screen after each part.

### PART 6A: DISCOVER (DR1 to DR8, DR26 to DR28)
```
Doctors section, part 6A. Read srotas_doctors_blueprint_v1.md fully; it replaces blueprint 4.8. Keep everything already built; change only what is listed.
Build DR1 Doctors home (exact order in 3.1), DR2 search, DR3 specialities, DR4 symptoms with emergency banner, DR5 Doctor Match (3 steps, red-flag stop, rule-based result, "not a diagnosis" line), DR6 list with the doctor card in 3.3, DR7 filters page, DR8 sort page, DR26 dietitian, DR27 notify me, DR28 share. Seed about 24 fictional doctors in 6 South Delhi clinics as in section 5 (isDemo true). Home tile "Doctors" opens DR1.
Rules: full pages not pop-ups; no app-wide counts; no Best/Top labels; initials avatars; no emojis; no internal text or page IDs visible; English and Hindi files; states (skeleton, empty, error, offline) on every page.
Acceptance: Home > Doctors > speciality or Doctor Match > list > filter and sort works; red-flag answers show the emergency page.
Output: each page Done / Partly / Not done.
```

### PART 6B: PROFILE AND TRUST (DR9 to DR11, DR24)
```
Doctors, part 6B. Use srotas_doctors_blueprint_v1.md sections 3.2, 4.9, 5 and 6. Build DR9 doctor profile (blocks in order, sticky Book visit bar), DR10 clinic page, DR11 all reviews, DR24 My doctors (also reachable from My Health > My Doctor). Rating shows from 5 real reviews, cold-start text otherwise; Registration checked badge opens an explainer page. Save, Share and Similar doctors work.
Acceptance: DR6 card opens DR9; Book visit leads to the placeholder of DR12.
Output: Done / Partly / Not done.
```

### PART 6C: BOOK A VISIT (DR12 to DR16, DR25)
```
Doctors, part 6C. Use srotas_doctors_blueprint_v1.md sections 3.4, 4.3, 4.6, 4.8, 5. Build DR12 select patient (with parent mode), DR13 date and slot (reuse the B6 component, waitlist when full), DR14 visit details and Visit Brief (per-item consent), DR15 review and pay (online via B7, or Pay at clinic with receipt after the clinic marks it paid), DR16 confirmed (directions, add to calendar, what to bring), DR25 appointments list in Profile > Appointments, and the Home next-appointment strip. Add the "Still coming?" confirm at 2 hours for pay-at-clinic bookings and the 2-no-show prepay rule. Reminders 24h, 2h and Leave now as scheduled in-app notifications; discreet text for sensitive specialities.
Acceptance: book an in-clinic visit for one member and for a parent, once paying online and once paying at clinic; it appears in Appointments and on Home; refresh keeps the draft.
Output: Done / Partly / Not done and the appointment data model used.
```

### PART 6D: VISIT DAY AND AFTER (DR17 to DR23)
```
Doctors, part 6D. Use srotas_doctors_blueprint_v1.md sections 4.4, 4.5, 4.10 and 5. Build DR17 appointment detail with the state timeline, DR18 reschedule, DR19 cancel (one-line confirmation layer), DR20 check-in and status (real states only; hidden admin switch to mark arrived, delayed, completed, paid at clinic, cancelled by clinic), DR21 visit summary with three actions (Book recommended tests, Medicine reminders, Book follow-up), DR22 rate your visit, DR23 follow-up. Clinic cancellation triggers automatic refund, apology message and priority rebooking.
Acceptance: complete a visit from booking to review; recommended tests open the cart; the review appears on the doctor profile as a Verified visit.
Output: Done / Partly / Not done.
```
