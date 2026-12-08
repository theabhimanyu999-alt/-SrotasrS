export type BlueprintSection =
  | 'F'
  | 'H'
  | 'CL'
  | 'DR'
  | 'SA'
  | 'C'
  | 'B'
  | 'RX'
  | 'P'
  | 'MH'
  | 'CN'
  | 'N'
  | 'S'
  | 'RV';

export type BlueprintPageId =
  | 'F1' | 'F2' | 'F3' | 'F4' | 'F5' | 'F6' | 'F7' | 'F8'
  | 'H1' | 'H2' | 'H3'
  | 'CL2'
  | 'DR1' | 'DR2' | 'DR3' | 'DR5' | 'DR6' | 'DR7' | 'DR8'
  | 'DR_CONCERNS' | 'DR_CHECKUPS'
  | 'DR27' | 'DR_EMERGENCY' | 'DR_REPORT'
  | 'DR_CLINIC' | 'DR_REVIEWS'
  | 'DR_VISITS' | 'DR_RESCHEDULE' | 'DR_CANCEL' | 'DR_RATE'
  | 'SA1'
  | 'C1' | 'C2' | 'C3' | 'C4' | 'C5' | 'C6' | 'C7' | 'C8' | 'C9'
  | 'C10' | 'C11' | 'C12' | 'C13' | 'C14' | 'C15' | 'C16' | 'C17'
  | 'C_ALL_TESTS' | 'C_FILTER' | 'C_SORT'
  | 'B1' | 'B2' | 'B3' | 'B4' | 'B5' | 'B6' | 'B7' | 'B8' | 'B9' | 'B10' | 'B11' | 'B12' | 'B13'
  | 'RX'
  | 'P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'P6' | 'P7' | 'P8' | 'P9' | 'P10'
  | 'P11' | 'P12' | 'P13' | 'P14' | 'P15' | 'P16' | 'P17'
  | 'MH1' | 'MH2' | 'MH3' | 'MH4' | 'MH5' | 'MH6' | 'MH7'
  | 'MH8' | 'MH9' | 'MH10' | 'MH11' | 'MH12' | 'MH13'
  | 'MH14' | 'MH15' | 'MH16' | 'MH17' | 'MH18'
  | 'CN1' | 'CN2' | 'CN3' | 'CN4' | 'CN5' | 'CN6' | 'CN7' | 'CN8' | 'CN9' | 'CN10' | 'CN11' | 'CN_RECEIPT'
  | 'N1' | 'N2'
  | 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6'
  | 'RV1' | 'RV2'
  | 'ADMIN';

export type NavTab = 'home' | 'doctors' | 'sathi' | 'myHealth' | 'profile';

export interface BlueprintRouteMeta {
  id: BlueprintPageId;
  section: BlueprintSection;
  path: string;
  title: string;
  titleHi?: string;
  parentTab: NavTab;
  status: 'built' | 'shell' | 'placeholder';
  plannedSummary?: string;
}

export const BLUEPRINT_ROUTES: BlueprintRouteMeta[] = [
  // 4.1 Foundation (F)
  { id: 'F1', section: 'F', path: '/f1/splash', title: 'Splash', parentTab: 'home', status: 'built' },
  { id: 'F2', section: 'F', path: '/f2/language', title: 'Choose Language', titleHi: 'भाषा चुनें', parentTab: 'profile', status: 'built' },
  { id: 'F3', section: 'F', path: '/f3/welcome', title: 'Welcome to Srotas', parentTab: 'home', status: 'placeholder', plannedSummary: 'Three-slide introduction to home sample collection, Report Story, and clinic doctors.' },
  { id: 'F4', section: 'F', path: '/f4/login', title: 'Sign In', parentTab: 'profile', status: 'placeholder', plannedSummary: 'Mobile number (+91) sign in and consent.' },
  { id: 'F5', section: 'F', path: '/f5/otp', title: 'Verify OTP', parentTab: 'profile', status: 'placeholder', plannedSummary: '6-digit verification code entry with resend timer.' },
  { id: 'F6', section: 'F', path: '/f6/permissions', title: 'App Permissions', parentTab: 'profile', status: 'placeholder', plannedSummary: 'Location, camera, and notification permission primers before OS prompt.' },
  { id: 'F7', section: 'F', path: '/f7/first-profile', title: 'Know You Better', titleHi: 'अपनी जानकारी जोड़ें', parentTab: 'profile', status: 'built' },
  { id: 'F8', section: 'F', path: '/f8/location', title: 'Select City & Pincode', titleHi: 'शहर और पिनकोड चुनें', parentTab: 'home', status: 'built' },

  // 4.2 Home (H)
  { id: 'H1', section: 'H', path: '/h1/home', title: 'Home', titleHi: 'होम', parentTab: 'home', status: 'built' },
  { id: 'H2', section: 'H', path: '/h2/make-your-own-package', title: 'Make Your Own Package', titleHi: 'अपना पैकेज बनाएं', parentTab: 'home', status: 'built' },
  { id: 'H3', section: 'H', path: '/h3/home-collection', title: 'Home Collection', titleHi: 'होम कलेक्शन', parentTab: 'home', status: 'built' },

  // 4.3 Callback (CL2), Doctors (DR1), Sathi (SA1)
  { id: 'CL2', section: 'CL', path: '/cl2/request-callback', title: 'Request a Callback', titleHi: 'कॉल बैक का अनुरोध', parentTab: 'profile', status: 'built' },
  {
    id: 'DR1',
    section: 'DR',
    path: '/dr1/doctors',
    title: 'Doctors',
    titleHi: 'डॉक्टर', // needs translator review
    parentTab: 'doctors',
    status: 'built',
    plannedSummary: 'Consult specialists across South Delhi clinics and bring your lab reports along.',
  },
  {
    id: 'DR2',
    section: 'DR',
    path: '/dr2/search',
    title: 'Search Doctors',
    titleHi: 'डॉक्टर खोजें', // needs translator review
    parentTab: 'doctors',
    status: 'built',
  },
  {
    id: 'DR3',
    section: 'DR',
    path: '/dr3/specialities',
    title: 'All Specialities',
    titleHi: 'सभी विशेषज्ञताएं', // needs translator review
    parentTab: 'doctors',
    status: 'built',
  },
  {
    id: 'DR_CONCERNS',
    section: 'DR',
    path: '/dr/concerns',
    title: 'All concerns',
    titleHi: 'सभी समस्याएं', // needs translator review
    parentTab: 'doctors',
    status: 'built',
  },
  {
    id: 'DR_CHECKUPS',
    section: 'DR',
    path: '/dr/checkups',
    title: 'Routine check-ups',
    titleHi: 'रूटीन जाँच', // needs translator review
    parentTab: 'doctors',
    status: 'built',
  },
  {
    id: 'DR5',
    section: 'DR',
    path: '/dr5/doctor-match',
    title: 'Doctor Match',
    titleHi: 'डॉक्टर मैच', // needs translator review
    parentTab: 'doctors',
    status: 'built',
  },
  {
    id: 'DR6',
    section: 'DR',
    path: '/dr6/list',
    title: 'Doctors List',
    titleHi: 'डॉक्टर सूची', // needs translator review
    parentTab: 'doctors',
    status: 'built',
  },
  {
    id: 'DR7',
    section: 'DR',
    path: '/dr7/filters',
    title: 'Filter Doctors',
    titleHi: 'डॉक्टर फ़िल्टर', // needs translator review
    parentTab: 'doctors',
    status: 'built',
  },
  {
    id: 'DR8',
    section: 'DR',
    path: '/dr8/sort',
    title: 'Sort Doctors',
    titleHi: 'डॉक्टर क्रमबद्ध करें', // needs translator review
    parentTab: 'doctors',
    status: 'built',
  },
  {
    id: 'DR27',
    section: 'DR',
    path: '/dr27/notify-me',
    title: 'Notify Me',
    titleHi: 'सूचना प्राप्त करें', // needs translator review
    parentTab: 'doctors',
    status: 'built',
  },
  {
    id: 'DR_EMERGENCY',
    section: 'DR',
    path: '/dr/emergency',
    title: 'Urgent Help',
    titleHi: 'आपातकालीन सहायता', // needs translator review
    parentTab: 'doctors',
    status: 'built',
  },
  {
    id: 'DR_REPORT',
    section: 'DR',
    path: '/dr/report-consult',
    title: 'Discuss a Report',
    titleHi: 'रिपोर्ट पर चर्चा करें', // needs translator review
    parentTab: 'doctors',
    status: 'built',
  },
  {
    id: 'DR_CLINIC',
    section: 'DR',
    path: '/dr/clinic/:id',
    title: 'Clinic Details',
    titleHi: 'क्लिनिक विवरण', // needs translator review
    parentTab: 'doctors',
    status: 'built',
  },
  {
    id: 'DR_REVIEWS',
    section: 'DR',
    path: '/dr/reviews/:id',
    title: 'Patient Reviews',
    titleHi: 'मरीज़ों की समीक्षाएं', // needs translator review
    parentTab: 'doctors',
    status: 'built',
  },
  {
    id: 'DR_VISITS',
    section: 'MH',
    path: '/mh/visits',
    title: 'All Visits',
    titleHi: 'सभी विज़िट', // needs translator review
    parentTab: 'myHealth',
    status: 'built',
  },
  {
    id: 'DR_RESCHEDULE',
    section: 'CN',
    path: '/cn/reschedule/:id',
    title: 'Reschedule Visit',
    titleHi: 'विज़िट समय बदलें', // needs translator review
    parentTab: 'myHealth',
    status: 'built',
  },
  {
    id: 'DR_CANCEL',
    section: 'CN',
    path: '/cn/cancel/:id',
    title: 'Cancel Visit',
    titleHi: 'विज़िट रद्द करें', // needs translator review
    parentTab: 'myHealth',
    status: 'built',
  },
  {
    id: 'DR_RATE',
    section: 'RV',
    path: '/rv/rate-visit/:id',
    title: 'Rate Your Visit',
    titleHi: 'विज़िट को रेट करें', // needs translator review
    parentTab: 'myHealth',
    status: 'built',
  },
  {
    id: 'SA1',
    section: 'SA',
    path: '/sa1/sathi',
    title: 'Sathi',
    titleHi: 'साथी', // needs translator review
    parentTab: 'sathi',
    status: 'placeholder',
    plannedSummary: 'Guided answers for preventive health, lab prep, and our health video and article library.',
  },

  // 4.4 Catalogue & Detail (C)
  { id: 'C1', section: 'C', path: '/c1/search', title: 'Search Tests & Packages', titleHi: 'जाँच और पैकेज खोजें', parentTab: 'home', status: 'built' },
  { id: 'C2', section: 'C', path: '/c2/search-results', title: 'Search Results', titleHi: 'खोज परिणाम', parentTab: 'home', status: 'built' },
  { id: 'C3', section: 'C', path: '/c3/blood-tests', title: 'Blood Tests', titleHi: 'ब्लड टेस्ट', parentTab: 'home', status: 'built' },
  { id: 'C4', section: 'C', path: '/c4/specialized-tests', title: 'Specialized Tests', titleHi: 'विशेष जाँचें', parentTab: 'home', status: 'built' },
  { id: 'C5', section: 'C', path: '/c5/full-body', title: 'Full Body Checkups', titleHi: 'फुल बॉडी चेकअप', parentTab: 'home', status: 'built' },
  { id: 'C6', section: 'C', path: '/c6/scans-imaging', title: 'Scans & Imaging', titleHi: 'स्कैन और इमेजिंग', parentTab: 'home', status: 'built' },
  { id: 'C7', section: 'C', path: '/c7/destination/:axis/:slug', title: 'Health Destination', parentTab: 'home', status: 'built' },
  { id: 'C8', section: 'C', path: '/c8/all-concerns', title: 'All Health Concerns', titleHi: 'सभी स्वास्थ्य समस्याएं', parentTab: 'home', status: 'built' },
  { id: 'C9', section: 'C', path: '/c9/allergy', title: 'Allergy Tests', titleHi: 'एलर्जी टेस्ट', parentTab: 'home', status: 'built' },
  { id: 'C10', section: 'C', path: '/c10/package/:id', title: 'Package Details', titleHi: 'पैकेज विवरण', parentTab: 'home', status: 'built' },
  { id: 'C11', section: 'C', path: '/c11/test/:id', title: 'Test Details', titleHi: 'जाँच विवरण', parentTab: 'home', status: 'built' },
  { id: 'C12', section: 'C', path: '/c12/allergen/:id', title: 'Allergen Panel', parentTab: 'home', status: 'built' },
  { id: 'C13', section: 'C', path: '/c13/report-times', title: 'Report Timelines', titleHi: 'रिपोर्ट समय', parentTab: 'home', status: 'built' },
  { id: 'C14', section: 'C', path: '/c14/compare', title: 'Compare Packages', titleHi: 'पैकेज तुलना', parentTab: 'home', status: 'built' },
  { id: 'C15', section: 'C', path: '/c15/campaign/:slug', title: 'Health Campaign', titleHi: 'स्वास्थ्य अभियान', parentTab: 'home', status: 'built' },
  { id: 'C16', section: 'C', path: '/c16/govt-panels', title: 'Government Panel Tests', parentTab: 'home', status: 'placeholder', plannedSummary: 'CGHS, ECHS, DGEHS cashless panel tests.' },
  { id: 'C17', section: 'C', path: '/c17/corporate-enquiry', title: 'Corporate Health Enquiry', parentTab: 'profile', status: 'placeholder', plannedSummary: 'Corporate team booking enquiry form.' },
  { id: 'C_ALL_TESTS', section: 'C', path: '/c3/all-tests', title: 'All Tests', titleHi: 'सभी जाँचें', parentTab: 'home', status: 'built' },
  { id: 'C_FILTER', section: 'C', path: '/c/filter', title: 'Filters', titleHi: 'फ़िल्टर', parentTab: 'home', status: 'built' },
  { id: 'C_SORT', section: 'C', path: '/c/sort', title: 'Sort By', titleHi: 'क्रमबद्ध करें', parentTab: 'home', status: 'built' },

  // 4.5 Booking Flow (B) & RX
  { id: 'B1', section: 'B', path: '/b1/select-members', title: 'Select Members', titleHi: 'सदस्य चुनें', parentTab: 'home', status: 'built' },
  { id: 'B2', section: 'B', path: '/b2/cart', title: 'My Cart', titleHi: 'मेरी कार्ट', parentTab: 'home', status: 'built' },
  { id: 'B3', section: 'B', path: '/b3/coupons', title: 'Apply Coupon', titleHi: 'कूपन लागू करें', parentTab: 'home', status: 'built' },
  { id: 'B4', section: 'B', path: '/b4/select-address', title: 'Select Address', titleHi: 'पता चुनें', parentTab: 'home', status: 'built' },
  { id: 'B5', section: 'B', path: '/b5/add-address', title: 'Add or Edit Address', titleHi: 'पता जोड़ें या बदलें', parentTab: 'home', status: 'built' },
  { id: 'B6', section: 'B', path: '/b6/select-slot', title: 'Select Slot', titleHi: 'समय स्लॉट चुनें', parentTab: 'home', status: 'built' },
  { id: 'B7', section: 'B', path: '/b7/review-pay', title: 'Review & Pay', titleHi: 'समीक्षा और भुगतान', parentTab: 'home', status: 'built' },
  { id: 'B8', section: 'B', path: '/b8/payment-processing', title: 'Completing Payment', titleHi: 'भुगतान प्रक्रिया', parentTab: 'home', status: 'built' },
  { id: 'B9', section: 'B', path: '/b9/payment-failed', title: 'Payment Could Not Complete', titleHi: 'भुगतान असफल', parentTab: 'home', status: 'built' },
  { id: 'B10', section: 'B', path: '/b10/booking-confirmed', title: 'Booking Confirmed', titleHi: 'बुकिंग की पुष्टि', parentTab: 'profile', status: 'built' },
  { id: 'B11', section: 'B', path: '/b11/booking/:orderId', title: 'Booking Details', titleHi: 'बुकिंग विवरण', parentTab: 'profile', status: 'built' },
  { id: 'B12', section: 'B', path: '/b12/reschedule/:orderId', title: 'Reschedule Slot', titleHi: 'समय बदलें', parentTab: 'profile', status: 'built' },
  { id: 'B13', section: 'B', path: '/b13/cancel/:orderId', title: 'Cancel Booking', titleHi: 'बुकिंग रद्द करें', parentTab: 'profile', status: 'built' },
  { id: 'RX', section: 'RX', path: '/rx/prescription', title: 'Book via Prescription', titleHi: 'पर्चे से बुक करें', parentTab: 'home', status: 'built' },

  // 4.6 Profile (P)
  { id: 'P1', section: 'P', path: '/p1/profile', title: 'Profile', titleHi: 'प्रोफ़ाइल', parentTab: 'profile', status: 'built' },
  { id: 'P2', section: 'P', path: '/p2/edit-profile', title: 'Edit Profile', titleHi: 'प्रोफ़ाइल संपादित करें', parentTab: 'profile', status: 'shell', plannedSummary: 'Update photo, name, DOB, gender, email, height, weight and language.' },
  { id: 'P3', section: 'P', path: '/p3/family', title: 'Family Members', titleHi: 'परिवार के सदस्य', parentTab: 'profile', status: 'built' },
  { id: 'P4', section: 'P', path: '/p4/add-member', title: 'Add Family Member', titleHi: 'सदस्य जोड़ें', parentTab: 'profile', status: 'built' },
  { id: 'P5', section: 'P', path: '/p5/addresses', title: 'Saved Addresses', titleHi: 'सहेजे गए पते', parentTab: 'profile', status: 'built' },
  { id: 'P6', section: 'P', path: '/p6/bookings', title: 'My Bookings', titleHi: 'मेरी बुकिंग', parentTab: 'profile', status: 'built' },
  { id: 'P7', section: 'P', path: '/p7/reports-invoices', title: 'Reports & Invoices', titleHi: 'रिपोर्ट और चालान', parentTab: 'profile', status: 'built' },
  { id: 'P8', section: 'P', path: '/p8/report-story/:recordId', title: 'Report Story', titleHi: 'रिपोर्ट स्टोरी', parentTab: 'myHealth', status: 'built' },
  { id: 'P9', section: 'P', path: '/p9/wallet', title: 'Srotas Cash Wallet', titleHi: 'स्रोतस कैश वॉलेट', parentTab: 'profile', status: 'built' },
  { id: 'P10', section: 'P', path: '/p10/appointments', title: 'Appointments', titleHi: 'अपॉइंटमेंट', parentTab: 'profile', status: 'built' },
  { id: 'P11', section: 'P', path: '/p11/refer-earn', title: 'Refer & Earn', titleHi: 'रेफर और कमाएं', parentTab: 'profile', status: 'shell', plannedSummary: 'Share your referral code and earn Srotas Cash when friends complete a booking.' },
  { id: 'P12', section: 'P', path: '/p12/help', title: 'Help & Support', titleHi: 'सहायता', parentTab: 'profile', status: 'built' },
  { id: 'P13', section: 'P', path: '/p13/settings', title: 'Settings', titleHi: 'सेटिंग्स', parentTab: 'profile', status: 'built' },
  { id: 'P14', section: 'P', path: '/p14/legal', title: 'Legal & Policies', titleHi: 'नियम व नीतियां', parentTab: 'profile', status: 'built' },
  { id: 'P15', section: 'P', path: '/p15/corporate-verify', title: 'Corporate Verification', parentTab: 'profile', status: 'placeholder', plannedSummary: 'Verify your corporate email for employer wellness benefits.' },
  { id: 'P16', section: 'P', path: '/p16/partner-rewards', title: 'Partner Rewards', parentTab: 'profile', status: 'placeholder', plannedSummary: 'Partner perks unlocked after completed bookings.' },
  { id: 'P17', section: 'P', path: '/p17/about', title: 'About Srotas', titleHi: 'स्रोतस के बारे में', parentTab: 'profile', status: 'built' },

  // 4.7 My Health (MH)
  { id: 'MH1', section: 'MH', path: '/mh1/my-health', title: 'My Health', titleHi: 'माई हेल्थ', parentTab: 'myHealth', status: 'built' },
  { id: 'MH2', section: 'MH', path: '/mh2/srotas-score', title: 'Srotas Score', titleHi: 'स्रोतस स्कोर', parentTab: 'myHealth', status: 'shell', plannedSummary: 'Understand how your reports, habits and vitals shape your wellness score.' },
  { id: 'MH3', section: 'MH', path: '/mh3/confirm-details', title: 'Confirm Details', parentTab: 'myHealth', status: 'placeholder', plannedSummary: 'Confirm age, gender, height and weight before starting your Srotas Score.' },
  { id: 'MH4', section: 'MH', path: '/mh4/score-questions', title: 'Score Questionnaire', parentTab: 'myHealth', status: 'placeholder', plannedSummary: '4-step lifestyle, sleep, habits and history questionnaire.' },
  { id: 'MH5', section: 'MH', path: '/mh5/score-result', title: 'Your Srotas Score', parentTab: 'myHealth', status: 'placeholder', plannedSummary: 'Explainable 0-100 score across Body, Habits and Vitals pillars.' },
  { id: 'MH6', section: 'MH', path: '/mh6/score-history', title: 'Score History', parentTab: 'myHealth', status: 'placeholder', plannedSummary: 'Track your Srotas Score over time.' },
  { id: 'MH7', section: 'MH', path: '/mh7/daily-tracker', title: 'Daily Health Tracker', parentTab: 'myHealth', status: 'placeholder', plannedSummary: 'All daily vitals and habits in one hub.' },
  { id: 'MH8', section: 'MH', path: '/mh8/steps', title: 'Steps Tracker', parentTab: 'myHealth', status: 'placeholder', plannedSummary: 'Daily step count, targets, and 7/30-day trends.' },
  { id: 'MH9', section: 'MH', path: '/mh9/blood-sugar', title: 'Blood Sugar Tracker', parentTab: 'myHealth', status: 'placeholder', plannedSummary: 'Log fasting and post-meal glucose readings.' },
  { id: 'MH10', section: 'MH', path: '/mh10/weight', title: 'Weight & BMI Tracker', parentTab: 'myHealth', status: 'placeholder', plannedSummary: 'Log weight changes and view BMI trend.' },
  { id: 'MH11', section: 'MH', path: '/mh11/blood-pressure', title: 'Blood Pressure Tracker', parentTab: 'myHealth', status: 'placeholder', plannedSummary: 'Track systolic and diastolic readings with reminders.' },
  { id: 'MH12', section: 'MH', path: '/mh12/heart-rate', title: 'Heart Rate Tracker', parentTab: 'myHealth', status: 'placeholder', plannedSummary: 'Monitor resting pulse and trends.' },
  { id: 'MH13', section: 'MH', path: '/mh13/medicine', title: 'Medicine Reminders', titleHi: 'दवा रिमाइंडर', parentTab: 'myHealth', status: 'built' },
  { id: 'MH14', section: 'MH', path: '/mh14/my-doctor', title: 'My Doctors', titleHi: 'मेरे डॉक्टर', parentTab: 'myHealth', status: 'built' },
  { id: 'MH15', section: 'MH', path: '/mh15/prescriptions', title: 'Prescriptions', titleHi: 'पर्चे', parentTab: 'myHealth', status: 'built' },
  { id: 'MH16', section: 'MH', path: '/mh16/diet-plan', title: '7-Day Diet Plan', titleHi: '7-दिन का आहार प्लान', parentTab: 'myHealth', status: 'placeholder', plannedSummary: 'Goal-based meal plan with swap options and dietitian consult.' },
  { id: 'MH17', section: 'MH', path: '/mh17/records', title: 'Health Records', titleHi: 'हेल्थ रिकॉर्ड्स', parentTab: 'myHealth', status: 'built' },
  { id: 'MH18', section: 'MH', path: '/mh18/wellness-store', title: 'Wellness Store', parentTab: 'myHealth', status: 'placeholder', plannedSummary: 'Wellness essentials from licensed partners.' },

  // 4.8 Consult (CN) — superseded by DR* discovery + CN5/CN10 appointment routes
  { id: 'CN1', section: 'CN', path: '/cn1/consult', title: 'Consultations', titleHi: 'डॉक्टर परामर्श', parentTab: 'doctors', status: 'built' },
  { id: 'CN2', section: 'CN', path: '/cn2/specialities', title: 'All Specialities', parentTab: 'doctors', status: 'built' },
  { id: 'CN3', section: 'CN', path: '/cn3/symptoms', title: 'Health Symptoms', parentTab: 'doctors', status: 'built' },
  { id: 'CN4', section: 'CN', path: '/cn4/doctors', title: 'Doctors', titleHi: 'डॉक्टर्स', parentTab: 'doctors', status: 'built' },
  { id: 'CN5', section: 'CN', path: '/cn5/doctor/:id', title: 'Doctor Profile', titleHi: 'डॉक्टर प्रोफ़ाइल', parentTab: 'doctors', status: 'built' },
  { id: 'CN6', section: 'CN', path: '/cn6/schedule/:doctorId/:step', title: 'Schedule Consultation', titleHi: 'परामर्श समय चुनें', parentTab: 'doctors', status: 'built' },
  { id: 'CN7', section: 'CN', path: '/cn7/pay/:doctorId', title: 'Review & Pay', titleHi: 'समीक्षा और भुगतान', parentTab: 'doctors', status: 'built' },
  { id: 'CN8', section: 'CN', path: '/cn8/appointment-confirmed/:appointmentId', title: 'Appointment Confirmed', titleHi: 'अपॉइंटमेंट की पुष्टि', parentTab: 'doctors', status: 'built' },
  { id: 'CN_RECEIPT', section: 'CN', path: '/cn/receipt/:appointmentId', title: 'Visit Receipt', titleHi: 'विज़िट रसीद', parentTab: 'myHealth', status: 'built' },
  { id: 'CN9', section: 'CN', path: '/cn9/dietitian', title: 'Expert Dietitian', parentTab: 'doctors', status: 'built' },
  { id: 'CN10', section: 'CN', path: '/cn10/appointment/:id', title: 'Appointment Details', titleHi: 'अपॉइंटमेंट विवरण', parentTab: 'myHealth', status: 'built' },
  { id: 'CN11', section: 'CN', path: '/cn11/history', title: 'Consultation History', parentTab: 'myHealth', status: 'placeholder', plannedSummary: 'Past doctor visits and prescriptions.' },

  // 4.10 Notifications (N)
  { id: 'N1', section: 'N', path: '/n1/notifications', title: 'Notifications', titleHi: 'सूचनाएं', parentTab: 'home', status: 'built' },
  { id: 'N2', section: 'N', path: '/n2/notification-settings', title: 'Notification Settings', titleHi: 'सूचना सेटिंग्स', parentTab: 'profile', status: 'built' },

  // 4.11 System (S)
  { id: 'S1', section: 'S', path: '/s1/offline', title: 'Offline', parentTab: 'home', status: 'built' },
  { id: 'S2', section: 'S', path: '/s2/update-required', title: 'Update Required', parentTab: 'profile', status: 'built' },
  { id: 'S3', section: 'S', path: '/s3/empty-states', title: 'Empty States Gallery', parentTab: 'profile', status: 'built' },
  { id: 'S4', section: 'S', path: '/s4/error', title: 'Something Went Wrong', parentTab: 'home', status: 'built' },
  { id: 'S5', section: 'S', path: '/s5/permission-denied', title: 'Permission Needed', parentTab: 'profile', status: 'built' },
  { id: 'S6', section: 'S', path: '/s6/not-serviceable', title: 'Area Not Serviceable Yet', titleHi: 'क्षेत्र अभी सेवा में नहीं', parentTab: 'home', status: 'built' },

  // 4.12 Trust & Reviews (RV)
  { id: 'RV1', section: 'RV', path: '/rv1/rate-experience', title: 'Rate Your Experience', titleHi: 'अपना अनुभव साझा करें', parentTab: 'profile', status: 'placeholder', plannedSummary: 'Post-report verified booking rating and quick feedback tags.' },
  { id: 'RV2', section: 'RV', path: '/rv2/reviews', title: 'Verified Reviews', titleHi: 'सत्यापित समीक्षाएं', parentTab: 'home', status: 'built' },

  // 4.13 Clinic & Doctor Admin
  { id: 'ADMIN', section: 'S', path: '/admin', title: 'Clinic & Doctor Admin', titleHi: 'क्लिनिक और डॉक्टर एडमिन', parentTab: 'profile', status: 'built' },
];

export const BLUEPRINT_ROUTE_MAP: Record<BlueprintPageId, BlueprintRouteMeta> =
  BLUEPRINT_ROUTES.reduce((acc, route) => {
    acc[route.id] = route;
    return acc;
  }, {} as Record<BlueprintPageId, BlueprintRouteMeta>);

export const ALL_BLUEPRINT_PAGE_IDS: BlueprintPageId[] = BLUEPRINT_ROUTES.map((r) => r.id);

export function getRouteMeta(id: BlueprintPageId): BlueprintRouteMeta {
  return BLUEPRINT_ROUTE_MAP[id];
}

export function buildPathForPage(id: BlueprintPageId, params?: Record<string, string>): string {
  const meta = BLUEPRINT_ROUTE_MAP[id];
  if (!meta) return '#/h1/home';
  let path = meta.path;
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      path = path.replace(`:${k}`, encodeURIComponent(v));
    });
  }
  return `#${path}`;
}

export interface ParsedRouteResult {
  pageId: BlueprintPageId;
  tab: NavTab;
  params: Record<string, string>;
}

const RETIRED_COMMUNITY_IDS = new Set([
  'CM1',
  'CM2',
  'CM3',
  'CM4',
  'CM5',
  'CM6',
  'CM7',
  'CM8',
  'CM9',
  'CM10',
]);

/**
 * Resolves a URL path or hash (e.g. "#/c10/package/P001", "/b2", "MH16") to a Blueprint page ID and params.
 */
export function resolveUrlToBlueprint(rawInput: string): ParsedRouteResult | null {
  if (!rawInput) return null;
  const cleaned = rawInput.replace(/^#/, '').trim();
  if (!cleaned || cleaned === '/') {
    return { pageId: 'H1', tab: 'home', params: {} };
  }

  // Redirect legacy Care landing URLs to Blood Tests landing
  const upper = cleaned.replace(/^\//, '').toUpperCase();
  if (upper === 'CARE' || upper === 'CARELANDING' || upper === 'CARE-LANDING') {
    return { pageId: 'C3', tab: 'home', params: {} };
  }

  // Redirect retired CL1/DR28/DR_TRUST -> DR1, CN2 -> DR3, CN3/DR4 -> DR5, CN4/CN9/DR26 -> DR6, CM1..CM10 -> SA1
  if (upper === 'CL1' || upper === 'TALK-TO-US' || upper === 'CN1' || upper === 'DR28' || upper === 'DR_TRUST') {
    return { pageId: 'DR1', tab: 'doctors', params: {} };
  }
  if (upper === 'CN2') return { pageId: 'DR3', tab: 'doctors', params: {} };
  if (upper === 'CN3' || upper === 'DR4') return { pageId: 'DR5', tab: 'doctors', params: {} };
  if (upper === 'CN4' || upper === 'CN9' || upper === 'DR26') return { pageId: 'DR6', tab: 'doctors', params: {} };
  if (upper === 'DR_VISITS' || upper === 'DR/VISITS') {
    return { pageId: 'MH1', tab: 'myHealth', params: {} };
  }
  if (RETIRED_COMMUNITY_IDS.has(upper) || upper === 'COMMUNITY') {
    return { pageId: 'SA1', tab: 'sathi', params: {} };
  }

  if (upper === 'ADMIN' || upper.startsWith('ADMIN/')) {
    return { pageId: 'ADMIN', tab: 'profile', params: {} };
  }

  if (upper in BLUEPRINT_ROUTE_MAP) {
    const meta = BLUEPRINT_ROUTE_MAP[upper as BlueprintPageId];
    return { pageId: meta.id, tab: meta.parentTab, params: {} };
  }

  const segments = cleaned.replace(/^\//, '').split('/').filter(Boolean);
  if (segments.length === 0) return { pageId: 'H1', tab: 'home', params: {} };

  const firstUpper = segments[0].toUpperCase();
  if (firstUpper === 'CL1' || firstUpper === 'TALK-TO-US') {
    return { pageId: 'DR1', tab: 'doctors', params: {} };
  }
  if (RETIRED_COMMUNITY_IDS.has(firstUpper) || firstUpper === 'COMMUNITY') {
    return { pageId: 'SA1', tab: 'sathi', params: {} };
  }

  if (firstUpper in BLUEPRINT_ROUTE_MAP) {
    const meta = BLUEPRINT_ROUTE_MAP[firstUpper as BlueprintPageId];
    const params: Record<string, string> = {};
    const metaSegments = meta.path.replace(/^\//, '').split('/').filter(Boolean);
    metaSegments.forEach((seg, idx) => {
      if (seg.startsWith(':') && segments[idx]) {
        params[seg.slice(1)] = decodeURIComponent(segments[idx]);
      }
    });
    // Handle common shorthand URLs like /c10/package/P001 or /c10/P001
    if (segments.length === 2 && !segments[1].includes(':') && metaSegments.some((s) => s.startsWith(':'))) {
      const paramSeg = metaSegments.find((s) => s.startsWith(':'));
      if (paramSeg) params[paramSeg.slice(1)] = decodeURIComponent(segments[1]);
    }
    return { pageId: meta.id, tab: meta.parentTab, params };
  }

  // Fallback pattern match against static prefixes
  for (const meta of BLUEPRINT_ROUTES) {
    const metaSegs = meta.path.replace(/^\//, '').split('/').filter(Boolean);
    if (metaSegs.length === segments.length) {
      let matched = true;
      const params: Record<string, string> = {};
      for (let i = 0; i < metaSegs.length; i++) {
        if (metaSegs[i].startsWith(':')) {
          params[metaSegs[i].slice(1)] = decodeURIComponent(segments[i]);
        } else if (metaSegs[i].toLowerCase() !== segments[i].toLowerCase()) {
          matched = false;
          break;
        }
      }
      if (matched) return { pageId: meta.id, tab: meta.parentTab, params };
    }
  }

  return null;
}
