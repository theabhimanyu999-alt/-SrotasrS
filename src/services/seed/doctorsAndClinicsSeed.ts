import {
  AppointmentRecord,
  Clinic,
  ContentEntry,
  DayOfWeekKey,
  DoctorProfile,
  DoctorReviewSubRatings,
  PaymentRecord,
  PersistedNotification,
  PreVisitBrief,
  ReviewRecord,
  VisitSummary,
  WeeklyScheduleTemplate,
  WeeklySessionWindow,
} from '../types';
import { SATHI_LIBRARY_ARTICLES, SATHI_LIBRARY_VIDEOS } from '../../data/sathiLibrary';
import { FAQS_DATA } from '../../content/faqs';

export const SOUTH_DELHI_CLINICS_SEED: Clinic[] = [
  {
    id: 'clinic-gp',
    name: 'Gulmohar Health Clinic',
    locality: 'Green Park',
    address: 'A-12, Green Park Main, New Delhi 110016',
    metro: 'Green Park',
    walkMinutes: 4,
    pincode: '110016',
    hours: '8:00 AM - 8:30 PM',
    phone: '+91 11 4000 1101',
    facilities: ['Wheelchair access', 'Lab on site', 'Women-friendly', 'AC waiting'],
    lat: 28.5597,
    lng: 77.2068,
    isDemo: true,
  },
  {
    id: 'clinic-sk',
    name: 'Saket City Care Centre',
    locality: 'Saket',
    address: 'B-9, Saket District Centre, New Delhi 110017',
    metro: 'Saket',
    walkMinutes: 6,
    pincode: '110017',
    hours: '8:30 AM - 8:30 PM',
    phone: '+91 11 4000 1102',
    facilities: ['Parking', 'Wheelchair access', 'Lab on site', 'Pharmacy', 'AC waiting'],
    lat: 28.5284,
    lng: 77.2186,
    isDemo: true,
  },
  {
    id: 'clinic-hk',
    name: 'Hauz Khas Medical Suites',
    locality: 'Hauz Khas',
    address: 'D-21, Hauz Khas Enclave, New Delhi 110016',
    metro: 'Hauz Khas',
    walkMinutes: 5,
    pincode: '110016',
    hours: '9:00 AM - 8:30 PM',
    phone: '+91 11 4000 1103',
    facilities: ['Parking', 'Women-friendly', 'Lab on site', 'AC waiting'],
    lat: 28.5494,
    lng: 77.2001,
    isDemo: true,
  },
  {
    id: 'clinic-gk',
    name: 'Kailash Wellness Polyclinic',
    locality: 'Greater Kailash I',
    address: 'C-45, Greater Kailash I, New Delhi 110048',
    metro: 'Kailash Colony',
    walkMinutes: 7,
    pincode: '110048',
    hours: '8:30 AM - 8:30 PM',
    phone: '+91 11 4000 1104',
    facilities: ['Parking', 'Wheelchair access', 'Pharmacy', 'AC waiting'],
    lat: 28.5504,
    lng: 77.2342,
    isDemo: true,
  },
  {
    id: 'clinic-dc',
    name: 'Defence Colony Specialist Clinic',
    locality: 'Defence Colony',
    address: 'F-17, Defence Colony, New Delhi 110024',
    metro: 'Lajpat Nagar',
    walkMinutes: 6,
    pincode: '110024',
    hours: '9:00 AM - 8:30 PM',
    phone: '+91 11 4000 1105',
    facilities: ['Parking', 'Women-friendly', 'Pharmacy', 'AC waiting'],
    lat: 28.5733,
    lng: 77.2314,
    isDemo: true,
  },
  {
    id: 'clinic-mn',
    name: 'Malviya Nagar Family Clinic',
    locality: 'Malviya Nagar',
    address: 'H-6, Malviya Nagar Main Market, New Delhi 110017',
    metro: 'Malviya Nagar',
    walkMinutes: 5,
    pincode: '110017',
    hours: '8:30 AM - 8:30 PM',
    phone: '+91 11 4000 1106',
    facilities: ['Wheelchair access', 'Lab on site', 'Pharmacy', 'Women-friendly', 'AC waiting'],
    lat: 28.5341,
    lng: 77.2098,
    isDemo: true,
  },
];

// Varied starting windows ensure different next-available slots across doctors
const MORNING_0915: WeeklySessionWindow = { startTime: '09:15', endTime: '12:15', session: 'morning' };
const MORNING_0930: WeeklySessionWindow = { startTime: '09:30', endTime: '12:30', session: 'morning' };
const MORNING_0945: WeeklySessionWindow = { startTime: '09:45', endTime: '12:45', session: 'morning' };
const MORNING_1000: WeeklySessionWindow = { startTime: '10:00', endTime: '13:00', session: 'morning' };
const MORNING_1015: WeeklySessionWindow = { startTime: '10:15', endTime: '13:15', session: 'morning' };
const MORNING_1030: WeeklySessionWindow = { startTime: '10:30', endTime: '13:30', session: 'morning' };
const AFTERNOON_1400: WeeklySessionWindow = { startTime: '14:00', endTime: '16:30', session: 'afternoon' };
const AFTERNOON_1420: WeeklySessionWindow = { startTime: '14:20', endTime: '16:40', session: 'afternoon' };
const EVENING_1645: WeeklySessionWindow = { startTime: '16:45', endTime: '19:45', session: 'evening' };
const EVENING_1700: WeeklySessionWindow = { startTime: '17:00', endTime: '20:00', session: 'evening' };
const EVENING_1720: WeeklySessionWindow = { startTime: '17:20', endTime: '20:20', session: 'evening' };
const EVENING_1745: WeeklySessionWindow = { startTime: '17:45', endTime: '20:45', session: 'evening' };
const EVENING_1800: WeeklySessionWindow = { startTime: '18:00', endTime: '20:30', session: 'evening' };

function makeSchedule(
  slotDurationMin: number,
  activeDays: DayOfWeekKey[],
  windowsByDay: Partial<Record<DayOfWeekKey, WeeklySessionWindow[]>>,
  defaultWindows: WeeklySessionWindow[]
): WeeklyScheduleTemplate {
  const allDays: DayOfWeekKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const days = {} as Record<DayOfWeekKey, WeeklySessionWindow[]>;
  for (const day of allDays) {
    days[day] = activeDays.includes(day) ? windowsByDay[day] || defaultWindows : [];
  }
  return { slotDurationMin, days };
}

function getRelativeISODate(offsetDays: number): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function toLocalISOString(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T${hh}:${min}:00`;
}

function formatDisplaySlotTime(d: Date): string {
  const h24 = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m} ${suffix}`;
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatHumanDate(d: Date): string {
  return `${d.getDate()} ${SHORT_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

// needs medical review
export const SPECIALTY_EXPERTISE_POOLS: Record<string, string[]> = {
  'General Physician': [
    'Adult primary care',
    'Preventive health checks',
    'Hypertension management',
    'Metabolic and lifestyle risk',
    'Acute infection care',
    'Diagnostic report evaluation',
  ],
  'Diabetes and Hormones': [
    'Type 1 and Type 2 diabetes',
    'Thyroid disorders',
    'Lipid and insulin resistance',
    'Hormonal imbalance care',
    'Metabolic bone health',
    'Gestational endocrine care',
  ],
  "Women's Health": [
    'Antenatal and pregnancy care',
    'Menstrual and ovulatory care',
    'PCOS and hormonal balance',
    'Menopause and midlife health',
    'Preventive gynaecology',
    'Reproductive wellness',
  ],
  'Child Health': [
    'Paediatric primary care',
    'Immunisation and vaccines',
    'Child growth and milestones',
    'Newborn and infant care',
    'Childhood nutrition',
    'Paediatric respiratory care',
  ],
  Heart: [
    'Hypertension management',
    'Preventive cardiology',
    'Lipid and cholesterol care',
    'Heart rhythm evaluation',
    'ECG and cardiac risk review',
    'Coronary risk management',
  ],
  'Skin and Hair': [
    'Clinical dermatology',
    'Acne and pigment care',
    'Hair and scalp disorders',
    'Allergic and eczematous skin care',
    'Infectious skin care',
    'Medical skin evaluations',
  ],
  'Ear, Nose and Throat': [
    'Sinus and nasal care',
    'Otology and hearing evaluation',
    'Balance and vestibular care',
    'Voice and throat disorders',
    'Allergic airway care',
    'Paediatric ENT care',
  ],
  'Bones and Joints': [
    'Spine and posture care',
    'Joint and arthritis care',
    'Sports and ligament injury',
    'Bone density and osteoporosis',
    'Fracture rehabilitation',
    'Joint mobility preservation',
  ],
  'Stomach and Liver': [
    'Acid reflux and gastric care',
    'Liver and biliary care',
    'Motility and bowel health',
    'Digestive diagnostic evaluation',
    'Hepatic enzyme follow-up',
    'Clinical gut health',
  ],
  'Urine and Kidney': [
    'Urinary tract care',
    'Renal stone management',
    'Prostate health',
    'Renal function evaluation',
    'Bladder health and continence',
    'Preventive urological care',
  ],
  Eyes: [
    'Comprehensive eye exams',
    'Refraction and vision care',
    'Diabetic retinal screening',
    'Ocular surface and tear care',
    'Glaucoma screening',
    'Age-related vision care',
  ],
  'Diet and Nutrition': [
    'Medical nutrition therapy',
    'Glycaemic meal planning',
    'Hormonal and PCOS nutrition',
    'Paediatric nutrition support',
    'Lipid and cardiac nutrition',
    'Digestive wellness diets',
  ],
};

interface DoctorSeedInput {
  id: string;
  name: string;
  specialty: string;
  clinicalSpecialty: string;
  degrees: string;
  degreesShort: string;
  expertise: string[]; // needs medical review
  memberships?: string[];
  experienceYears: number;
  languages: string[];
  fee: number;
  followUpWindowDays: number;
  registrationVerified: boolean;
  ratingAverage?: number;
  reviewCount: number;
  reviewSubRatings?: DoctorReviewSubRatings;
  clinicId: string;
  timings: string;
  gender: 'Male' | 'Female';
  bio: string;
  initials: string;
  bookedTodayPreset?: boolean;
  weeklySchedule: WeeklyScheduleTemplate;
  leaveOffsetDays?: number[];
}

const ALL_7_DAYS: DayOfWeekKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const MON_SAT: DayOfWeekKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const MON_FRI: DayOfWeekKey[] = ['mon', 'tue', 'wed', 'thu', 'fri'];
const MWF: DayOfWeekKey[] = ['mon', 'wed', 'fri'];
const TTS: DayOfWeekKey[] = ['tue', 'thu', 'sat'];
const TUE_SUN: DayOfWeekKey[] = ['tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

const SPECIALTY_TINTS: Record<string, { bg: string; fg: string }> = {
  'General Physician': { bg: '#DDF3F0', fg: '#0F6B72' },
  'Diabetes and Hormones': { bg: '#E6E8FB', fg: '#3B45A6' },
  "Women's Health": { bg: '#FCE6EC', fg: '#B13A5E' },
  'Child Health': { bg: '#FFF0D6', fg: '#A86A0A' },
  Heart: { bg: '#FDE4DE', fg: '#B8432B' },
  'Skin and Hair': { bg: '#EFE5FA', fg: '#6A3FA0' },
  'Ear, Nose and Throat': { bg: '#DFF0FB', fg: '#1F6C9E' },
  'Bones and Joints': { bg: '#E3EFE0', fg: '#3C7A3A' },
  'Stomach and Liver': { bg: '#F0F3D9', fg: '#6B7A14' },
  'Urine and Kidney': { bg: '#D9F2F7', fg: '#17728A' },
  Eyes: { bg: '#F9E2F5', fg: '#9A2F8A' },
  'Diet and Nutrition': { bg: '#E0F5E4', fg: '#1F7A3E' },
};

const CLINIC_BANNER_MAP: Record<string, string> = {
  'clinic-gp': 'avatar_bg_1',
  'clinic-sk': 'avatar_bg_2',
  'clinic-hk': 'avatar_bg_3',
  'clinic-gk': 'avatar_bg_4',
  'clinic-dc': 'avatar_bg_5',
  'clinic-mn': 'avatar_bg_6',
};

const RAW_DOCTORS: DoctorSeedInput[] = [
  // 1. General Physician (3) — fees ₹500 to ₹800
  {
    id: 'd1',
    name: 'Dr. Kavita Nair',
    specialty: 'General Physician',
    clinicalSpecialty: 'General Medicine',
    degrees: 'MBBS, MD (Internal Medicine)',
    degreesShort: 'MBBS, MD',
    expertise: ['Adult primary care', 'Hypertension management', 'Diagnostic report evaluation', 'Preventive health checks'], // needs medical review
    experienceYears: 14,
    languages: ['Hindi', 'English', 'Malayalam'],
    fee: 700,
    followUpWindowDays: 7,
    registrationVerified: true,
    ratingAverage: 4.8,
    reviewCount: 48,
    reviewSubRatings: { listening: 4.9, clarity: 4.8, punctuality: 4.7, clinic: 4.8 },
    clinicId: 'clinic-gp',
    timings: 'Mon-Sun 09:30-12:30, 17:00-20:00',
    gender: 'Female',
    bio: '',
    initials: 'KN',
    weeklySchedule: makeSchedule(15, ALL_7_DAYS, {}, [MORNING_0930, EVENING_1700]),
  },
  {
    id: 'd8',
    name: 'Dr. Nidhi Saxena',
    specialty: 'General Physician',
    clinicalSpecialty: 'Family Medicine',
    degrees: 'MBBS, DNB (Family Medicine)',
    degreesShort: 'MBBS, DNB',
    expertise: ['Acute infection care', 'Adult primary care', 'Preventive health checks'], // needs medical review
    experienceYears: 9,
    languages: ['Hindi', 'English'],
    fee: 500,
    followUpWindowDays: 5,
    registrationVerified: true,
    ratingAverage: 4.6,
    reviewCount: 29,
    reviewSubRatings: { listening: 4.7, clarity: 4.7, punctuality: 4.5, clinic: 4.6 },
    clinicId: 'clinic-sk',
    timings: 'Mon-Sun 10:15-13:15, 17:20-20:20',
    gender: 'Female',
    bio: '',
    initials: 'NS',
    weeklySchedule: makeSchedule(20, ALL_7_DAYS, {}, [MORNING_1015, EVENING_1720]),
  },
  {
    id: 'd12',
    name: 'Dr. Devendra Joshi',
    specialty: 'General Physician',
    clinicalSpecialty: 'Internal Medicine',
    degrees: 'MBBS, MD (Medicine)',
    degreesShort: 'MBBS, MD',
    expertise: ['Metabolic and lifestyle risk', 'Hypertension management', 'Diagnostic report evaluation', 'Adult primary care'], // needs medical review
    experienceYears: 22,
    languages: ['Hindi', 'English', 'Punjabi'],
    fee: 800,
    followUpWindowDays: 14,
    registrationVerified: true,
    ratingAverage: 4.9,
    reviewCount: 59,
    reviewSubRatings: { listening: 4.9, clarity: 4.9, punctuality: 4.8, clinic: 4.8 },
    clinicId: 'clinic-hk',
    timings: 'Mon-Sat 09:15-12:15, 14:00-16:30',
    gender: 'Male',
    bio: '',
    initials: 'DJ',
    weeklySchedule: makeSchedule(20, ALL_7_DAYS, { sun: [MORNING_1000] }, [MORNING_0915, AFTERNOON_1400]),
  },

  // 2. Diabetes and Hormones (3) — Endocrinology
  {
    id: 'd5',
    name: 'Dr. Anirudh Chatterjee',
    specialty: 'Diabetes and Hormones',
    clinicalSpecialty: 'Endocrinology',
    degrees: 'MBBS, MD, DM (Endocrinology)',
    degreesShort: 'MD, DM',
    expertise: ['Type 1 and Type 2 diabetes', 'Thyroid disorders', 'Lipid and insulin resistance', 'Metabolic bone health'], // needs medical review
    experienceYears: 12,
    languages: ['Hindi', 'English', 'Bengali'],
    fee: 1100,
    followUpWindowDays: 14,
    registrationVerified: true,
    ratingAverage: 4.7,
    reviewCount: 36,
    reviewSubRatings: { listening: 4.8, clarity: 4.8, punctuality: 4.5, clinic: 4.7 },
    clinicId: 'clinic-sk',
    timings: 'Mon-Sun 09:45-12:45, 14:20-16:40',
    gender: 'Male',
    bio: '',
    initials: 'AC',
    weeklySchedule: makeSchedule(20, ALL_7_DAYS, { sun: [MORNING_0945] }, [MORNING_0945, AFTERNOON_1420]),
  },
  {
    id: 'd13',
    name: 'Dr. Aparna Sengupta',
    specialty: 'Diabetes and Hormones',
    clinicalSpecialty: 'Endocrinology',
    degrees: 'MBBS, MD (Medicine), Fellowship Endocrinology',
    degreesShort: 'MBBS, MD',
    expertise: ['Thyroid disorders', 'Hormonal imbalance care', 'Gestational endocrine care', 'Type 1 and Type 2 diabetes'], // needs medical review
    experienceYears: 15,
    languages: ['Hindi', 'English', 'Bengali'],
    fee: 1050,
    followUpWindowDays: 7,
    registrationVerified: true,
    ratingAverage: 4.8,
    reviewCount: 41,
    reviewSubRatings: { listening: 4.9, clarity: 4.8, punctuality: 4.7, clinic: 4.7 },
    clinicId: 'clinic-gk',
    timings: 'Tue-Sun 10:30-13:30, 17:45-20:45',
    gender: 'Female',
    bio: '',
    initials: 'AS',
    weeklySchedule: makeSchedule(15, ALL_7_DAYS, { fri: [MORNING_1030] }, [MORNING_1030, EVENING_1745]),
  },
  {
    id: 'd25',
    name: 'Dr. Rohit Kulkarni',
    specialty: 'Diabetes and Hormones',
    clinicalSpecialty: 'Endocrinology',
    degrees: 'MBBS, MD, DNB (Endocrinology)',
    degreesShort: 'MD, DNB',
    expertise: ['Lipid and insulin resistance', 'Type 1 and Type 2 diabetes', 'Metabolic bone health'], // needs medical review
    experienceYears: 7,
    languages: ['Hindi', 'English'],
    fee: 900,
    followUpWindowDays: 0,
    registrationVerified: true,
    ratingAverage: 4.5,
    reviewCount: 18,
    reviewSubRatings: { listening: 4.6, clarity: 4.6, punctuality: 4.4, clinic: 4.5 },
    clinicId: 'clinic-mn',
    timings: 'Mon-Sun 17:00-20:00 (Evenings)',
    gender: 'Male',
    bio: '',
    initials: 'RK',
    bookedTodayPreset: true, // Fully booked today -> shows tomorrow's earliest slot
    weeklySchedule: makeSchedule(30, ALL_7_DAYS, {}, [EVENING_1700]),
  },

  // 3. Women's Health (3) — Gynaecology
  {
    id: 'd3',
    name: 'Dr. Meenakshi Iyer',
    specialty: "Women's Health",
    clinicalSpecialty: 'Gynaecology',
    degrees: 'MBBS, MS (Obstetrics & Gynaecology)',
    degreesShort: 'MBBS, MS',
    expertise: ['Menstrual and ovulatory care', 'PCOS and hormonal balance', 'Antenatal and pregnancy care', 'Menopause and midlife health'], // needs medical review
    experienceYears: 16,
    languages: ['Hindi', 'English', 'Tamil'],
    fee: 1000,
    followUpWindowDays: 7,
    registrationVerified: true,
    ratingAverage: 4.9,
    reviewCount: 54,
    reviewSubRatings: { listening: 4.9, clarity: 4.9, punctuality: 4.7, clinic: 4.9 },
    clinicId: 'clinic-gp',
    timings: 'Mon-Sun 09:30-12:30, 16:45-19:45',
    gender: 'Female',
    bio: '',
    initials: 'MI',
    weeklySchedule: makeSchedule(20, ALL_7_DAYS, {}, [MORNING_0930, EVENING_1645]),
  },
  {
    id: 'd9',
    name: 'Dr. Pallavi Kulkarni',
    specialty: "Women's Health",
    clinicalSpecialty: 'Gynaecology',
    degrees: 'MBBS, DGO, DNB (Obstetrics & Gynaecology)',
    degreesShort: 'DGO, DNB',
    expertise: ['Antenatal and pregnancy care', 'Preventive gynaecology', 'Reproductive wellness'], // needs medical review
    experienceYears: 13,
    languages: ['Hindi', 'English'],
    fee: 950,
    followUpWindowDays: 7,
    registrationVerified: true,
    ratingAverage: 4.7,
    reviewCount: 31,
    reviewSubRatings: { listening: 4.8, clarity: 4.7, punctuality: 4.6, clinic: 4.7 },
    clinicId: 'clinic-hk',
    timings: 'Mon-Sun 10:00-13:00, 17:20-20:20',
    gender: 'Female',
    bio: '',
    initials: 'PK',
    weeklySchedule: makeSchedule(15, ALL_7_DAYS, { sat: [MORNING_1000] }, [MORNING_1000, EVENING_1720]),
  },
  {
    id: 'd24',
    name: 'Dr. Anjali Bhardwaj',
    specialty: "Women's Health",
    clinicalSpecialty: 'Gynaecology',
    degrees: 'MBBS, MS (Obstetrics & Gynaecology)',
    degreesShort: 'MBBS, MS',
    expertise: ['PCOS and hormonal balance', 'Preventive gynaecology', 'Menopause and midlife health'], // needs medical review
    experienceYears: 11,
    languages: ['Hindi', 'English', 'Punjabi'],
    fee: 900,
    followUpWindowDays: 5,
    registrationVerified: true,
    ratingAverage: 4.6,
    reviewCount: 24,
    reviewSubRatings: { listening: 4.7, clarity: 4.6, punctuality: 4.5, clinic: 4.6 },
    clinicId: 'clinic-mn',
    timings: 'Tue-Sun 10:15-13:15, 17:00-20:00',
    gender: 'Female',
    bio: '',
    initials: 'AB',
    weeklySchedule: makeSchedule(20, ALL_7_DAYS, { sun: [MORNING_1015] }, [MORNING_1015, EVENING_1700]),
  },

  // 4. Child Health (3) — Paediatrics
  {
    id: 'd4',
    name: 'Dr. Varun Bansal',
    specialty: 'Child Health',
    clinicalSpecialty: 'Paediatrics',
    degrees: 'MBBS, MD (Paediatrics)',
    degreesShort: 'MBBS, MD',
    expertise: ['Paediatric primary care', 'Immunisation and vaccines', 'Child growth and milestones'], // needs medical review
    experienceYears: 10,
    languages: ['Hindi', 'English'],
    fee: 800,
    followUpWindowDays: 7,
    registrationVerified: true,
    ratingAverage: 4.7,
    reviewCount: 38,
    reviewSubRatings: { listening: 4.8, clarity: 4.8, punctuality: 4.6, clinic: 4.7 },
    clinicId: 'clinic-gp',
    timings: 'Mon-Sun 09:15-12:15, 17:45-20:45',
    gender: 'Male',
    bio: '',
    initials: 'VB',
    weeklySchedule: makeSchedule(15, ALL_7_DAYS, {}, [MORNING_0915, EVENING_1745]),
  },
  {
    id: 'd22',
    name: 'Dr. Swati Khanna',
    specialty: 'Child Health',
    clinicalSpecialty: 'Paediatrics',
    degrees: 'MBBS, DCH, DNB (Paediatrics)',
    degreesShort: 'DCH, DNB',
    expertise: ['Newborn and infant care', 'Childhood nutrition', 'Paediatric primary care', 'Immunisation and vaccines'], // needs medical review
    experienceYears: 12,
    languages: ['Hindi', 'English', 'Punjabi'],
    fee: 750,
    followUpWindowDays: 7,
    registrationVerified: true,
    ratingAverage: 4.8,
    reviewCount: 44,
    reviewSubRatings: { listening: 4.9, clarity: 4.8, punctuality: 4.7, clinic: 4.8 },
    clinicId: 'clinic-mn',
    timings: 'Mon-Sun 10:00-13:00, 17:00-20:00',
    gender: 'Female',
    bio: '',
    initials: 'SK',
    weeklySchedule: makeSchedule(20, ALL_7_DAYS, {}, [MORNING_1000, EVENING_1700]),
  },
  {
    id: 'd26',
    name: 'Dr. Prateek Sharma',
    specialty: 'Child Health',
    clinicalSpecialty: 'Paediatrics',
    degrees: 'MBBS, MD (Paediatrics)',
    degreesShort: 'MBBS, MD',
    expertise: ['Paediatric respiratory care', 'Child growth and milestones', 'Immunisation and vaccines'], // needs medical review
    experienceYears: 6,
    languages: ['Hindi', 'English'],
    fee: 850,
    followUpWindowDays: 0,
    registrationVerified: true,
    reviewCount: 3, // < 5 -> "New" on profile only
    clinicId: 'clinic-dc',
    timings: 'Mon-Sun 17:20-20:20 (Evenings)',
    gender: 'Male',
    bio: '',
    initials: 'PS',
    weeklySchedule: makeSchedule(20, ALL_7_DAYS, {}, [EVENING_1720]),
  },

  // 5. Heart (3) — Cardiology
  {
    id: 'd2',
    name: 'Dr. Siddharth Kulkarni',
    specialty: 'Heart',
    clinicalSpecialty: 'Cardiology',
    degrees: 'MBBS, MD, DM (Cardiology)',
    degreesShort: 'MD, DM',
    expertise: ['Hypertension management', 'Lipid and cholesterol care', 'Heart rhythm evaluation', 'Preventive cardiology'], // needs medical review
    experienceYears: 15,
    languages: ['Hindi', 'English'],
    fee: 1200,
    followUpWindowDays: 10,
    registrationVerified: true,
    ratingAverage: 4.8,
    reviewCount: 52,
    reviewSubRatings: { listening: 4.8, clarity: 4.9, punctuality: 4.7, clinic: 4.8 },
    clinicId: 'clinic-gp',
    timings: 'Mon-Sun 10:15-13:15, 17:00-20:00',
    gender: 'Male',
    bio: '',
    initials: 'SK',
    weeklySchedule: makeSchedule(20, ALL_7_DAYS, {}, [MORNING_1015, EVENING_1700]),
  },
  {
    id: 'd14',
    name: 'Dr. Nikhil Tandon',
    specialty: 'Heart',
    clinicalSpecialty: 'Cardiology',
    degrees: 'MBBS, MD, DNB (Cardiology)',
    degreesShort: 'MD, DNB',
    expertise: ['Coronary risk management', 'Preventive cardiology', 'Lipid and cholesterol care'], // needs medical review
    experienceYears: 24,
    languages: ['Hindi', 'English', 'Punjabi'],
    fee: 1300,
    followUpWindowDays: 14,
    registrationVerified: true,
    ratingAverage: 4.9,
    reviewCount: 60,
    reviewSubRatings: { listening: 4.9, clarity: 4.9, punctuality: 4.8, clinic: 4.9 },
    clinicId: 'clinic-gk',
    timings: 'Mon-Sat 10:30-13:30, 17:45-20:45',
    gender: 'Male',
    bio: '',
    initials: 'NT',
    weeklySchedule: makeSchedule(30, ALL_7_DAYS, {}, [MORNING_1030, EVENING_1745]),
  },
  {
    id: 'd27',
    name: 'Dr. Farah Siddiqui',
    specialty: 'Heart',
    clinicalSpecialty: 'Cardiology',
    degrees: 'MBBS, MD, DM (Cardiology)',
    degreesShort: 'MD, DM',
    expertise: ['ECG and cardiac risk review', 'Hypertension management', 'Preventive cardiology', 'Heart rhythm evaluation'], // needs medical review
    experienceYears: 28,
    languages: ['Hindi', 'English'],
    fee: 1400,
    followUpWindowDays: 14,
    registrationVerified: true,
    ratingAverage: 4.9,
    reviewCount: 47,
    reviewSubRatings: { listening: 4.9, clarity: 4.9, punctuality: 4.9, clinic: 4.8 },
    clinicId: 'clinic-dc',
    timings: 'Mon, Wed, Fri 09:45-12:45, 16:45-19:45',
    gender: 'Female',
    bio: '',
    initials: 'FS',
    bookedTodayPreset: true, // Starts tomorrow when today is full
    weeklySchedule: makeSchedule(30, ALL_7_DAYS, {}, [MORNING_0945, EVENING_1645]),
  },

  // 6. Skin and Hair (3) — Dermatology
  {
    id: 'd6',
    name: 'Dr. Shalini Deshmukh',
    specialty: 'Skin and Hair',
    clinicalSpecialty: 'Dermatology',
    degrees: 'MBBS, MD (Dermatology)',
    degreesShort: 'MBBS, MD',
    expertise: ['Clinical dermatology', 'Acne and pigment care', 'Hair and scalp disorders'], // needs medical review
    experienceYears: 9,
    languages: ['Hindi', 'English'],
    fee: 900,
    followUpWindowDays: 7,
    registrationVerified: true,
    ratingAverage: 4.6,
    reviewCount: 33,
    reviewSubRatings: { listening: 4.7, clarity: 4.7, punctuality: 4.5, clinic: 4.6 },
    clinicId: 'clinic-sk',
    timings: 'Tue-Sun 09:30-12:30, 17:20-20:20',
    gender: 'Female',
    bio: '',
    initials: 'SD',
    weeklySchedule: makeSchedule(15, ALL_7_DAYS, {}, [MORNING_0930, EVENING_1720]),
  },
  {
    id: 'd17',
    name: 'Dr. Smriti Kapoor',
    specialty: 'Skin and Hair',
    clinicalSpecialty: 'Dermatology',
    degrees: 'MBBS, MD (DVL)',
    degreesShort: 'MBBS, MD',
    expertise: ['Allergic and eczematous skin care', 'Hair and scalp disorders', 'Acne and pigment care', 'Medical skin evaluations'], // needs medical review
    experienceYears: 11,
    languages: ['Hindi', 'English', 'Punjabi'],
    fee: 950,
    followUpWindowDays: 7,
    registrationVerified: true,
    ratingAverage: 4.7,
    reviewCount: 27,
    reviewSubRatings: { listening: 4.8, clarity: 4.7, punctuality: 4.6, clinic: 4.7 },
    clinicId: 'clinic-dc',
    timings: 'Mon-Sun 10:00-13:00, 18:00-20:30',
    gender: 'Female',
    bio: '',
    initials: 'SK',
    weeklySchedule: makeSchedule(20, ALL_7_DAYS, {}, [MORNING_1000, EVENING_1800]),
  },
  {
    id: 'd28',
    name: 'Dr. Vikramaditya Sen',
    specialty: 'Skin and Hair',
    clinicalSpecialty: 'Dermatology',
    degrees: 'MBBS, MD (Dermatology)',
    degreesShort: 'MBBS, MD',
    expertise: ['Infectious skin care', 'Acne and pigment care', 'Clinical dermatology'], // needs medical review
    experienceYears: 5,
    languages: ['Hindi', 'English', 'Bengali'],
    fee: 850,
    followUpWindowDays: 0,
    registrationVerified: false,
    reviewCount: 2, // < 5 -> "New" on profile only
    clinicId: 'clinic-hk',
    timings: 'Tue, Thu, Sat 10:15-13:15',
    gender: 'Male',
    bio: '',
    initials: 'VS',
    weeklySchedule: makeSchedule(15, TTS, {}, [MORNING_1015, EVENING_1700]),
  },

  // 7. Ear, Nose and Throat (3) — ENT
  {
    id: 'd11',
    name: 'Dr. Tanvi Malhotra',
    specialty: 'Ear, Nose and Throat',
    clinicalSpecialty: 'ENT',
    degrees: 'MBBS, MS (ENT)',
    degreesShort: 'MBBS, MS',
    expertise: ['Sinus and nasal care', 'Voice and throat disorders', 'Allergic airway care'], // needs medical review
    experienceYears: 8,
    languages: ['Hindi', 'English'],
    fee: 800,
    followUpWindowDays: 7,
    registrationVerified: true,
    ratingAverage: 4.5,
    reviewCount: 21,
    reviewSubRatings: { listening: 4.6, clarity: 4.6, punctuality: 4.4, clinic: 4.5 },
    clinicId: 'clinic-hk',
    timings: 'Mon-Sun 09:45-12:45, 17:45-20:45',
    gender: 'Female',
    bio: '',
    initials: 'TM',
    weeklySchedule: makeSchedule(15, ALL_7_DAYS, {}, [MORNING_0945, EVENING_1745]),
  },
  {
    id: 'd18',
    name: 'Dr. Pranav Bedi',
    specialty: 'Ear, Nose and Throat',
    clinicalSpecialty: 'ENT',
    degrees: 'MBBS, MS (Otorhinolaryngology)',
    degreesShort: 'MBBS, MS',
    expertise: ['Otology and hearing evaluation', 'Balance and vestibular care', 'Sinus and nasal care', 'Voice and throat disorders'], // needs medical review
    experienceYears: 14,
    languages: ['Hindi', 'English', 'Punjabi'],
    fee: 850,
    followUpWindowDays: 7,
    registrationVerified: true,
    ratingAverage: 4.7,
    reviewCount: 39,
    reviewSubRatings: { listening: 4.7, clarity: 4.7, punctuality: 4.6, clinic: 4.7 },
    clinicId: 'clinic-dc',
    timings: 'Mon-Sun 10:30-13:30, 17:00-20:00',
    gender: 'Male',
    bio: '',
    initials: 'PB',
    weeklySchedule: makeSchedule(20, ALL_7_DAYS, {}, [MORNING_1030, EVENING_1700]),
  },
  {
    id: 'd29',
    name: 'Dr. Suresh Natarajan',
    specialty: 'Ear, Nose and Throat',
    clinicalSpecialty: 'ENT',
    degrees: 'MBBS, MS, DNB (ENT)',
    degreesShort: 'MS, DNB',
    expertise: ['Balance and vestibular care', 'Otology and hearing evaluation', 'Paediatric ENT care'], // needs medical review
    experienceYears: 19,
    languages: ['English', 'Hindi', 'Tamil'],
    fee: 900,
    followUpWindowDays: 10,
    registrationVerified: true,
    ratingAverage: 4.8,
    reviewCount: 42,
    reviewSubRatings: { listening: 4.8, clarity: 4.8, punctuality: 4.7, clinic: 4.8 },
    clinicId: 'clinic-gp',
    timings: 'Mon, Wed, Fri 14:00-16:30, 17:20-20:20',
    gender: 'Male',
    bio: '',
    initials: 'SN',
    weeklySchedule: makeSchedule(20, MWF, {}, [AFTERNOON_1400, EVENING_1720]),
  },

  // 8. Bones and Joints (3) — Orthopaedics
  {
    id: 'd7',
    name: 'Dr. Harpreet Gill',
    specialty: 'Bones and Joints',
    clinicalSpecialty: 'Orthopaedics',
    degrees: 'MBBS, MS (Orthopaedics)',
    degreesShort: 'MBBS, MS',
    expertise: ['Spine and posture care', 'Joint and arthritis care', 'Joint mobility preservation'], // needs medical review
    experienceYears: 17,
    languages: ['Hindi', 'English', 'Punjabi'],
    fee: 1100,
    followUpWindowDays: 7,
    registrationVerified: true,
    ratingAverage: 4.7,
    reviewCount: 45,
    reviewSubRatings: { listening: 4.8, clarity: 4.7, punctuality: 4.6, clinic: 4.7 },
    clinicId: 'clinic-sk',
    timings: 'Mon-Sun 10:00-13:00, 16:45-19:45',
    gender: 'Male',
    bio: '',
    initials: 'HG',
    weeklySchedule: makeSchedule(20, ALL_7_DAYS, {}, [MORNING_1000, EVENING_1645]),
  },
  {
    id: 'd21',
    name: 'Dr. Sameer Chauhan',
    specialty: 'Bones and Joints',
    clinicalSpecialty: 'Orthopaedics',
    degrees: 'MBBS, MS (Orthopaedics)',
    degreesShort: 'MBBS, MS',
    expertise: ['Joint and arthritis care', 'Spine and posture care', 'Sports and ligament injury'], // needs medical review
    experienceYears: 15,
    languages: ['Hindi', 'English'],
    fee: 950,
    followUpWindowDays: 7,
    registrationVerified: true,
    ratingAverage: 4.6,
    reviewCount: 28,
    reviewSubRatings: { listening: 4.6, clarity: 4.7, punctuality: 4.5, clinic: 4.6 },
    clinicId: 'clinic-mn',
    timings: 'Mon-Sun 09:15-12:15, 17:20-20:20',
    gender: 'Male',
    bio: '',
    initials: 'SC',
    weeklySchedule: makeSchedule(15, ALL_7_DAYS, {}, [MORNING_0915, EVENING_1720]),
  },
  {
    id: 'd30',
    name: 'Dr. Rekha Menon',
    specialty: 'Bones and Joints',
    clinicalSpecialty: 'Orthopaedics',
    degrees: 'MBBS, MS (Orthopaedics)',
    degreesShort: 'MBBS, MS',
    expertise: ['Bone density and osteoporosis', 'Fracture rehabilitation', 'Sports and ligament injury', 'Joint mobility preservation'], // needs medical review
    experienceYears: 9,
    languages: ['Hindi', 'English', 'Malayalam'],
    fee: 1000,
    followUpWindowDays: 0,
    registrationVerified: true,
    ratingAverage: 4.4,
    reviewCount: 15,
    reviewSubRatings: { listening: 4.5, clarity: 4.5, punctuality: 4.3, clinic: 4.4 },
    clinicId: 'clinic-gk',
    timings: 'Tue, Thu, Sat 14:20-16:40, 17:45-20:45',
    gender: 'Female',
    bio: '',
    initials: 'RM',
    leaveOffsetDays: [0], // On leave today -> next slot starts tomorrow/next open day
    weeklySchedule: makeSchedule(30, ALL_7_DAYS, {}, [AFTERNOON_1420, EVENING_1745]),
  },

  // 9. Stomach and Liver (3) — Gastroenterology
  {
    id: 'd10',
    name: 'Dr. Raghavendra Rao',
    specialty: 'Stomach and Liver',
    clinicalSpecialty: 'Gastroenterology',
    degrees: 'MBBS, MD, DM (Gastroenterology)',
    degreesShort: 'MD, DM',
    expertise: ['Acid reflux and gastric care', 'Liver and biliary care', 'Motility and bowel health'], // needs medical review
    experienceYears: 14,
    languages: ['Hindi', 'English'],
    fee: 1200,
    followUpWindowDays: 7,
    registrationVerified: true,
    ratingAverage: 4.8,
    reviewCount: 37,
    reviewSubRatings: { listening: 4.8, clarity: 4.8, punctuality: 4.7, clinic: 4.8 },
    clinicId: 'clinic-hk',
    timings: 'Mon-Sun 09:30-12:30, 17:00-20:00',
    gender: 'Male',
    bio: '',
    initials: 'RR',
    weeklySchedule: makeSchedule(20, ALL_7_DAYS, {}, [MORNING_0930, EVENING_1700]),
  },
  {
    id: 'd20',
    name: 'Dr. Kunal Bhatia',
    specialty: 'Stomach and Liver',
    clinicalSpecialty: 'Gastroenterology',
    degrees: 'MBBS, MD, DM (Gastroenterology)',
    degreesShort: 'MD, DM',
    expertise: ['Motility and bowel health', 'Digestive diagnostic evaluation', 'Clinical gut health'], // needs medical review
    experienceYears: 12,
    languages: ['Hindi', 'English', 'Punjabi'],
    fee: 1150,
    followUpWindowDays: 7,
    registrationVerified: true,
    ratingAverage: 4.7,
    reviewCount: 25,
    reviewSubRatings: { listening: 4.7, clarity: 4.7, punctuality: 4.6, clinic: 4.7 },
    clinicId: 'clinic-dc',
    timings: 'Mon-Sun 10:15-13:15, 17:45-20:45',
    gender: 'Male',
    bio: '',
    initials: 'KB',
    weeklySchedule: makeSchedule(20, ALL_7_DAYS, {}, [MORNING_1015, EVENING_1745]),
  },
  {
    id: 'd31',
    name: 'Dr. Amitabh Verma',
    specialty: 'Stomach and Liver',
    clinicalSpecialty: 'Gastroenterology',
    degrees: 'MBBS, MD, DNB (Gastroenterology)',
    degreesShort: 'MD, DNB',
    expertise: ['Acid reflux and gastric care', 'Hepatic enzyme follow-up', 'Liver and biliary care', 'Digestive diagnostic evaluation'], // needs medical review
    experienceYears: 21,
    languages: ['Hindi', 'English'],
    fee: 1050,
    followUpWindowDays: 14,
    registrationVerified: true,
    ratingAverage: 4.8,
    reviewCount: 51,
    reviewSubRatings: { listening: 4.8, clarity: 4.8, punctuality: 4.8, clinic: 4.7 },
    clinicId: 'clinic-sk',
    timings: 'Mon-Sat 10:30-13:30, 16:45-19:45',
    gender: 'Male',
    bio: '',
    initials: 'AV',
    bookedTodayPreset: true, // Fully booked today -> shows tomorrow's earliest slot
    weeklySchedule: makeSchedule(20, ALL_7_DAYS, {}, [MORNING_1030, EVENING_1645]),
  },

  // 10. Urine and Kidney (3) — Urology
  {
    id: 'd19',
    name: 'Dr. Deepika Menon',
    specialty: 'Urine and Kidney',
    clinicalSpecialty: 'Urology',
    degrees: 'MBBS, MS, MCh (Urology)',
    degreesShort: 'MS, MCh',
    expertise: ['Urinary tract care', 'Bladder health and continence', 'Renal stone management'], // needs medical review
    experienceYears: 10,
    languages: ['Hindi', 'English', 'Malayalam'],
    fee: 1050,
    followUpWindowDays: 7,
    registrationVerified: true,
    ratingAverage: 4.7,
    reviewCount: 22,
    reviewSubRatings: { listening: 4.8, clarity: 4.8, punctuality: 4.6, clinic: 4.7 },
    clinicId: 'clinic-dc',
    timings: 'Mon-Sun 09:45-12:45, 14:00-16:30',
    gender: 'Female',
    bio: '',
    initials: 'DM',
    weeklySchedule: makeSchedule(20, ALL_7_DAYS, {}, [MORNING_0945, AFTERNOON_1400]),
  },
  {
    id: 'd32',
    name: 'Dr. Rajeshwar Nair',
    specialty: 'Urine and Kidney',
    clinicalSpecialty: 'Urology',
    degrees: 'MBBS, MS, MCh (Urology)',
    degreesShort: 'MS, MCh',
    expertise: ['Prostate health', 'Renal function evaluation', 'Preventive urological care', 'Renal stone management'], // needs medical review
    experienceYears: 20,
    languages: ['Hindi', 'English', 'Malayalam'],
    fee: 1250,
    followUpWindowDays: 10,
    registrationVerified: true,
    ratingAverage: 4.6,
    reviewCount: 31,
    reviewSubRatings: { listening: 4.6, clarity: 4.7, punctuality: 4.6, clinic: 4.6 },
    clinicId: 'clinic-gp',
    timings: 'Mon-Sun 17:00-20:00 (Evenings)',
    gender: 'Male',
    bio: '',
    initials: 'RN',
    weeklySchedule: makeSchedule(20, ALL_7_DAYS, {}, [EVENING_1700]),
  },
  {
    id: 'd33',
    name: 'Dr. Karanveer Kohli',
    specialty: 'Urine and Kidney',
    clinicalSpecialty: 'Urology',
    degrees: 'MBBS, MS, DNB (Urology)',
    degreesShort: 'MS, DNB',
    expertise: ['Renal stone management', 'Urinary tract care', 'Renal function evaluation'], // needs medical review
    experienceYears: 6,
    languages: ['Hindi', 'English', 'Punjabi'],
    fee: 1100,
    followUpWindowDays: 0,
    registrationVerified: false,
    reviewCount: 0, // < 5 -> "New" on profile only
    clinicId: 'clinic-gk',
    timings: 'Tue, Thu, Sat 10:00-13:00',
    gender: 'Male',
    bio: '',
    initials: 'KK',
    weeklySchedule: makeSchedule(30, ALL_7_DAYS, {}, [MORNING_1000, EVENING_1720]),
  },

  // 11. Eyes (3) — Ophthalmology
  {
    id: 'd15',
    name: 'Dr. Richa Agarwal',
    specialty: 'Eyes',
    clinicalSpecialty: 'Ophthalmology',
    degrees: 'MBBS, MS (Ophthalmology)',
    degreesShort: 'MBBS, MS',
    expertise: ['Diabetic retinal screening', 'Refraction and vision care', 'Ocular surface and tear care'], // needs medical review
    experienceYears: 10,
    languages: ['Hindi', 'English'],
    fee: 800,
    followUpWindowDays: 7,
    registrationVerified: true,
    ratingAverage: 4.7,
    reviewCount: 35,
    reviewSubRatings: { listening: 4.8, clarity: 4.7, punctuality: 4.6, clinic: 4.7 },
    clinicId: 'clinic-gk',
    timings: 'Mon-Sun 10:00-13:00, 17:20-20:20',
    gender: 'Female',
    bio: '',
    initials: 'RA',
    weeklySchedule: makeSchedule(15, ALL_7_DAYS, {}, [MORNING_1000, EVENING_1720]),
  },
  {
    id: 'd16',
    name: 'Dr. Manish Tiwari',
    specialty: 'Eyes',
    clinicalSpecialty: 'Ophthalmology',
    degrees: 'MBBS, MD (Ophthalmology)',
    degreesShort: 'MBBS, MD',
    expertise: ['Glaucoma screening', 'Age-related vision care', 'Ocular surface and tear care', 'Comprehensive eye exams'], // needs medical review
    experienceYears: 13,
    languages: ['Hindi', 'English'],
    fee: 950,
    followUpWindowDays: 7,
    registrationVerified: true,
    ratingAverage: 4.5,
    reviewCount: 19,
    reviewSubRatings: { listening: 4.5, clarity: 4.6, punctuality: 4.4, clinic: 4.5 },
    clinicId: 'clinic-hk',
    timings: 'Mon-Sun 09:15-12:15, 16:45-19:45',
    gender: 'Male',
    bio: '',
    initials: 'MT',
    weeklySchedule: makeSchedule(20, ALL_7_DAYS, {}, [MORNING_0915, EVENING_1645]),
  },
  {
    id: 'd34',
    name: 'Dr. Arvind Bansal',
    specialty: 'Eyes',
    clinicalSpecialty: 'Ophthalmology',
    degrees: 'MBBS, MS (Ophthalmology)',
    degreesShort: 'MBBS, MS',
    expertise: ['Refraction and vision care', 'Comprehensive eye exams', 'Diabetic retinal screening'], // needs medical review
    experienceYears: 7,
    languages: ['Hindi', 'English'],
    fee: 750,
    followUpWindowDays: 0,
    registrationVerified: true,
    ratingAverage: 4.3,
    reviewCount: 12,
    reviewSubRatings: { listening: 4.4, clarity: 4.4, punctuality: 4.2, clinic: 4.3 },
    clinicId: 'clinic-sk',
    timings: 'Mon-Sun 18:00-20:30 (Evenings)',
    gender: 'Male',
    bio: '',
    initials: 'AB',
    weeklySchedule: makeSchedule(15, ALL_7_DAYS, {}, [EVENING_1800]),
  },

  // 12. Diet and Nutrition (3) — Dietitian — fees ₹500 to ₹900
  {
    id: 'd23',
    name: 'Dr. Vivek Malhotra',
    specialty: 'Diet and Nutrition',
    clinicalSpecialty: 'Dietitian',
    degrees: 'MBBS, MSc (Clinical Nutrition)',
    degreesShort: 'MBBS, MSc',
    expertise: ['Glycaemic meal planning', 'Lipid and cardiac nutrition', 'Medical nutrition therapy'], // needs medical review
    experienceYears: 11,
    languages: ['Hindi', 'English', 'Punjabi'],
    fee: 700,
    followUpWindowDays: 14,
    registrationVerified: true,
    ratingAverage: 4.8,
    reviewCount: 40,
    reviewSubRatings: { listening: 4.9, clarity: 4.8, punctuality: 4.7, clinic: 4.8 },
    clinicId: 'clinic-mn',
    timings: 'Mon-Sun 10:15-13:15, 17:45-20:45',
    gender: 'Male',
    bio: '',
    initials: 'VM',
    weeklySchedule: makeSchedule(30, ALL_7_DAYS, {}, [MORNING_1015, EVENING_1745]),
  },
  {
    id: 'd35',
    name: 'Dt. Sunaina Kapoor',
    specialty: 'Diet and Nutrition',
    clinicalSpecialty: 'Dietitian',
    degrees: 'MSc (Food & Nutrition), RD',
    degreesShort: 'MSc, RD',
    expertise: ['Hormonal and PCOS nutrition', 'Paediatric nutrition support', 'Medical nutrition therapy'], // needs medical review
    experienceYears: 8,
    languages: ['Hindi', 'English', 'Punjabi'],
    fee: 850,
    followUpWindowDays: 14,
    registrationVerified: true,
    ratingAverage: 4.7,
    reviewCount: 26,
    reviewSubRatings: { listening: 4.8, clarity: 4.8, punctuality: 4.6, clinic: 4.7 },
    clinicId: 'clinic-dc',
    timings: 'Mon-Sun 09:30-12:30, 14:20-16:40',
    gender: 'Female',
    bio: '',
    initials: 'SK',
    weeklySchedule: makeSchedule(30, ALL_7_DAYS, {}, [MORNING_0930, AFTERNOON_1420]),
  },
  {
    id: 'd36',
    name: 'Dt. Priya Deshpande',
    specialty: 'Diet and Nutrition',
    clinicalSpecialty: 'Dietitian',
    degrees: 'MSc (Clinical Dietetics)',
    degreesShort: 'MSc Dietetics',
    expertise: ['Glycaemic meal planning', 'Digestive wellness diets', 'Medical nutrition therapy'], // needs medical review
    experienceYears: 4,
    languages: ['Hindi', 'English'],
    fee: 500,
    followUpWindowDays: 0,
    registrationVerified: true,
    reviewCount: 4, // < 5 -> "New" on profile only
    clinicId: 'clinic-hk',
    timings: 'Mon-Sun 10:30-13:30, 17:00-20:00',
    gender: 'Female',
    bio: '',
    initials: 'PD',
    weeklySchedule: makeSchedule(20, ALL_7_DAYS, {}, [MORNING_1030, EVENING_1700]),
  },
];

export function buildDoctorsSeed(): DoctorProfile[] {
  const clinicMap = new Map(SOUTH_DELHI_CLINICS_SEED.map((c) => [c.id, c]));
  return RAW_DOCTORS.map((doc, idx) => {
    const clinic = clinicMap.get(doc.clinicId)!;
    const tint = SPECIALTY_TINTS[doc.specialty] || { bg: '#DDF3F0', fg: '#0F6B72' };
    const regNum = `DMC/${19000 + idx * 137}`;
    const reviewedDate = '15 Oct 2026';
    return {
      id: doc.id,
      name: doc.name,
      specialty: doc.specialty,
      clinicalSpecialty: doc.clinicalSpecialty,
      degrees: doc.degrees,
      degreesShort: doc.degreesShort,
      expertise: doc.expertise,
      memberships: doc.memberships,
      experienceYears: doc.experienceYears,
      languages: doc.languages,
      fee: doc.fee,
      followUpWindowDays: doc.followUpWindowDays,
      registrationVerified: doc.registrationVerified,
      publicationStatus: doc.registrationVerified ? 'published' : 'verification_pending',
      ratingAverage: doc.ratingAverage,
      reviewCount: doc.reviewCount,
      reviewSubRatings: doc.reviewSubRatings,
      clinicId: clinic.id,
      clinicName: clinic.name,
      locality: clinic.locality,
      address: clinic.address,
      metro: clinic.metro,
      pincode: clinic.pincode,
      timings: doc.timings,
      gender: doc.gender,
      bio: doc.bio,
      paymentOptions: { online: true, payAtClinic: true },
      registrationDetails: doc.registrationVerified
        ? {
            councilName:
              doc.clinicalSpecialty === 'Dietitian'
                ? 'Indian Dietetic Association'
                : 'Delhi Medical Council',
            registrationNumber: regNum,
            dateChecked: '14 Oct 2026',
            signedConsentFileName: `consent_${doc.id}.pdf`,
            reviewedOnDate: reviewedDate,
          }
        : undefined,
      verificationChecklist: {
        councilAndRegEntered: doc.registrationVerified,
        registrationDateChecked: doc.registrationVerified,
        identityChecked: doc.registrationVerified,
        signedConsentAttached: doc.registrationVerified,
        photoConsentRecorded: doc.registrationVerified,
        profileReviewedChecked: doc.registrationVerified,
      },
      initials: doc.initials,
      avatarBg: tint.bg,
      avatarText: tint.fg,
      slotBannerId: CLINIC_BANNER_MAP[clinic.id] || 'avatar_bg_1',
      bookedTodayPreset: doc.bookedTodayPreset,
      isDemo: true,
      weeklySchedule: doc.weeklySchedule,
      leaveDates: (doc.leaveOffsetDays || []).map((offset) => getRelativeISODate(offset)),
    };
  });
}

const SAMPLE_REVIEW_NAMES = [
  'Ananya S.', 'Rohan M.', 'Meera K.', 'Saurabh G.', 'Pooja V.',
  'Karan D.', 'Neha B.', 'Vikram R.', 'Shreya P.', 'Deepak T.',
];

const SAMPLE_REVIEW_TEXTS = [
  'Listened patiently to all symptoms and explained the plan in simple steps.',
  'Clear guidance on what blood tests were actually needed and what could wait.',
  'Helpful follow-up notes and comfortable clinic desk check-in.',
  'Took time to walk through my previous reports line by line without rushing.',
  'Practical advice that was easy to follow at home.',
  'Calm and thorough consultation, clinic staff was courteous.',
];

export function buildDoctorReviewsSeed(): ReviewRecord[] {
  const reviews: ReviewRecord[] = [];
  let revIdx = 1;
  for (const doc of RAW_DOCTORS) {
    const visibleReviews = Math.min(doc.reviewCount, 6);
    for (let i = 0; i < visibleReviews; i++) {
      const cust = SAMPLE_REVIEW_NAMES[(revIdx + i) % SAMPLE_REVIEW_NAMES.length];
      const text = SAMPLE_REVIEW_TEXTS[(revIdx + i) % SAMPLE_REVIEW_TEXTS.length];
      const created = new Date(Date.now() - (i * 9 + revIdx) * 86400000).toISOString().slice(0, 10);
      const isFlaggedSample = doc.id === 'd1' && i === 1;
      const isSecondFlaggedSample = doc.id === 'd5' && i === 0;
      reviews.push({
        id: `drev-${doc.id}-${i + 1}`,
        targetId: doc.id,
        targetType: 'doctor',
        targetName: doc.name,
        rating: doc.ratingAverage ? Math.min(5, Math.max(4, Math.round(doc.ratingAverage))) : 5,
        text: isFlaggedSample
          ? 'Reception waiting area felt busy during evening hours, though doctor answered questions.'
          : text,
        customerName: cust,
        createdAt: created,
        verified: true,
        subRatings: doc.reviewSubRatings,
        reported: isFlaggedSample || isSecondFlaggedSample || undefined,
        reportReason: isFlaggedSample
          ? 'Clinic requested review of waiting room remark'
          : isSecondFlaggedSample
          ? 'Flagged for tone verification'
          : undefined,
        doctorReply: i === 0 ? 'Thank you for visiting. Wishing you steady recovery.' : undefined,
      });
    }
    revIdx += 3;
  }
  reviews.unshift({
    id: 'drev-d2-rahul-0942',
    targetId: 'd2',
    targetType: 'doctor',
    targetName: 'Dr. Siddharth Kulkarni',
    appointmentId: 'APT-0942',
    rating: 5,
    text: 'Listened patiently to my reports and explained what tests could wait 3 months.',
    customerName: 'Rahul Sharma',
    createdAt: '2026-09-12',
    verified: true,
    wouldRecommend: true,
    subRatings: { listening: 5, clarity: 5, punctuality: 4, clinic: 5 },
    doctorReply: 'Glad the heart checkup felt clear, Rahul. Keep tracking blood pressure twice a week.',
  });
  return reviews;
}

export function buildContentSeed(): ContentEntry[] {
  const videos: ContentEntry[] = SATHI_LIBRARY_VIDEOS.map((v) => ({
    id: v.id,
    kind: 'video',
    titleEn: v.titleEn,
    titleHi: v.titleHi,
    duration: v.duration,
    topic: v.topic,
    isDemo: true,
  }));

  const articles: ContentEntry[] = SATHI_LIBRARY_ARTICLES.map((a) => ({
    id: a.id,
    kind: 'article',
    titleEn: a.titleEn,
    titleHi: a.titleHi,
    readTimeEn: a.readTimeEn,
    readTimeHi: a.readTimeHi,
    topic: a.topic,
    isDemo: true,
  }));

  const faqs: ContentEntry[] = FAQS_DATA.map((f) => ({
    id: f.id,
    kind: 'faq',
    titleEn: f.qEn,
    titleHi: f.qHi,
    bodyEn: f.aEn,
    bodyHi: f.aHi,
    category: f.category,
    contexts: f.contexts,
  }));

  return [...videos, ...articles, ...faqs];
}

export function buildInitialVisitSummariesSeed(): VisitSummary[] {
  return [
    {
      id: 'VS-0942',
      appointmentId: 'APT-0942',
      doctorId: 'd2',
      doctorName: 'Dr. Siddharth Kulkarni',
      clinicName: 'Gulmohar Health Clinic',
      patientName: 'Rahul Sharma',
      visitDateISO: '2026-09-12',
      clinicalNotes:
        'Routine heart checkup. Blood pressure recorded at 124/82 mmHg with normal heart sounds. Discussed lifestyle steps. Advised repeat fasting sugar and lipid panel in 3 months.',
      diagnosisSummary: 'Routine preventive heart review',
      advisedTests: [
        { id: 'T009', name: 'HbA1c (Glycated Hemoglobin)', price: 399, reportHours: 12, fasting: 'No fasting required' },
        { id: 'T016', name: 'Lipid Profile', price: 699, reportHours: 12, fasting: '10-12 hours fasting required' },
      ],
      prescribedMedications: [],
      followUpInDays: 90,
      followUpNotes: 'Repeat HbA1c and Lipid Profile after 3 months.',
      sharedRecordIds: ['rec-1'],
      createdAt: '2026-09-12T11:30:00.000Z',
      updatedAt: '2026-09-12T11:30:00.000Z',
    },
    {
      id: 'VS-0918',
      appointmentId: 'APT-0918',
      doctorId: 'd3',
      doctorName: 'Dr. Meenakshi Iyer',
      clinicName: 'Gulmohar Health Clinic',
      patientName: 'Rahul Sharma',
      visitDateISO: '2026-10-18',
      clinicalNotes:
        'Reviewed thyroid levels and energy fatigue for Rahul. Continue morning thyroid tablet on an empty stomach and add short-term iron support for 30 days.',
      diagnosisSummary: 'Thyroid and iron support follow-up',
      prescriptionFileName: 'Rx_Dr_Meenakshi_Iyer_Oct.pdf',
      prescriptionDate: '18 Oct 2026',
      advisedTests: [],
      prescribedMedications: [
        {
          name: 'Thyronorm 50 mcg',
          dosage: '1 tablet',
          frequency: 'Once daily before breakfast',
          duration: '60 days',
        },
        {
          name: 'Ferrous Ascorbate + Folic Acid',
          dosage: '1 tablet',
          frequency: 'Once daily after lunch',
          duration: '30 days',
        },
      ],
      followUpInDays: 14,
      followUpNotes: 'Check energy levels and morning heart rate after 2 weeks.',
      sharedRecordIds: ['rec-2'],
      createdAt: '2026-10-18T18:10:00.000Z',
      updatedAt: '2026-10-18T18:10:00.000Z',
    },
    {
      id: 'VS-0875',
      appointmentId: 'APT-0875',
      doctorId: 'd5',
      doctorName: 'Dr. Anirudh Chatterjee',
      clinicName: 'Saket City Care Centre',
      patientName: 'Rahul Sharma',
      visitDateISO: '2026-08-04',
      clinicalNotes:
        'Evaluated fasting glucose borderline reading. Recommended daily 30-minute walk after dinner and a clean baseline HbA1c and fasting blood glucose panel.',
      diagnosisSummary: 'Baseline blood sugar evaluation',
      advisedTests: [
        { id: 'T008', name: 'Fasting Blood Glucose', price: 149, reportHours: 6, fasting: '8-10 hours fasting required' },
        { id: 'T009', name: 'HbA1c (Glycated Hemoglobin)', price: 399, reportHours: 12, fasting: 'No fasting required' },
      ],
      prescribedMedications: [],
      sharedRecordIds: [],
      createdAt: '2026-08-04T15:00:00.000Z',
      updatedAt: '2026-08-04T15:00:00.000Z',
    },
  ];
}

export function buildInitialAppointmentsSeed(): AppointmentRecord[] {
  const nowMs = Date.now();
  const soonDate = new Date(nowMs + 50 * 60 * 1000);
  const soonDateISO = toLocalISOString(soonDate).slice(0, 10);
  const soonTimeLabel = formatDisplaySlotTime(soonDate);
  const soonHuman = `${formatHumanDate(soonDate)}, ${soonTimeLabel}`;

  const tomorrowDate = new Date(nowMs + 24 * 3600 * 1000);
  tomorrowDate.setHours(10, 0, 0, 0);
  const tomorrowISO = toLocalISOString(tomorrowDate).slice(0, 10);
  const tomorrowHuman = `${formatHumanDate(tomorrowDate)}, 10:00 AM`;

  const nowISO = new Date(nowMs).toISOString();

  return [
    // Upcoming 1: Paid online (within 48h, > 2h cutoff so reschedule & cancel are free)
    {
      id: 'APT-3001',
      doctorId: 'd1',
      doctorName: 'Dr. Kavita Nair',
      specialty: 'General Physician',
      clinicId: 'clinic-gp',
      clinic: 'Gulmohar Health Clinic',
      address: 'A-12, Green Park Main, New Delhi 110016',
      slotId: `d1_${tomorrowISO}_1000`,
      slot: `${formatHumanDate(tomorrowDate)} • 10:00 AM`,
      dateISO: tomorrowISO,
      scheduledAtISO: `${tomorrowISO}T10:00:00`,
      patientName: 'Rahul Sharma',
      memberId: 'Rahul Sharma',
      fee: 700,
      walletApplied: 0,
      payableAmount: 700,
      date: tomorrowHuman,
      status: 'confirmed',
      lifecycleState: 'confirmed',
      paymentState: 'paid',
      paymentMode: 'online',
      paymentMethod: 'upi',
      paymentId: 'PAY-APT-3001',
      checkInToken: 'CHK-3001',
      briefId: 'BRF-3001',
      sharedReports: [
        { id: 'rec-1', title: 'Full Body Checkup', date: '20 Sep 2026' },
      ],
      createdAt: nowISO,
      updatedAt: nowISO,
      isDemo: true,
    },
    // Upcoming 2: Pay-at-clinic within 2 hours (eligible for "Still coming?", check-in, and shows calm clinic delay line)
    {
      id: 'APT-3002',
      doctorId: 'd8',
      doctorName: 'Dr. Nidhi Saxena',
      specialty: 'General Physician',
      clinicId: 'clinic-sk',
      clinic: 'Saket City Care Centre',
      address: 'B-9, Saket District Centre, New Delhi 110017',
      slot: `Today • ${soonTimeLabel}`,
      dateISO: soonDateISO,
      scheduledAtISO: toLocalISOString(soonDate),
      patientName: 'Rahul Sharma',
      memberId: 'Rahul Sharma',
      fee: 500,
      walletApplied: 0,
      payableAmount: 500,
      date: soonHuman,
      status: 'confirmed',
      lifecycleState: 'confirmed',
      paymentState: 'pay_at_clinic',
      paymentMode: 'pay_at_clinic',
      paymentMethod: 'pay_at_clinic',
      checkInToken: 'CHK-3002',
      briefId: 'BRF-3002',
      clinicDelayMinutes: 10,
      stillComingPromptSentAtISO: nowISO,
      sharedReports: [],
      createdAt: nowISO,
      updatedAt: nowISO,
      isDemo: true,
    },
    // Completed 1: Already rated
    {
      id: 'APT-0942',
      doctorId: 'd2',
      doctorName: 'Dr. Siddharth Kulkarni',
      specialty: 'Heart',
      clinicId: 'clinic-gp',
      clinic: 'Gulmohar Health Clinic',
      address: 'A-12, Green Park Main, New Delhi 110016',
      slot: '12 Sep 2026 • 11:00 AM',
      dateISO: '2026-09-12',
      scheduledAtISO: '2026-09-12T11:00:00',
      patientName: 'Rahul Sharma',
      memberId: 'Rahul Sharma',
      fee: 1200,
      payableAmount: 1200,
      date: '12 Sep 2026',
      status: 'completed',
      lifecycleState: 'completed',
      paymentState: 'paid',
      paymentMode: 'online',
      paymentMethod: 'upi',
      paymentId: 'PAY-APT-0942',
      checkInToken: 'CHK-0942',
      visitSummaryId: 'VS-0942',
      ratedReviewId: 'drev-d2-rahul-0942',
      notes:
        'Routine heart checkup. Blood pressure recorded at 124/82 mmHg with normal heart sounds. Discussed lifestyle steps. Advised repeat fasting sugar and lipid panel in 3 months.',
      testsAdvised: [
        { id: 'T009', name: 'HbA1c (Glycated Hemoglobin)', price: 399, reportHours: 12, fasting: 'No fasting required' },
        { id: 'T016', name: 'Lipid Profile', price: 699, reportHours: 12, fasting: '10-12 hours fasting required' },
      ],
      sharedReports: [{ id: 'rec-1', title: 'Full Body Checkup', date: '20 Sep 2026' }],
      createdAt: '2026-09-12T10:30:00.000Z',
      updatedAt: '2026-09-12T11:30:00.000Z',
      isDemo: true,
    },
    // Completed 2: Waiting for a rating (has Rx file, meds, follow-up; no advised tests)
    {
      id: 'APT-0918',
      doctorId: 'd3',
      doctorName: 'Dr. Meenakshi Iyer',
      specialty: "Women's Health",
      clinicId: 'clinic-gp',
      clinic: 'Gulmohar Health Clinic',
      address: 'A-12, Green Park Main, New Delhi 110016',
      slot: '18 Oct 2026 • 5:30 PM',
      dateISO: '2026-10-18',
      scheduledAtISO: '2026-10-18T17:30:00',
      patientName: 'Rahul Sharma',
      memberId: 'Rahul Sharma',
      fee: 1000,
      payableAmount: 1000,
      date: '18 Oct 2026',
      status: 'completed',
      lifecycleState: 'completed',
      paymentState: 'paid',
      paymentMode: 'online',
      paymentMethod: 'card',
      paymentId: 'PAY-APT-0918',
      checkInToken: 'CHK-0918',
      visitSummaryId: 'VS-0918',
      notes:
        'Reviewed thyroid levels and energy fatigue for Rahul. Continue morning thyroid tablet on an empty stomach and add short-term iron support for 30 days.',
      sharedReports: [{ id: 'rec-2', title: 'Thyroid Profile', date: '14 Aug 2026' }],
      createdAt: '2026-10-18T17:00:00.000Z',
      updatedAt: '2026-10-18T18:10:00.000Z',
      isDemo: true,
    },
    // Completed 3: Waiting for a rating (has advised tests only)
    {
      id: 'APT-0875',
      doctorId: 'd5',
      doctorName: 'Dr. Anirudh Chatterjee',
      specialty: 'Diabetes and Hormones',
      clinicId: 'clinic-sk',
      clinic: 'Saket City Care Centre',
      address: 'B-9, Saket District Centre, New Delhi 110017',
      slot: '4 Aug 2026 • 2:20 PM',
      dateISO: '2026-08-04',
      scheduledAtISO: '2026-08-04T14:20:00',
      patientName: 'Rahul Sharma',
      memberId: 'Rahul Sharma',
      fee: 1100,
      payableAmount: 1100,
      date: '4 Aug 2026',
      status: 'completed',
      lifecycleState: 'completed',
      paymentState: 'paid',
      paymentMode: 'pay_at_clinic',
      paymentMethod: 'cash',
      paymentId: 'PAY-APT-0875',
      checkInToken: 'CHK-0875',
      visitSummaryId: 'VS-0875',
      notes:
        'Evaluated fasting glucose borderline reading. Recommended daily 30-minute walk after dinner and a clean baseline HbA1c and fasting blood glucose panel.',
      testsAdvised: [
        { id: 'T008', name: 'Fasting Blood Glucose', price: 149, reportHours: 6, fasting: '8-10 hours fasting required' },
        { id: 'T009', name: 'HbA1c (Glycated Hemoglobin)', price: 399, reportHours: 12, fasting: 'No fasting required' },
      ],
      sharedReports: [],
      createdAt: '2026-08-04T14:00:00.000Z',
      updatedAt: '2026-08-04T15:00:00.000Z',
      isDemo: true,
    },
  ];
}

export function buildInitialBriefsSeed(): PreVisitBrief[] {
  const nowISO = new Date().toISOString();
  return [
    {
      id: 'BRF-3001',
      appointmentId: 'APT-3001',
      doctorId: 'd1',
      memberId: 'Rahul Sharma',
      patientName: 'Rahul Sharma',
      chiefComplaint: 'Report discussion and tiredness over the past week',
      symptoms: ['Mild fatigue', 'Dry throat'],
      durationText: '3 to 7 days',
      medications: ['Vitamin D3 once weekly'],
      allergies: ['None known'],
      sharedRecordIds: ['rec-1'],
      notesForDoctor: 'Would like guidance on borderline lipid numbers in my recent report.',
      createdAt: nowISO,
      updatedAt: nowISO,
    },
    {
      id: 'BRF-3002',
      appointmentId: 'APT-3002',
      doctorId: 'd8',
      memberId: 'Rahul Sharma',
      patientName: 'Rahul Sharma',
      chiefComplaint: 'Morning blood pressure check and seasonal cough',
      symptoms: ['Cough', 'Headache'],
      durationText: '1 to 2 days',
      medications: [],
      allergies: [],
      sharedRecordIds: [],
      notesForDoctor: 'Home BP monitor read 136/86 twice this morning.',
      createdAt: nowISO,
      updatedAt: nowISO,
    },
  ];
}

export function buildInitialPaymentsSeed(): PaymentRecord[] {
  const nowISO = new Date().toISOString();
  return [
    {
      id: 'PAY-APT-3001',
      idempotencyKey: 'seed_pay_apt_3001',
      referenceType: 'doctor_appointment',
      referenceId: 'APT-3001',
      amount: 700,
      currency: 'INR',
      method: 'upi',
      status: 'succeeded',
      gatewayMode: 'test',
      gatewayTransactionId: 'TXN-SEED-3001',
      refundedAmount: 0,
      refunds: [],
      metadata: { doctorId: 'd1', patientName: 'Rahul Sharma' },
      createdAt: nowISO,
      updatedAt: nowISO,
    },
    {
      id: 'PAY-APT-0942',
      idempotencyKey: 'seed_pay_apt_0942',
      referenceType: 'doctor_appointment',
      referenceId: 'APT-0942',
      amount: 1200,
      currency: 'INR',
      method: 'upi',
      status: 'succeeded',
      gatewayMode: 'test',
      gatewayTransactionId: 'TXN-SEED-0942',
      refundedAmount: 0,
      refunds: [],
      metadata: { doctorId: 'd2', patientName: 'Rahul Sharma' },
      createdAt: '2026-09-12T10:30:00.000Z',
      updatedAt: '2026-09-12T10:30:00.000Z',
    },
    {
      id: 'PAY-APT-0918',
      idempotencyKey: 'seed_pay_apt_0918',
      referenceType: 'doctor_appointment',
      referenceId: 'APT-0918',
      amount: 1000,
      currency: 'INR',
      method: 'card',
      status: 'succeeded',
      gatewayMode: 'test',
      gatewayTransactionId: 'TXN-SEED-0918',
      refundedAmount: 0,
      refunds: [],
      metadata: { doctorId: 'd3', patientName: 'Rahul Sharma' },
      createdAt: '2026-10-18T17:00:00.000Z',
      updatedAt: '2026-10-18T17:00:00.000Z',
    },
    {
      id: 'PAY-APT-0875',
      idempotencyKey: 'seed_pay_apt_0875',
      referenceType: 'doctor_appointment',
      referenceId: 'APT-0875',
      amount: 1100,
      currency: 'INR',
      method: 'cash',
      status: 'succeeded',
      gatewayMode: 'test',
      gatewayTransactionId: 'TXN-SEED-0875',
      refundedAmount: 0,
      refunds: [],
      metadata: { doctorId: 'd5', patientName: 'Rahul Sharma' },
      createdAt: '2026-08-04T14:00:00.000Z',
      updatedAt: '2026-08-04T14:00:00.000Z',
    },
  ];
}

export function buildInitialNotificationsSeed(): PersistedNotification[] {
  const nowISO = new Date().toISOString();
  return [
    {
      id: 'notif-still-coming-3002',
      type: 'reminder',
      titleEn: 'Still coming?',
      titleHi: 'क्या आप आ रहे हैं?', // needs translator review
      bodyEn:
        'Your pay-at-clinic visit with Dr. Nidhi Saxena at Saket City Care Centre is coming up soon. Confirm so your slot stays ready.',
      bodyHi:
        'साकेत सिटी केयर सेंटर में डॉ. निधि सक्सेना के साथ आपकी क्लिनिक पर भुगतान वाली अपॉइंटमेंट जल्द है। स्लॉट पक्का रखने के लिए पुष्टि करें।', // needs translator review
      timeEn: 'Just now',
      timeHi: 'अभी', // needs translator review
      createdAtISO: nowISO,
      appointmentId: 'APT-3002',
      reminderType: 'still_coming_2h',
      actionType: 'still_coming_prompt',
      read: false,
    },
    {
      id: 'notif-report-ready-rec-1',
      type: 'report_ready',
      titleEn: 'Your report is ready',
      titleHi: 'आपकी रिपोर्ट तैयार है', // needs translator review
      bodyEn: 'Your report is ready. Want a doctor to go through it?',
      bodyHi: 'आपकी रिपोर्ट तैयार है। क्या आप चाहेंगे कि डॉक्टर इसे समझें?', // needs translator review
      timeEn: '12m ago',
      timeHi: '12 मिनट पहले', // needs translator review
      createdAtISO: nowISO,
      recordId: 'rec-1',
      actionType: 'discuss_report',
      read: false,
    },
    {
      id: 'notif-rx-9101',
      type: 'rx_tests_found',
      rxId: 'RX-9101',
      titleEn: 'Tests found',
      titleHi: 'जाँचें मिलीं',
      bodyEn: 'We found tests in prescription RX-9101. Tap to review and book.',
      bodyHi: 'पर्चा RX-9101 में जाँचें मिल गई हैं। समीक्षा व बुकिंग के लिए टैप करें।',
      timeEn: '25m ago',
      timeHi: '25 मिनट पहले',
      read: false,
    },
    {
      id: 'notif-collector-imran',
      type: 'order_update',
      orderId: 'ORD-1042',
      titleEn: 'Collector on the way',
      titleHi: 'कलेक्टर रास्ते में हैं',
      bodyEn: 'Imran is on the way for your morning home collection. Tap to track order ORD-1042.',
      bodyHi: 'इमरान आपके होम कलेक्शन के लिए रास्ते में हैं। ऑर्डर ORD-1042 ट्रैक करने के लिए टैप करें।',
      timeEn: '1h ago',
      timeHi: '1 घंटा पहले',
      read: false,
    },
    {
      id: 'notif-fasting',
      type: 'reminder',
      titleEn: 'Fasting Reminder',
      titleHi: 'फास्टिंग रिमाइंडर',
      bodyEn: 'Remember to start overnight 10-12 hour fasting after 9:00 PM tonight. Plain water is permitted.',
      bodyHi: 'आज रात 9:00 बजे के बाद 10-12 घंटे का उपवास शुरू करें। केवल सादा पानी पी सकते हैं।',
      timeEn: '3h ago',
      timeHi: '3 घंटे पहले',
      read: true,
    },
  ];
}
