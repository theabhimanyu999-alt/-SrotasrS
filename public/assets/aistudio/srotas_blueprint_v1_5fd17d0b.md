# SROTAS BLUEPRINT v1: COMPLETE APP PLAN FOR GOOGLE AI STUDIO

Read with `srotas_design_system_v1.md` (look and feel), `srotas_catalogue.json` and `srotas_catalogue_guide.md` (all tests and packages), `srotas_prescription_flow_spec.md` (prescription screens).
Reference app: Healthians (your recordings). We copy its PATTERNS (order, density, flow). We never copy its images, illustrations, logo, words or colours. Where it is weak, this blueprint fixes it (section 2).

Evidence tags used below: **[R]** seen in your latest recording, **[R0]** seen in your earlier recordings, **[I]** inferred (not on screen): designed here from how Healthians works and from good practice.

---
## 1. Global rules (apply to every page)
1. **Pages, not pop-ups.** Anything with more than one screen of content, a form, a list or a choice with consequences is a full page with a back arrow: cart, notifications, report times, coupons, member selection, address, slot, payment, filters, sort, symptoms, all lists. Allowed small layers only: toast (non-blocking message), OS permission prompts, one-line two-button confirmations (for example "Remove this item?"), and tiny pickers inside a page (date, time).
2. **One page, one job.** One primary button per screen. Sticky bottom action bar on every decision page.
3. **Price only where someone can buy** (package card, test row, organ card, Food Intolerance card, detail pages, cart). Browse cards show no price and no counts.
4. **Truthful numbers, full social proof.** Discounts, report times, counts, savings and "up to X%" are computed from `srotas_catalogue.json`. Social proof is a core feature and is built fully (reviews with Verified badge, star rating, "N+ bookings", lab accreditation badges, "Inside our labs"), but every figure comes from real data (see section 4.12 Trust and reviews). Nothing is typed by hand. No lucky-draw prizes.
5. **Floating Call to Book pill** on catalogue, detail and cart pages (not on payment, prescription capture or community). Never covers content (96 px bottom padding).
6. **Back behaviour:** back arrow always returns to the previous page with scroll position kept; deep links open with a back stack that ends at the parent tab.
7. **Everything has states:** loading (skeleton), empty, error, offline, success. See section 7.
8. **Language:** English and Hindi; UI follows the choice, names of tests and packages stay English.
9. **Feature flags** (section 9) so unfinished or regulated features stay hidden but built.
10. **Demo data** is controlled by one flag; the word "demo" never shows to users.

---
## 2. Where we deliberately do better than Healthians (critical review)
| Healthians (recording) | Problem | Srotas |
|---|---|---|
| "Book Lab Tests @ Home" is a callback form (mobile, name, city, consent) [R] | Good for customised help, but no way to book directly | KEPT by your decision. The Home Collection page keeps the form for a customised callback (prefilled and editable) and adds a straight "Choose tests" route beside it |
| Prescription upload asks patient name and phone [R] | Typing again | KEPT by your decision (the patient can be someone else, the advisor may call another number). Fields are prefilled from the selected member and the account number, and stay editable |
| "Not enough members added" dialog for a 4-member price [R] | The only button is OK | KEPT by your decision as a one-message confirmation layer, now with two actions: Add members, or Choose fewer members |
| Cart, reports-within-hours and congratulations are pop-ups and sheets [R] | Easy to dismiss, hard to revisit | Full pages: Cart, Report Times, Coupons. Savings shown as an inline banner on the cart |
| Address map opens zoomed out on the world [R] | Slow and confusing | Opens on the user's city, search first, saved addresses first, pincode serviceability check before the slot |
| Notifications page mixes alerts, ads, a lucky draw, and "Last view" [R] | Cluttered; contests carry legal risk | Notifications = alerts only (tabs All, Orders, Reports, Offers, Blogs). Recommendations live on Home. No lucky draw (needs legal review) |
| Call tab hands off to the phone dialler [R] | Leaves the app, no context | Call tab is a full page: Call, WhatsApp, Request callback, hours, FAQs |
| HealthKarma questionnaire hidden behind a bare form [R] | Low trust, no explanation | Srotas Score explains what it uses, what it is not (not a diagnosis), and how it improves |
| Community shows member advice such as "go for KFT" [R0] | Medical advice from strangers is unsafe | Community is moderated; "Ask an Expert" answers come from verified doctors; disclaimers and report buttons everywhere |
| Journeys, bookings and reports are buried in Profile [R] | Hard to find an active order | Active order strip on Home; Bookings page under Profile; Reports and Records under My Health |

---
## 3. Navigation architecture
**Bottom tabs (5):** Home | Call | Community | My Health | Profile.
- Journeys tab is removed. Its content becomes **Profile > Bookings** (with live tracking) plus an **Active order strip** at the top of Home and My Health.
- Records tab is removed. **Reports, Prescriptions, Doctor visits** live in **My Health > Records**; **Reports & Invoices** is also a row in Profile (same page).
- Care tab is removed. **Tests, Packages, Doctors** are reached from Home tiles, search and the landing pages. The Care tab design is retired; its list pages become the landing pages C3 to C7.
- "My Health" replaces MyCare (your instruction: our own name). Hub title "My Health". The score is called **Srotas Score**.
Tab icons: Home (house), Call (phone), Community (people), My Health (heart-pulse), Profile (user). Community tab shows a small "New" tag for the first 2 weeks.
**Header patterns:** Home gradient header (greeting, wallet chip, bell, cart, search). Landing header (back, title, location, cart, search). Plain header (back, title, optional action). Cart and bell always open full pages.
**Top-level URLs / route names** use the page IDs below (for example `/c10/package/:id`).

---
## 4. Sitemap and page specifications
Format: ID | page | tag | blocks top to bottom | primary action | data and rules.

### 4.1 Foundation (F)
| ID | Page | Tag | Blocks | Action | Rules |
|---|---|---|---|---|---|
| F1 | Splash | I | Logo on teal with stream-line animation (1.2 s) | auto | Show once per cold start; preload Home data |
| F2 | Language | R0 | Page (not sheet): title, English and Hindi cards with check, "Save & Continue" | Continue | Saved; changeable in Settings |
| F3 | Welcome (3 slides) | I | Slide 1 book tests at home, slide 2 understand reports (Report Story), slide 3 doctors in clinic; Skip; dots | Get started | Skippable; shown once |
| F4 | Login | I | Mobile number field (+91), consent line, Send OTP, "Continue with Google" optional | Send OTP | Validate 10 digits |
| F5 | OTP | I | 6 boxes, auto-read SMS, resend timer 30 s, edit number | Verify | Wrong code inline error |
| F6 | Permission primers | I | One page per permission (location, camera, notifications) with plain reason and "Allow" / "Not now" | Allow | Shown just before the OS prompt, when needed, not at launch |
| F7 | First profile (self) | R0 | Page: name, DOB (age auto), gender chips, email optional, height/weight optional, referral code optional | Save | Replaces the old bottom sheet "Help us know you better" |
| F8 | Select city / location | R | Search city, "Use current location", city list, pincode check | Confirm | Reached from the header location chip; shows "not serviceable" page S6 when needed |

### 4.2 Home (H)
| ID | Page | Tag | Blocks | Action | Rules |
|---|---|---|---|---|---|
| H1 | Home | R, R0 | Order exactly as `homeLayout.order` in the JSON (header + search, hero + 3 tiles, two action cards, slim Scans row, Active order strip, Popular Packages, advisor banner, promo carousel, concerns, care plans, organ, Food Intolerance, season, lifestyle, allergy, gender and age, Make Your Own Package, trust, Report Story, refer, consult in clinic, last viewed, articles, footer) | tiles | Wallet chip opens P10. Bell opens N1. Cart opens B2. Pull to refresh. Header collapses to the search bar on scroll |
| H2 | Make Your Own Package | R0 | Intro, search + category chips, tests list with + , sticky bar "N tests · ₹X · saving Y" , "Continue" | Add to cart | Bundle discount rule from data; min 3 tests; saves as a custom package in cart |
| H3 | Home Collection landing | R | Hero "Get started with your health checkup", 3 icons (Home Collection, Quick Results, Expert Care), section "Schedule your test today" with the callback form exactly as Healthians: mobile number, name, city select (opens F8), consent checkbox, Submit (prefilled from the account, editable), then the 4-step journey (Book with ease, Hassle-free collection, Secure transfer to labs, Quick report access). Beside the form, a second button "Choose tests and book now" | Submit callback | The form creates a callback ticket for customised requests; the direct booking route is the additional option |

### 4.3 Call (CL)
| ID | Page | Tag | Blocks | Action | Rules |
|---|---|---|---|---|---|
| CL1 | Talk to us | I | Hero with advisor image, hours ("7 AM to 10 PM"), big Call Now, WhatsApp, Request a callback, "Common questions" list, "Book via prescription" shortcut | Call Now | Replaces the dialler hand-off; the number comes from config |
| CL2 | Request callback | I | Page: mobile (prefilled), preferred time chips, topic chips (Booking, Report, Prescription, Other), note | Request | Shows promised time after submit; creates a ticket |

### 4.4 Catalogue and detail (C)
| ID | Page | Tag | Blocks | Action | Rules |
|---|---|---|---|---|---|
| C1 | Search | I | Search field with rotating placeholder, voice, recent, popular chips, "Upload prescription" shortcut | type | Index names, alsoKnownAs, concerns, organs, lifestyle, allergens |
| C2 | Search results | I | Tabs: All, Tests, Packages, Allergens, Doctors; result rows with the card types from `cardSystem` | open item | Empty state suggests nearest and "Talk to us" |
| C3 | Blood Tests landing | R0 | Header, search, concerns row (8, See all), advisor banner, Full Body packages row with chips, Popular Blood Tests (8 rows), Packages by Gender & Age (For Men, For Women), Lifestyle, Care Plans, trust, footer | add / book | Never show internal notes |
| C4 | Specialized Tests landing | R0 | Same shell; category rows (Hormones, Allergy cards, Food Intolerance card, Cancer Markers, Joint and Autoimmune, DNA and Genetics, Pregnancy and Fertility, Blood Disorders), organ cards | add / book | Row hides if fewer live items than its minimum |
| C5 | Full Body landing | R0 | Header, filter chips (All, Basic, Essential, Vital, Advanced, Comprehensive, Premium, Life Maximiser, Senior Care, Corporate), one row of package cards per chip, gender and age rows, Care Plans, Make Your Own Package | book | One filtered list, not one block per tier |
| C6 | Scans and Imaging landing | I | Header, partner-centre explainer, one row per scan category (View on category, call icon on item) | view | No home collection; booked by callback |
| C7 | Destination page | R0 | Hero image with name and intro, chips (All, Packages, Tests, No fasting), sort row (Featured, Price low to high, high to low), Packages section, Tests section | add / book | Built from `homeSections[].destinations[]` |
| C8 | All Health Concerns | I | Search, 3-column grid of all live concerns, same for All Lifestyle and All Organs | open | Opened from "See all" |
| C9 | Allergy landing | R0 | Intro, allergy cards grid, Allergy packages row, 3 steps, disclaimer | book | Per phase 2F spec |
| C10 | Package detail | R | Header (back, "Package Details", cart with badge, share). Green banner "Safe, hygienic and reliable diagnostic care". Name + test count badge. About the test. Icons row (fasting hours, who it is for, age range). Price block (price, MRP, saving). Member dropdown (1 to 4) with "Add 1 more → Pay ₹X/person". "1302+ bookings"-style line from real count (rule 4.12), star rating beside the price (from real reviews), On-time collection and "CAP and NABL certified labs" style accreditation badge (from the lab record, with certificate id). "Earliest reports by 10 hours" → C13. "Have concerns? Ask Srotas AI" (flag). Advisor banner. "Tests included: N" with accordions (profile name, count, parameters; calculated marked). Recommended packages. "Customer Reviews" carousel (verified cards: stars, VERIFIED badge, text, name, "Verified customer"; see all → RV2). "Inside Srotas labs" video. Sticky bar: price, MRP, "Report in X hrs", Book Now | Book Now | Member selection opens B1 as a PAGE. Share opens OS share |
| C11 | Test detail | I | Same shell as C10 for one test: name, aka, what it checks, sample, fasting, report time, parameters (if panel), "Also in these packages", price block, + sticky bar | Add to cart | Uses `cardDescription`, `instructions`, `reviewNote` |
| C12 | Allergen panel detail | R0 | C11 plus allergen accordion by group, "Good to know", disclaimer | Add | Per phase 2F spec |
| C13 | Report times | R | Page (not sheet): "All reports available within X hours", member picker, grouped accordions (Reports within 10 hours · N reports, within 11 hours · N) listing tests | Back to cart | Computed from `reportHours` per test |
| C14 | Compare packages | I | Pick 2 to 3 packages; table of tests included, price, report time, fasting | Book | Reached from the "Compare" action on landing pages; flag `compare` default off |
| C15 | Campaign page template | R0 | Hero banner, short intro, 3 to 6 package or test cards, FAQ, advisor banner | Book | Used for PCOD, Men's Health, Winter, Diabetes banners |
| C16 | Govt panel tests | R0 | "CGHS, ECHS, DGEHS and other panels: available tests", searchable list, how cashless works | View list | Flag `govtPanels`, off until empanelled |
| C17 | Corporate enquiry | R | Form: company, team size, city, contact, preferred package; success page | Submit | Flag `corporate`; see P17 for employee verification |

### 4.5 Booking flow (B)
| ID | Page | Tag | Blocks | Action | Rules |
|---|---|---|---|---|---|
| B1 | Select members | R | Package summary card (price, MRP, ribbon). Offer banner "+ Add 1 more → Pay ₹X/person". Tier selector: 1 Member, 2 Members, 3 Members, 4 Members, each with total, strike-through MRP total and per-person price. Section "Family member (choose N)" with check rows (name, self, gender, age). Add new member row. Wallet banner "Add a member and earn up to ₹500 wallet cash" only if the rule is active. Bottom "Add to Cart" | Add to Cart | Tier prices from `pricing` (single, coupleTotal, tripleTotal3, familyTotal4). If members are fewer than the tier, tapping Add to Cart shows a one-message layer "Not enough members added: you selected a 4-member price but have 1 member. Add 3 more to continue with this discount." with two buttons: "Add members" (opens page P4) and "Choose 1 member" (switches the tier). The selector also shows a live hint "Add 3 more members to unlock ₹X/person" |
| B2 | Cart | R | Header (back, "My Cart"). Advisor strip with Call Now. Per member: name (Self), gender, age; items with ✕ and "Tests (86)", price, MRP; "Add more tests". Coupon row → B3. "Earliest reports by 10 hours · View" → C13. Cart summary (order amount, coupon discount % and ₹, collection fee line, wallet use toggle, total). Inline green banner "You saved ₹X". Sticky "Continue to select slot" | Continue | Empty cart state with "Browse packages". Collection fee: free at ₹999 and above, flat ₹149 below, shown as a line, never a surprise |
| B3 | Coupons | I | Apply code field, best coupon auto-applied badge, list of eligible coupons with terms, not-eligible coupons with reason | Apply | Best valid coupon auto-applies (as Healthians "HI_Advance"); user can remove |
| B4 | Addresses (select) | R, I | Saved addresses cards with label Home/Work/Other, radio, edit, "Add new address", serviceability tag | Select | Empty state: house illustration, "Add a new address" |
| B5 | Add / edit address | R | Map opens on the user's city with draggable pin and callout "Your sample will be collected from here. Move pin to your exact location."; search for area or street; Use current location; address form (house/flat, building or street, landmark, pincode, city auto, name for the address, label); Save | Save and continue | Pincode checked for service; permission primer F6 before location |
| B6 | Select slot | I (pattern from dietitian schedule [R]) | Choose patient (member chips; for multi-member one slot for all), date strip (7 days), time slot grid grouped Morning, Afternoon, Evening with "Fast filling" and "Fasting-friendly morning slots" hint, address summary with change, fasting reminder card if any test needs fasting, Sticky "Continue" | Continue | Earliest slot preselected; slot lock 5 minutes with a countdown |
| B7 | Review and pay | R, I | Summary: members, tests, address, slot (each editable), price breakdown (order amount, coupon, collection fee, wallet, total), payment method list (UPI, cards, net banking, Srotas Cash), "Pay ₹X" sticky; terms line | Pay | Flag `payAtCollection` default off |
| B8 | Payment processing | I | Full page with progress and "Do not press back" note | auto | Times out to B9 after 90 s with retry |
| B9 | Payment failed | I | Reason, retry, change method, talk to us | Retry | Booking kept 15 minutes |
| B10 | Booking confirmed | I | Success animation, order id, summary, slot and address, what happens next timeline (Collector assigned, on the way, sample collected, report ready), add to calendar, share, "Track booking" | Track booking | Triggers confetti only on first booking |
| B11 | Booking detail and tracking | I | Status timeline with live map when collector is on the way, collector name and call button, order items, fasting reminder, payment, invoice, actions Reschedule, Cancel, Help | Track | Replaces the Journeys tab; used by the Home active-order strip |
| B12 | Reschedule | I | Slot picker as B6, reason chips | Confirm | Allowed until 2 hours before slot (decision D7) |
| B13 | Cancel booking | I | Reason list, refund explanation, confirm | Cancel | Refund timeline text from config |
| RX | Prescription flow | R | Pages S0 to S9 exactly as in `srotas_prescription_flow_spec.md`, rebuilt as full pages (capture, review, reading, tests found, who-where-when, pay, status) | see spec | Entry from Home card, search camera icon, Records, Call page |

### 4.6 Profile (P)
| ID | Page | Tag | Blocks | Rules |
|---|---|---|---|---|
| P1 | Profile home | R | Header gradient: avatar, "Hi, Name", wallet balance with info icon, Edit Profile. Corporate verification card (flag). "Your information" list, each a ListRow with subtitle: My Wallet (check promo, wallet and cash), Bookings (check status and previous reports), Reports & Invoices, Wellness Store (flag), My Orders (flag), Srotas Partners (flag), Family (with "Earn ₹500 on every new member" tag if active), Appointments, Srotas Score (check your health score), Addresses, Join Srotas on WhatsApp, Refer and Earn, Help, Settings, About, Logout |
| P2 | Edit profile | I | Photo, name, DOB, gender, email, height, weight, language; Save |
| P3 | Family | R | Members list (relation, age, gender), add button, "Earn ₹X per new member" if active, remove with confirm; each opens P4 |
| P4 | Add / edit member | R0 | Page form: name, relation, DOB or age, gender, phone optional, height and weight optional, consent for health data |
| P5 | Addresses | R | Saved list; empty state "No address found. You have not added any address yet." with house illustration and "Add a new address"; edit and delete |
| P6 | Bookings (formerly Journeys) | I | Tabs Upcoming, Completed, Cancelled; booking cards (items, member, slot, status chip, Track or Report); empty state |
| P7 | Reports and Invoices | I | Tabs Reports, Invoices; filter by member; report cards "Report ready" with View Report Story, Download PDF, Share; invoice rows with download |
| P8 | Report detail (Report Story) | I | Header with member and date; summary card (in range, to discuss); parameter list grouped by test with range bar, plain-language note; trend chart per parameter; Download PDF; Share with doctor; "Talk to a doctor" |
| P9 | Wallet | R | Cards: Srotas Cash (loyalty), Promo cash; balance; "Use your promo cash: get up to ₹X off now" banner; transactions list; T and C link; Add money only if payments allow |
| P10 | Appointments | R | Upcoming and past doctor and dietitian appointments; each opens CN10 |
| P11 | Refer and Earn | I | Hero, how it works (3 steps), your code with copy and share, rewards earned list, T and C |
| P12 | Help and support | I | Search, popular topics (Booking, Reports, Payments, Prescription, Account), contact (call, WhatsApp, callback), My tickets, raise a ticket page |
| P13 | Settings | I | Language, notification preferences (orders, reports, offers, blogs), units, privacy (data download, delete account), app version |
| P14 | Legal pages | I | Terms, Privacy policy, Medical disclaimer, Refund policy |
| P15 | Corporate verification | R | Work email verify, OTP, benefits list. Flag `corporate` |
| P16 | Partners rewards | R | Partner offers unlocked per test. Flag `partners` |
| P17 | About Srotas | I | Story, lab partners (real names only), accreditation (only if true) |

### 4.7 My Health (MH) (replaces MyCare, Records and Journeys content)
| ID | Page | Tag | Blocks | Rules |
|---|---|---|---|---|
| MH1 | My Health hub | R, R0 | Header gradient with member switcher ("Hi, Name ▾ Welcome to your Srotas Score"), Active order strip, Srotas Score card (Calculate your score, or the score with gauge), My Doctor and Dietitian cards, Free 7-day diet plan card, Daily Health Tracker tiles (Steps, Blood sugar, Weight, Blood pressure, Heart rate, Track medicine), Records shortcuts (Reports, Prescriptions, Doctor visits), Wellness store card (flag) | One page; each block opens its own page |
| MH2 | Srotas Score intro | R | Explainer: what it uses (reports, habits, vitals), what it is not (not a diagnosis), privacy note; "Calculate your score" | Primary CTA |
| MH3 | Confirm your details | R | Name, DOB, age (auto), gender, email, height, weight, Continue | Prefilled from profile |
| MH4 | Score questionnaire | I | One question group per page with stepper (Body, Habits, Sleep and stress, History): chips and sliders; progress bar; Back; Continue | Autosave; can resume |
| MH5 | Score result | I | Gauge 0 to 100 with animated count, band label (Needs attention, Fair, Good, Excellent), 3 pillars (Body from reports, Habits, Vitals) with bars, "What moved your score" list, 3 suggested actions (each links to a package or tracker), disclaimer, Share | Score is explainable and never a diagnosis |
| MH6 | Score history | I | Line chart over time, past results list, retake | |
| MH7 | Daily tracker hub | R0 | Grid: Step count, Blood sugar, Weight, Blood pressure, Heart rate, Track medicine, My Doctor | |
| MH8 to MH13 | Tracker pages | I | Each: today's value card, quick add (number pad or slider), unit toggle, 7 and 30 day chart, history list, reminder setting. Steps from health app permission; medicine has schedule, dose, reminders, taken log | One component, six configs |
| MH14 | My Doctor | R | Track consultations: list of doctors consulted, appointments, notes, prescriptions | Links CN10 and MH15 |
| MH15 | Prescriptions | I | All uploaded prescriptions with status tracker (S9), reuse button | |
| MH16 | Diet plan | R0 | Free 7-day smart diet plan: short intake (goal, veg or non-veg, allergies), generated plan by day (meals), swap meal, save PDF; "Talk to a dietitian" | Generated from rules; not medical advice; flag `dietPlan` |
| MH17 | Health records | I | Upload any document (report, discharge summary), folder by member, share with doctor | |
| MH18 | Wellness store | R | Product list (search, sort, Add to cart), product detail, store cart, store orders, order detail | Flag `wellnessStore`, off. Regulated products need a licensed partner |

### 4.8 Consult (CN)
| ID | Page | Tag | Blocks | Rules |
|---|---|---|---|---|
| CN1 | Consultations | R | Header, search ("Search speciality or symptom"), banner "Consult top doctors from the comfort of your home" with a real starting fee only, Consult Doctor by Speciality (6 image tiles, View All), Expert Dietitians banner with Schedule, Consult Doctor by Health Symptom (8 icons, View All), advisor banner | Fees come from config; no "100% cashback" claim unless the rule exists |
| CN2 | All specialities | R | Grid with image tiles: General physician, Gynaecology, Dermatology, Diabetology, Gastroenterology, Cardiology, Sexology, Psychiatry, ENT, Endocrinology, Ayurveda, Paediatrician, Homeopathy, Neurology, Urology, Orthopaedics, Rheumatology, Physiotherapy, Pulmonology, Infertility, Oncology, Dietician | Show only specialities with doctors |
| CN3 | Symptoms | R | Search, A to Z list (Abdominal pain, Abrasion, Bloating, Chest pain, Constipation, Cough and cold, Diarrhoea, Dizziness, Ear pain, Fatigue, Fever...), each maps to specialities | Safety banner: "In an emergency call 112" at top |
| CN4 | Doctor list | I | Filters page (clinic location, fee, availability, gender, language), cards (photo, name, speciality, experience, metro station, fee, next slot, View profile) | In-clinic doctors first; tele flag `teleConsult` |
| CN5 | Doctor profile | I | Photo, credentials, registration number, experience, clinic address with map, fee, about, languages, reviews (real), slots preview, Book appointment | Registration number shown |
| CN6 | Schedule | R | Header with doctor or dietitian line and fee; choose patient dropdown; available dates strip; available slots grid; apply coupon row; fee, coupon discount, to pay; Continue to pay | Same slot component as B6 |
| CN7 | Pay | I | As B7 for consultations | |
| CN8 | Appointment confirmed | I | As B10: details, add to calendar, directions or join link, prepare list | |
| CN9 | Dietitian | R | Dietician consultation card with fee, certified experts, schedule flow (CN6) | Fee from config |
| CN10 | Appointment detail | I | Status, join or directions, reschedule, cancel, notes, prescription after the visit | |
| CN11 | Consultation history | I | List with prescriptions | |

### 4.9 Community (CM) (same structure as Healthians; our theme)
| ID | Page | Tag | Blocks | Rules |
|---|---|---|---|---|
| CM1 | Community home | R0 | Dark-teal theme. Hero "Join the Srotas community" with member count only if real, avatar stack. Icon row: For you, Customer Stories, Ask an Expert (LIVE tag when a doctor is online), Discussion Forum. "Feeling inspired? Share your story" card. Health Videos carousel. Latest Blogs. Sticky bottom bar: Home, centre "+ Share / Ask" button, Discussion | Opens inside the app (no external "Main App" pill) |
| CM2 | Customer Stories | R0 | Story cards: avatar initials, name, "1 week ago · Member", text, nested "TOP RESPONSE" reply with "1 Helpful", actions Likes, Comments, views, Share | Stories moderated before publishing |
| CM3 | Ask an Expert | R0 | Doctor-answered Q and A list, "Ask a question" CTA | Answers by verified doctors only, with registration number and a medical disclaimer |
| CM4 | Discussion Forum | R0 | Topics, threads, replies, helpful votes | Moderated, report button on every post |
| CM5 | Thread detail | I | Post, replies, helpful, share, report | |
| CM6 | Create post | I | Choose type (Story, Question, Discussion), text, topic, anonymous toggle, rules reminder, no phone numbers or personal data warning | Pre-publish check; health claims flagged |
| CM7 | Health Videos | R0 | Video grid, player page | Content must exist; hide section if empty |
| CM8 | Blogs and article | R0 | List with image, title, summary, read time (Healthians "Articles for you") and article page with related tests CTA | Authored content only |
| CM9 | Member mini profile | I | Name, joined date, posts | No health data shown |
| CM10 | Report post | I | Reason list, optional note | |
Community launch mode: start with curated stories, expert Q and A, videos and blogs; open user posting after moderation tooling is ready (flag `communityUserPosts`).

### 4.10 Notifications (N)
| ID | Page | Tag | Blocks | Rules |
|---|---|---|---|---|
| N1 | Notifications | R | Header back and title; tabs All, Orders, Reports, Offers, Blogs; rows with icon, title, time; unread dot; "Mark all read"; blog rows with image and summary (as Healthians Blogs tab); advisor strip at bottom | Orders and Reports are first-class, not buried |
| N2 | Notification settings | I | Toggles per type, quiet hours | Inside Settings (P13) too |

### 4.11 System (S)
| ID | Page | Blocks |
|---|---|---|
| S1 | Offline | Illustration, retry, shows cached pages |
| S2 | Update required | Version, Update button |
| S3 | Empty states | One illustration per area: cart, bookings, reports, addresses, family, wallet, search, notifications, prescriptions, community |
| S4 | Error pages | 404, server error, session expired |
| S5 | Permission denied | Camera, location, notification pages with Open Settings and manual alternative |
| S6 | Not serviceable | Pincode not served yet, "Notify me", nearest served area, scans at partner centres still bookable |

### 4.12 Trust and reviews (RV)  [R: Healthians package page shows rating, bookings count, accreditation and reviews]
Social proof is kept and built. Every number is computed; nothing is typed by hand. This keeps the trust look and keeps Srotas safe under consumer-protection rules on fake reviews and misleading claims.
| ID | Page or block | Blocks | Rules |
|---|---|---|---|
| RV1 | Rate your experience | Page opened from the "Report ready" notification and from the booking: stars, quick tags (On time, Polite collector, Clean process, Easy report), text, optional photo, submit | One review per completed booking; only the booked user can review; status Verified |
| RV2 | All reviews | Rating summary bars (5 to 1), filters (Verified, with text, newest), review cards | Moderated for abuse and personal data; replies from Srotas allowed |
| RV3 | Review card (block) | Stars, VERIFIED badge, text, name initial, "Verified customer" | Used on C10, C11, Home |
| RV4 | Bookings count (block) | "N+ bookings" on a package or test | N = real completed bookings in the last 12 months; rounded down to 10 (under 100), 50 (under 1000), 100 above; hidden below 50 |
| RV5 | Rating (block) | "4.7/5" beside the price | Average of real reviews; shows from 5 reviews; below that show "New" |
| RV6 | Accreditation badges | Per lab: name, accreditation (for example NABL, CAP), certificate id, valid until | Shown only if the lab record has a valid certificate; admin setting `trust.labs[]` |
| RV7 | "Inside Srotas labs" | Video or photo set of the partner labs | Shown only when assets exist |
| RV8 | Pilot testimonials | Real customers who agreed in writing; marked "Pilot customer" | Admin adds with consent record |
Cold start: until real reviews exist, C10 shows "Be among the first to review" and the other proof blocks (accreditation, on-time collection, inside labs) stay visible, so the page still looks complete and trustworthy.

---
## 5. Key flows (step by step)
**5.1 Book a package:** Home or landing card → C10 Package detail → Book Now → B1 Select members (choose count, pick or add members) → Add to Cart (toast "Added" + cart badge bump) → B2 Cart (coupon auto-applied, savings banner) → Continue → B4/B5 Address (first time) → B6 Slot → B7 Review and pay → B8 → B10 Confirmed → B11 Tracking.
**5.2 Book tests one by one:** C3 or search → + on rows (toast, badge) → open cart icon → B2 → same as above. "Add more tests" in cart returns to C3.
**5.3 Book via prescription:** Home card → RX capture → review → reading → tests found → who/where/when → pay → status (see spec).
**5.4 Home collection card:** H3 → "Choose tests" → C3 with a sticky chip "Home collection included".
**5.5 Multi-member booking:** B1 tier selector; cart groups items per member; one address and one slot for all, or separate slots by member chip when needed.
**5.6 Reschedule or cancel:** B11 → Reschedule (B12) or Cancel (B13) → confirmation toast and updated timeline.
**5.7 Get a report:** push notification "Your report is ready" → N1 or P7 → P8 Report Story → download or share. Also MH1 Records.
**5.8 Consult a doctor:** CN1 → speciality or symptom → CN4 list → CN5 profile → CN6 schedule → CN7 pay → CN8 confirmed → CN10.
**5.9 Dietitian:** CN1 or MH1 → CN9 → CN6 → CN7 → CN8.
**5.10 Srotas Score:** MH1 card → MH2 → MH3 → MH4 steps → MH5 result → suggested actions open packages or trackers.
**5.11 Community post:** CM1 → "+ Share / Ask" → CM6 → pre-publish check → pending moderation → published.
**5.12 Refer:** P11 → share code → friend signs up with code → both earn Srotas Cash when the friend completes the first booking.

---
## 6. Business rules and data
- **Pricing:** all prices and counts come from `srotas_catalogue.json`. Member tiers use `pricing` (single, coupleTotal, tripleTotal3, familyTotal4). Show per-person price = total divided by members.
- **Coupons:** best eligible coupon auto-applies, user can remove or change in B3. Savings banner shows total saved, never above the real difference.
- **Collection fee:** free at ₹999 and above, flat ₹149 below, computed on the cart total after coupons. Shown as a line in cart and review.
- **Wallet (Srotas Cash):** two buckets, Loyalty cash and Promo cash. Usable at checkout up to a cap per order (config). Promo cash expires (config date shown). Never negative.
- **Slots:** 6 AM to 8 PM (config) in 30-minute windows; slot lock 5 minutes; fasting packages show morning slots first.
- **Serviceability:** pincode must be in the served list; otherwise S6.
- **Report ETA:** the latest `reportHours` among the items; shown as "Earliest reports by X hours" and "Report in X hrs"; per-test grouping on C13.
- **Fasting reminder:** from each test's `fasting`; the package takes the strictest rule; reminder scheduled the evening before.
- **Prescription tests:** matched only to catalogue items; partner-only items (scans, genetics, Pap smear) are booked by callback, never in the home-collection slot.
- **Cancellation and refund:** free until 2 hours before the slot; refund to source in 5 to 7 working days (config text).
- **Srotas Score formula (explainable):** Body 50 percent = share of key parameters in range in the latest reports (weighted by importance); Habits 30 percent = questionnaire points; Vitals 20 percent = tracker (BP, sugar, BMI). Missing pillars are re-weighted and the page says "Add reports to refine". Bands: below 50 Needs attention, 50 to 69 Fair, 70 to 84 Good, 85 and above Excellent. Always show "This is a wellness score, not a diagnosis."
- **Report Story:** plain-language note per parameter ("Slightly high. Often linked to...") written from a controlled library, with "discuss with a doctor" wording; never a diagnosis.

---
## 7. State library (every page needs these)
Loading: skeleton with the real layout. Empty: illustration + one sentence + one button. Error: what happened + Retry. Offline: banner + cached data. Success: confirmation page or toast. Validation: inline under the field. Permission denied: S5 with a manual option. Slow network: skeleton stays, content appears progressively. Session expired: S4 then login. Out-of-stock slot: message and next slot suggestion. Price changed: banner at cart and pay with the new total before payment.

---
## 8. Feature flags (all default as shown)
`teleConsult` off · `payAtCollection` off · `wellnessStore` off · `govtPanels` off · `corporate` off · `partners` off · `communityUserPosts` off · `aiAssistant` off until tested · `dietPlan` on · `compare` off · `lowestPriceGuarantee` not built · `luckyDraw` never built.

---
## 9. Compliance and trust
- Health data (prescriptions, reports, vitals, family) is sensitive: ask consent, encrypt, allow download and delete (Settings), share only with the user's permission. Have counsel check consent and retention wording against India's data protection law.
- Medical content shows a disclaimer; Community and AI answers never diagnose or prescribe.
- Advertising claims (savings, "up to", accreditation, "No. 1", ratings, booking counts, reviews) are shown and must be true and computed from real records. Fake or typed-in reviews and counts are not allowed. Contests and lucky draws are not built.
- Ayurvedic or supplement sales need a licensed partner (store stays off).
- Do not use Healthians' images, text, illustrations, logo or colours.

---
## 10. Decisions and defaults (reply with changes; otherwise defaults apply)
D1 Tab name "My Health", score "Srotas Score" · D2 Tele-consult off at launch (in-clinic only) · D3 Pay at collection off · D4 Welcome Srotas Cash ₹100 (config) · D5 Community curated first, user posts later · D6 Wellness store off · D7 Free reschedule or cancel until 2 hours before the slot · D8 AI assistant off until tested · D9 Collection hours 6 AM to 8 PM · D10 No lucky draw · D11 Referral reward ₹100 each (config) · D12 Advisor hours 7 AM to 10 PM · D13 English and Hindi · D14 Reviews: collected from completed bookings (Verified badge); pilot customers can be added with written consent; the star average shows from 5 real reviews.

---
## 11. What the recording did not show (designed here, tagged [I])
Login and OTP, onboarding, search, slot selection for lab tests, payment, confirmation, bookings list, reports, refer and earn, help, settings, doctor list and profile, trackers' inner pages, Srotas Score questions and result, Community inner pages (taken from your earlier recording), empty and error states. If you record those in Healthians, send them and this blueprint will be adjusted page by page.
