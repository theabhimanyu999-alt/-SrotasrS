=== DOCTORS COPY DECK v4b ===
Last updated: DOCTORS v4b
Rules: Sentence case. Short lines. No exclamation marks. No invented data. No "Best / Top / No. 1". Zero ellipsis across Doctors. Hindi strings carry "// needs translator review" and NEVER use Fraunces italic.

1. HERO (Doctors Home)
- Eyebrow (Micro, small caps):
  - EN: SOUTH DELHI CLINICS
  - HI: साउथ दिल्ली क्लिनिक्स // needs translator review
- Headline:
  - EN: Not sure *whom* to see? ("whom" ONLY in Fraunces italic 600 `.doc-hero-accent`; fallback Georgia serif italic)
  - HI: समझ नहीं आ रहा किस डॉक्टर से मिलें? // needs translator review (no italic accent)
- Subline:
  - EN: Tell us your concern. We match you with the right specialist.
  - HI: अपनी समस्या बताएं। हम आपको सही विशेषज्ञ से जोड़ते हैं। // needs translator review
- Primary CTA:
  - EN: Find my doctor
  - HI: सही डॉक्टर चुनें // needs translator review
- Benefit strip (3 items with 16 px icons):
  - EN: Verified doctors · Free rescheduling · Pay online or at clinic
  - HI: सत्यापित डॉक्टर · मुफ़्त समय बदलाव · ऑनलाइन या क्लिनिक में भुगतान // needs translator review

2. DOCTORS HOME (Final 13-Block Order)
Block 1 — Header & Search
- Page title:
  - EN: Doctors
  - HI: डॉक्टर // needs translator review
- Search placeholder (Home & Search):
  - EN: Search doctors, symptoms
  - HI: डॉक्टर, लक्षण खोजें // needs translator review

Block 2 — HeroBanner (Section 1 above)

Block 3 — Resume Booking Card (ONLY with saved `doctorBookingDraft` < 24h; removed on confirm)
- Title:
  - EN: Continue your booking
  - HI: अपनी बुकिंग जारी रखें // needs translator review
- Meta line:
  - EN: {doctorName}, {speciality}
  - HI: {doctorName}, {speciality} // needs translator review
- CTA:
  - EN: Resume
  - HI: जारी रखें // needs translator review

Block 4 — For you
- Section title:
  - EN: For you
  - HI: आपके लिए // needs translator review
- Variant A (unreviewed report ready — strip leading prefix like "Previous " from report title):
  - Title EN: Your {reportName} is ready
  - Title HI: आपकी {reportName} तैयार है // needs translator review
  - Subtitle EN: Have a doctor review your results
  - Subtitle HI: डॉक्टर से अपनी रिपोर्ट की समीक्षा कराएं // needs translator review
  - Primary CTA EN: Consult a doctor
  - Primary CTA HI: डॉक्टर से सलाह लें // needs translator review
- Variant B (no reports yet):
  - Title EN: Test first, then consult
  - Title HI: पहले जाँच, फिर परामर्श // needs translator review
  - Subtitle EN: Book a blood test at home, then review it with a doctor
  - Subtitle HI: घर पर ब्लड टेस्ट बुक करें, फिर डॉक्टर से रिपोर्ट दिखाएं // needs translator review
  - Primary CTA EN: Book a test
  - Primary CTA HI: टेस्ट बुक करें // needs translator review
  - Secondary CTA EN: Upload a report
  - Secondary CTA HI: रिपोर्ट अपलोड करें // needs translator review

Block 5 — Reason for consultation (2-col grid of 8 ReasonCards)
- Section title EN: Reason for consultation | HI: परामर्श का कारण // needs translator review
- Subtitle EN: Select what best describes your need | HI: अपनी आवश्यकता के अनुसार चुनें // needs translator review
- Cards:
  1. I feel unwell / Fever, cold, pain, tiredness | तबीयत ठीक नहीं / बुखार, जुकाम, दर्द, थकान // needs translator review
  2. Routine check-up / Yearly or age-based | रूटीन जाँच / सालाना या उम्र अनुसार // needs translator review
  3. Discuss my report / After a lab test | रिपोर्ट समझें / लैब टेस्ट के बाद // needs translator review
  4. Ongoing condition / Sugar, BP, thyroid follow-up | पुरानी बीमारी / शुगर, बीपी, थायरॉयड जाँच // needs translator review
  5. Pain or injury / Back, knee, neck, joints | दर्द या चोट / कमर, घुटना, गर्दन, जोड़ // needs translator review
  6. Women's health / Periods, PCOD, pregnancy | महिला स्वास्थ्य / मासिक चक्र, पीसीओडी, गर्भ // needs translator review
  7. Child's health / Fever, vaccines, growth | बच्चे की सेहत / बुखार, टीकाकरण, विकास // needs translator review
  8. Not sure? / We will guide you | पक्का नहीं? / हम सही सलाह देंगे // needs translator review

Block 6 — Consult by speciality (3x2 grid + View all)
- Title EN: Consult by speciality | HI: विशेषज्ञता चुनें // needs translator review
- Subtitle EN: Choose the type of doctor | HI: डॉक्टर का प्रकार चुनें // needs translator review

Block 7 — Common symptoms (horizontal carousel of 8 ConcernCards + View all)
- Title EN: Common symptoms | HI: आम लक्षण // needs translator review
- Subtitle EN: Select a symptom to see doctors | HI: डॉक्टर देखने के लिए लक्षण चुनें // needs translator review
- ConcernCard supporting line: ONLY the doctor type (e.g. `General Physician`), NEVER `"Usually seen by ..."`.

Block 8 — Available today (DoctorCard carousel + View all; hidden when none)
- Title EN: Available today | HI: आज उपलब्ध // needs translator review
- Subtitle EN: Earliest consultations near you | HI: आपके पास सबसे जल्दी परामर्श // needs translator review
- Availability labels (SlotEngine):
  - Open today: EN `Available today` | HI `आज उपलब्ध` // needs translator review
  - Next tomorrow: EN `Next available: Tomorrow` | HI `अगला उपलब्ध: कल` // needs translator review
  - Next this week: EN `Next available: {day}, {date}` | HI `अगला उपलब्ध: {day}, {date}` // needs translator review
  - Full: EN `Fully booked this week` | HI `इस सप्ताह कोई स्लॉट खाली नहीं` // needs translator review

Block 9 — Recently viewed (returning users only; max 4 for active member; hidden when none)
- Title EN: Recently viewed | HI: हाल ही में देखे गए // needs translator review

Block 10 — How it works (new users only when active member has 0 past and 0 upcoming visits; compact 3 numbered steps, no images)
- Title EN: How it works | HI: यह कैसे काम करता है // needs translator review
- Steps:
  1. EN: Choose your concern | HI: अपनी समस्या चुनें // needs translator review
  2. EN: Select doctor and time | HI: डॉक्टर और समय चुनें // needs translator review
  3. EN: Visit and follow up | HI: क्लिनिक जाएँ और फॉलो-अप करें // needs translator review

Block 11 — Consult for your family
- Title EN: Consult for your family | HI: परिवार के लिए परामर्श // needs translator review
- Subtitle EN: Select who needs care | HI: चुनें किसे देखभाल चाहिए // needs translator review

Block 12 — Speak to a care advisor
- Title EN: Speak to a care advisor | HI: केयर सलाहकार से बात करें // needs translator review
- Subtitle EN: Daily, 7 AM to 10 PM | HI: प्रतिदिन, सुबह 7 से रात 10 बजे // needs translator review
- CTAs: Call now | Request a call (HI: अभी कॉल करें | कॉल अनुरोध करें // needs translator review)

Block 13 — Calm Disclaimer (once at bottom of Home and Profile only)
- EN: Srotas helps you book clinic consultations. It does not replace medical advice. In an emergency, call 112.
- HI: स्रोतस क्लिनिक परामर्श बुक करने में मदद करता है। यह चिकित्सीय सलाह का विकल्प नहीं है। आपातकाल में 112 पर कॉल करें। // needs translator review

3. SEARCH, CONCERNS, SPECIALITIES, CHECK-UPS, DOCTOR MATCH
- Search empty:
  - Title EN: We could not find that | HI: हमें वह परिणाम नहीं मिला // needs translator review
  - Sub EN: Try Doctor Match or speak to a care advisor. | HI: डॉक्टर मैच आज़माएँ या केयर सलाहकार से बात करें। // needs translator review
- Concern Picker:
  - Search placeholder: EN `Search a symptom` | HI `लक्षण खोजें` // needs translator review
  - Bottom helper: EN `Not sure? Try Doctor Match` | HI `पक्का नहीं? डॉक्टर मैच आज़माएँ` // needs translator review
- Doctor Match:
  - Step 1: `Step 1 of 3 · Person & area` / `Who needs care?` / `Where is the problem?`
  - Step 2: `Step 2 of 3 · Symptoms` / `What are you experiencing?` / `Pick up to 3 symptoms` / `How long has this lasted?`
  - Step 3: `Step 3 of 3 · Safety check` / `A quick safety check`
  - Result: `We recommend a {speciality}` / `A good first step for {concern} lasting {duration}.` / `This is a guide to the right specialist, not a diagnosis.`

4. DOCTORS LIST, FILTERS, SORT, NOTIFY
- List header: `{speciality} near {area}` (or `Doctors near {area}`), `{n} doctors near you` / `1 doctor near you`
- List empty: `No doctors match your filters` (`Widen filters`, `Notify me`)
- Filters: `Clear all`, `Availability`, `Gender`, `Experience`, `Consultation fee`, `Location`, `Clinic facilities`, `Other languages`, `Show {count} doctors` / `Show 1 doctor`
- Sort: `Recommended`, `Earliest available`, `Nearest`, `Fee: low to high`, `Fee: high to low`, `Most experienced`

5. DOCTOR PROFILE, VERIFICATION, CLINIC, REVIEWS (v4c)
- Header: Back, Save, Share only (no page title text).
- Profile sections (11 sections, in order):
  1. Identity card: Avatar 96 (photo or mint monogram, no ticks), Name, Full degrees, Speciality display name, `{n} years experience`, Clinic name and area, inline `Registration verified` + `How we verify` toggle (`Profile reviewed on {date}`).
  2. `At a glance`: divider-separated grid (Experience, Languages, Follow-up, Patient rating >= 5 reviews). No fee here.
  3. `About {name}`: structured field bio mentioning clinic, experience, expertise, and languages; `Read more` if long.
  4. `Expertise`: 3–4 items as clean lines with a small check icon.
  5. `Credentials`: degrees (with institution and year when available), registration council name, memberships (hidden when empty).
  6. `Included with your visit`: soft mint card listing visit summary in My Health, pre-visit report sharing, free follow-up window (when offered), free rescheduling window, payment options.
  7. `Clinic`: address, Metro + walk minutes, facilities, Directions button, `View clinic` link (NO hours/timings).
  8. `Patient reviews`: score + count + 3 cards + `See all` (or calm `New on Srotas` line under 5 reviews).
  9. `FAQs`: 4 questions (`How do I book a visit?`, `Can I reschedule or cancel?`, `Can I share my reports before the visit?`, `Can I pay at the clinic?`).
  10. `Similar doctors`: compact horizontal cards with photo/monogram, name, speciality, years of experience, and fee only.
  11. Calm 1-line disclaimer + Sticky bottom bar (`Consultation fee` + fee + `Book visit`).

6. BOOKING (4 STEPS) & CONFIRMATION
- Step 1: `Step 1 of 4 · Who is visiting?` / `Who is the visit for?`
- Step 2: `Step 2 of 4 · Choose date and time` / `Choose date and time`
- Step 3: `Step 3 of 4 · Visit details` / `Visit details` / `Optional. Helps the doctor prepare.`
- Step 4: `Step 4 of 4 · Review and pay` / `Review and pay`
- Errors:
  - Hold expired: `Your selected time was released. Please choose again.`
  - Slot taken: `That time was just taken. Choose another.`
  - Duplicate booking: `You already have a visit with {doctor} on {date}.`
  - Payment failed: `Payment did not go through. Try again or pay at the clinic.`
  - Offline: `You are offline. Your details are saved.`
- Confirmation:
  - Title: `Your visit is booked`
  - Subline: `Saved in My Health. We will remind you before the visit.`
  - Accordion: `What happens next`

7. MY HEALTH VISITS, RESCHEDULE, CANCEL, RATE, MY DOCTORS
- My Health: `Visits`, `All visits`, `My doctors`, `Book again`, `No visits yet`, `Find a doctor`
- Visit detail: `Visit details`, `Visit pass`, `Visit progress` (`Confirmed`, `You have arrived`, `With the doctor`, `Completed`, `Cancelled`), `I have arrived`, `Reschedule`, `Cancel visit`, `View summary`, `Rate your visit`
