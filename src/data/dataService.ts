import catalogueData from './srotas_catalogue.json';
import demoDataRaw from './srotas_demo_data.json';
import hiNamesData from './hi_names.json';
import { SROTAS_CONFIG } from '../config/features';
import { repositories, srotasServices } from '../services';
import type { Clinic, DoctorProfile } from '../services/types';

interface HiNamesSchema {
  specialties: Record<string, string>;
}

const hiNames = hiNamesData as unknown as HiNamesSchema;

export interface TestParameter {
  name: string;
  type: 'Measured' | 'Calculated';
  group?: string;
}

export interface TestItem {
  id: string;
  tile: string;
  category: string;
  name: string;
  alsoKnownAs: string[];
  sample: string;
  fasting: string;
  fastingLabel: string;
  instructions: string;
  testsCount: number | null;
  measuredCount: number | null;
  calculatedCount: number | null;
  countLabel: string | null;
  reportHours: number;
  reportLabel: string;
  concerns: string[];
  organs: string[];
  lifestyle: string[];
  labRuns: boolean;
  mrp: number;
  price: number;
  discountPct: number;
  status: string;
  partnerNeeded: 'imaging' | 'genetics' | 'clinic' | null;
  homeCollection: boolean;
  popular: boolean;
  reviewNote: string | null;
  cardDescription?: string | null;
  allergyCard?: string;
  imageSlot?: string;
  parameters: TestParameter[];
  inPackageIds: string[];
}

export interface PackageIncludeItem {
  testId: string;
  name: string;
  testsCount: number;
  calculatedCount: number;
}

export interface PackagePricing {
  single: number;
  coupleTotal: number | null;
  couplePerPerson: number | null;
  familyTotal4: number | null;
}

export interface PackageEligibilityMetadata {
  forGender?: 'Male' | 'Female' | 'All' | string;
  minAge?: number | null;
  maxAge?: number | null;
  coupleOnly?: boolean;
  singlePatientOnly?: boolean;
  groupPricingEligible?: boolean;
}

export interface PackageEligibility {
  forGender: 'Male' | 'Female' | 'All';
  minAge: number | null;
  maxAge: number | null;
  isChildPackage: boolean;
  isChildUnder12: boolean;
  isSeniorPackage: boolean;
  coupleOnly: boolean;
  fixedMemberCount: number | null;
  singlePatientOnly: boolean;
  groupPricingEligible: boolean;
  reason: 'child' | 'men' | 'women' | 'senior' | 'couple' | 'none' | 'no_pricing';
}

export interface MemberProfileInput {
  name: string;
  dob?: string | null;
  gender?: string | null;
  relation?: string | null;
}

export interface MemberFitResult {
  fits: boolean;
  reason?: string;
}

export interface PackageItem {
  id: string;
  name: string;
  tile: string;
  fullBodyTier: string | null;
  gender: 'Male' | 'Female' | 'All' | string;
  ageBand: string;
  carePlan: 'Men Care' | 'Women Care' | 'Elderly Care' | 'Kids Care' | string | null;
  primaryConcern?: string;
  eligibility?: PackageEligibilityMetadata;
  concerns: string[];
  organs: string[];
  lifestyle: string[];
  season: string | null;
  whoFor: string;
  profilesCount: number;
  testsCount: number;
  measuredCount: number;
  calculatedCount: number;
  headlineLabel: string;
  subLabel: string;
  countLabel: string;
  fasting: string;
  reportHours: number;
  reportLabel: string;
  sampleTypes: string[];
  valueIfSeparate: number;
  mrp: number;
  price: number;
  discountPct: number;
  savingVsSeparate: number;
  pricing: PackagePricing;
  badges: string[];
  popular: boolean;
  homeCollection: boolean;
  partnerItemIds: string[];
  status: string;
  priceCheck: string;
  cardDescription?: string | null;
  imageSlot?: string;
  includes: PackageIncludeItem[];
  testIds: string[];
}

export interface TileConfig {
  id: 'blood' | 'specialized' | 'fullbody' | 'scans' | string;
  name: string;
  description?: string;
  internalNote?: string;
  categories: string[];
}

export interface FilterChipRule {
  chip: string;
  rule: string;
}

export interface DestinationFeaturedPackage {
  name: string;
  price: number;
  mrp: number;
}

export interface DestinationItem {
  title: string;
  slug: string;
  intro: string;
  cardDescription?: string | null;
  internalStartingPrice?: number | null;
  rowTitle?: string;
  accentWord?: string;
  activeMonths?: number[];
  cardType?: 'destination' | 'organ' | 'scan' | string;
  featuredPackageId?: string | null;
  featured?: DestinationFeaturedPackage | null;
  imageSlot: string;
  minItemsToGoLive: number;
  liveTestIds: string[];
  livePackageIds: string[];
  live: boolean;
  cardLabel?: string;
  opens?: string;
  cardButton?: string;
}

export interface HomeSection {
  axis: string;
  title: string;
  displayTitle?: string;
  subtitle?: string;
  rowLabel?: string;
  internalLabel?: string;
  internalNote?: string;
  rule?: string;
  placement?: {
    home: boolean;
    landingPages: boolean;
  };
  minLiveDestinations: number;
  showOnHome?: boolean;
  showsOnHome: boolean;
  destinations: DestinationItem[];
}

export interface ResolvedDestination extends DestinationItem {
  axis: string;
  liveTests: TestItem[];
  livePackages: PackageItem[];
  totalLiveCount: number;
}

export interface ResolvedHomeSection extends HomeSection {
  liveDestinations: ResolvedDestination[];
}

export interface CatalogueGroup {
  id: string;
  name: string;
  categories: string[];
}

export interface CatalogueMeta {
  version: string;
  currency: string;
  demoData: boolean;
  demoNote: string;
  promo?: {
    maxRealPackageDiscountPct: number;
    rule?: string;
  };
  pricing: {
    coupleDiscount: number;
    familyDiscount4: number;
    collectionFeeRule: string;
  };
  language: {
    default: string;
    supported: string[];
    rule: string;
  };
}

export interface ServiceItem {
  section?: string;
  service?: string;
  status?: string;
  srotasStatus?: string;
  note?: string;
}

export interface CardSystemRule {
  show: string[];
  hide: string[];
}

export interface CatalogueData {
  meta: CatalogueMeta;
  rules: string[];
  tiles: TileConfig[];
  filterChips: {
    popularPackages: FilterChipRule[];
    searchPlaceholders: string[];
  };
  homeSections: HomeSection[];
  tests: TestItem[];
  packages: PackageItem[];
  services: ServiceItem[];
  cardSystem?: Record<string, unknown>;
  homeLayout?: {
    order: string[];
    removeFromHome: string[];
  };
  benchmarks?: unknown;
}

export interface DoctorItem {
  id: string;
  name: string;
  specialty: string;
  clinicalSpecialty: string;
  degrees: string;
  experience_years: number;
  languages: string[];
  fee: number;
  followUpWindowDays: number;
  registrationVerified: boolean;
  ratingAverage?: number;
  reviewCount: number;
  clinic: string;
  locality: string;
  address: string;
  metro: string;
  timings: string;
  gender: 'Male' | 'Female';
  clinicId?: string;
  initials?: string;
  avatarBg?: string;
  avatarText?: string;
  slotBannerId?: string;
  isDemo?: boolean;
  bio?: string;
}

function toDoctorItem(profile: DoctorProfile): DoctorItem {
  return {
    id: profile.id,
    name: profile.name,
    specialty: profile.specialty,
    clinicalSpecialty: profile.clinicalSpecialty,
    degrees: profile.degrees,
    experience_years: profile.experienceYears,
    languages: profile.languages,
    fee: profile.fee,
    followUpWindowDays: profile.followUpWindowDays,
    registrationVerified: profile.registrationVerified,
    ratingAverage: profile.reviewCount >= 5 ? profile.ratingAverage : undefined,
    reviewCount: profile.reviewCount,
    clinic: profile.clinicName,
    locality: profile.locality,
    address: profile.address,
    metro: profile.metro,
    timings: profile.timings,
    gender: profile.gender,
    clinicId: profile.clinicId,
    initials: profile.initials,
    avatarBg: profile.avatarBg,
    avatarText: profile.avatarText,
    slotBannerId: profile.slotBannerId,
    isDemo: profile.isDemo,
    bio: profile.bio,
  };
}

export interface LabItem {
  id: string;
  name: string;
  accreditation: string;
  certId?: string;
  validUntil?: string;
  report_time_hours: number;
  home_collection: boolean;
}

export interface VerifiedReviewItem {
  id: string;
  targetId?: string;
  targetType?: 'package' | 'test';
  targetName?: string;
  rating: number;
  text: string;
  customerName: string;
  createdAt: string;
  verified: boolean;
  isPilotTestimonial?: boolean;
  tags?: string[];
  srotasReply?: string;
}

export interface LabAccreditationInfo {
  labName: string;
  accreditation: string;
  certId: string;
  validUntil: string;
}

export interface CustomPackageQuote {
  tests: TestItem[];
  count: number;
  minTests: number;
  isReady: boolean;
  mrpTotal: number;
  baseTotal: number;
  discountPct: number;
  extraBundleDiscount: number;
  finalPrice: number;
  totalSaving: number;
  maxReportHours: number;
  strictestFasting: string;
}

export interface CampaignDefinition {
  slug: string;
  badgeEn: string;
  badgeHi: string;
  titleEn: string;
  titleHi: string;
  introEn: string;
  introHi: string;
  imageSlot: string;
  icon: 'vitamins' | 'heart' | 'shield' | 'flask' | 'diabetes';
  packages: PackageItem[];
  tests: TestItem[];
  faqsEn: Array<{ q: string; a: string }>;
  faqsHi: Array<{ q: string; a: string }>;
}

export interface CollectionCentre {
  id: string;
  name: string;
  address: string;
  metro: string;
  hours: string;
  free_pickup: boolean;
}

export interface FamilyMember {
  name: string;
  relation: string;
  dob: string;
  gender?: string;
}

export interface DemoUser {
  name: string;
  dob: string;
  gender: string;
  pincode: string;
  family: FamilyMember[];
}

export interface DemoOrder {
  id: string;
  type: string;
  collectionMode?: 'home' | 'lab';
  collectionFee?: number;
  subtotal?: number;
  total?: number;
  selectedCentre?: string;
  centreAddress?: string;
  centreHours?: string;
  centrePhone?: string;
  address?: string;
  labName?: string;
  otp?: string;
  date?: string;
  arrivalWindow?: string;
  reportExpectedTime?: string;
  reportId?: string;
  prescriptionId?: string;
  exception?: 'none' | 'delay' | 'fresh_sample' | 'cancelled';
  delayWindow?: string;
  freshSampleReason?: string;
  createdAt?: number;
  stepTimes?: {
    booked?: string;
    assigned?: string;
    collected?: string;
    at_lab?: string;
    testing?: string;
    ready?: string;
  };
  patient: string;
  items: string[];
  slot: string;
  status: string;
  timeline: string[];
  collector?: {
    name: string;
    phone: string;
  };
}

export interface LabReportValue {
  test: string;
  value: number;
  unit: string;
  range_low: number;
  range_high: number;
  status: 'above' | 'below' | 'in';
}

export interface DemoReport {
  patient: string;
  date: string;
  lab: string;
  values: LabReportValue[];
  history_hba1c: Array<{ date: string; value: number }>;
  disclaimer: string;
}

export interface DemoData {
  _note: string;
  city: string;
  serviceable_pincodes: string[];
  labs: LabItem[];
  collection_centres: CollectionCentre[];
  slots_home_collection: string[];
  doctors: DoctorItem[];
  sample_slots_clinic: string[];
  demo_user: DemoUser;
  demo_order: DemoOrder;
  demo_report: DemoReport;
}

const catalogue = catalogueData as unknown as CatalogueData;
const demoData = demoDataRaw as unknown as DemoData;

/**
 * Single switchable demo pricing flag from srotas_catalogue.json meta.demoData.
 * Replace placeholder prices/labRuns cleanly when integrating live partner rate cards.
 * Never display the word "demo" to users in the catalogue UI.
 */
export const IS_DEMO_CATALOGUE = Boolean(catalogue.meta?.demoData);

// =========================================================================
// PURE HINDI LOCALIZATION MAPS (UI labels, categories, concerns, organs,
// lifestyle, care plans, seasons, tiers, scans — test & package proper names
// stay English medical terms per meta.language.rule).
// =========================================================================

const HI_TILES: Record<string, { name: string; description: string }> = {
  blood: {
    name: 'ब्लड टेस्ट',
    description: 'प्रमुख रक्त जाँच, स्वास्थ्य श्रेणी, चिंता और जीवनशैली के अनुसार जाँचें',
  },
  specialized: {
    name: 'विशेष जाँचें',
    description: 'हार्मोन, एलर्जी, कैंसर मार्कर, जोड़, संक्रमण स्क्रीनिंग, DNA और प्रजनन जाँचें',
  },
  fullbody: {
    name: 'फुल बॉडी चेकअप',
    description: 'बुनियादी से लेकर संपूर्ण स्वास्थ्य स्तर, वरिष्ठ देखभाल और आयु-आधारित पैकेज',
  },
  scans: {
    name: 'स्कैन और इमेजिंग',
    description: 'पार्टनर केंद्रों पर एक्स-रे, अल्ट्रासाउंड, सीटी, एमआरआई और हृदय-फेफड़ों की जाँच',
  },
};

const HI_HOME_SECTIONS: Record<string, string> = {
  'Health Concern': 'स्वास्थ्य चिंता के अनुसार चुनें',
  'Organ': 'अंग के अनुसार जाँच बुक करें',
  'Lifestyle': 'जीवनशैली से जुड़ी जाँचें',
  'Allergy Tests': 'एलर्जी जाँचें',
  'Food Intolerance': 'फूड इंटॉलरेंस',
  'Gender & Age - Male': 'जेंडर और आयु अनुसार पैकेज',
  'Gender & Age - Female': 'जेंडर और आयु अनुसार पैकेज',
  'Care Plans': 'आपके अनुकूल केयर प्लान',
  'Seasonal': 'स्वास्थ्य सतर्कता',
  'Full Body Tiers': 'फुल बॉडी चेकअप',
  'Scans': 'स्कैन और इमेजिंग',
};

const HI_CATEGORIES: Record<string, string> = {
  'Blood Count & Basics': 'ब्लड काउंट और बुनियादी जाँच',
  'Diabetes': 'डायबिटीज',
  'Thyroid': 'थायरॉयड',
  'Heart & Cholesterol': 'हृदय और कोलेस्ट्रॉल',
  'Liver': 'लिवर',
  'Kidney & Urine': 'किडनी और मूत्र',
  'Vitamins & Minerals': 'विटामिन और खनिज',
  'Fever & Infection': 'बुखार और संक्रमण',
  'Digestive & Stool': 'पाचन और मल जाँच',
  'Hormones': 'हार्मोन',
  'Allergy': 'एलर्जी',
  'Food Intolerance': 'फूड इंटॉलरेंस',
  'Cancer Markers': 'कैंसर मार्कर',
  'Joint & Autoimmune': 'जोड़ और ऑटोइम्यून',
  'Infection Screening (STD)': 'संक्रमण स्क्रीनिंग',
  'Cardiac & Coagulation': 'हृदय और क्लॉटिंग',
  'Hepatitis & Viral': 'हेपेटाइटिस और वायरल',
  'Trace Elements': 'सूक्ष्म तत्व',
  'Blood Disorders': 'रक्त विकार',
  'Pregnancy & Fertility': 'गर्भावस्था और प्रजनन',
  'X-Ray': 'एक्स-रे',
  'Ultrasound': 'अल्ट्रासाउंड',
  'CT Scan': 'सीटी स्कैन',
  'MRI Scan': 'एमआरआई स्कैन',
  'Heart & Lung Tests': 'हृदय और फेफड़ों की जाँच',
  'Bone & Breast Imaging': 'हड्डी और स्तन इमेजिंग',
  'PET-CT': 'पेट-सीटी स्कैन',
  'DNA & Genetics': 'डीएनए और आनुवंशिकी',
};

const HI_CONCERNS: Record<string, string> = {
  'Anaemia': 'एनीमिया',
  'Fever': 'बुखार',
  'Infections': 'संक्रमण',
  'Immunity': 'रोग प्रतिरोधक क्षमता',
  'Bone': 'हड्डियाँ',
  'Joints': 'जोड़ों की देखभाल',
  'Arthritis': 'जोड़ों का दर्द',
  'Diabetes': 'डायबिटीज',
  'Obesity': 'वज़न प्रबंधन',
  'PCOD': 'पीसीओडी देखभाल',
  'Hormones': 'हार्मोन संतुलन',
  'Thyroid': 'थायरॉयड',
  'Hair Fall': 'बाल झड़ना',
  'Fatigue': 'थकान और ऊर्जा',
  'Skin Care': 'त्वचा देखभाल',
  'Heart': 'हृदय',
  'Hypertension': 'रक्तचाप संतुलन',
  'Vitamins': 'विटामिन',
  'Digestion': 'पाचन',
  'Liver': 'लिवर',
  'Jaundice': 'पीलिया देखभाल',
  'STD': 'संक्रमण स्क्रीनिंग',
  'Hepatitis': 'हेपेटाइटिस',
  'Kidney': 'किडनी',
  'Acidity': 'एसिडिटी',
  'Infertility': 'प्रजनन स्वास्थ्य',
  'Pregnancy': 'गर्भावस्था',
  'Allergy': 'एलर्जी',
  'Cancer': 'कैंसर मार्कर',
  'Growth': 'विकास और पोषण',
  'Full body': 'फुल बॉडी', // needs translator review
};

const HI_ORGANS: Record<string, string> = {
  'Blood': 'रक्त',
  'Pancreas': 'अग्न्याशय',
  'Thyroid': 'थायरॉयड',
  'Heart': 'हृदय',
  'Liver': 'लिवर',
  'Bone': 'हड्डी',
  'Kidney': 'किडनी',
  'Stomach': 'पेट और पाचन',
  'Reproductive': 'प्रजनन अंग',
  'Lungs': 'फेफड़े',
  'Brain': 'मस्तिष्क और नसें',
};

const HI_LIFESTYLE: Record<string, string> = {
  'Low Iron Diet': 'कम आयरन वाला आहार',
  'Medicine Overuse': 'दवाइयों का अधिक उपयोग',
  'Smoking': 'धूम्रपान',
  'Eating Poorly': 'असंतुलित खानपान',
  'Junk Food': 'जंक फूड',
  'Zero Exercise': 'व्यायाम की कमी',
  'Stress': 'तनाव',
  'Anger': 'तनाव और चिड़चिड़ापन',
  'Sleeplessness': 'नींद की कमी',
  'Alcoholism': 'शराब का सेवन',
  'Heartburn': 'सीने में जलन',
  'Poor Nutrition': 'कमज़ोर पोषण',
};

const HI_CARE_PLANS: Record<string, string> = {
  'Men Care': 'पुरुष देखभाल',
  'Women Care': 'महिला देखभाल',
  'Elderly Care': 'वरिष्ठ जन देखभाल',
  'Kids Care': 'बच्चों की देखभाल',
};

const HI_SEASONS: Record<string, string> = {
  'Monsoon & Fever Season': 'मानसून और बुखार मौसम',
  'Winter': 'सर्दियों की देखभाल',
  'Summer': 'गर्मियों की देखभाल',
};

const HI_TIERS: Record<string, string> = {
  'Basic': 'बेसिक',
  'Essential': 'एसेंशियल',
  'Vital': 'वाइटल',
  'Advanced': 'एडवांस्ड',
  'Comprehensive': 'कॉम्प्रिहेंसिव',
  'Premium': 'प्रीमियम',
  'Life Maximiser': 'लाइफ मैक्सिमाइज़र',
  'Life Maximiser Plus': 'लाइफ मैक्सिमाइज़र प्लस',
  'Senior Care': 'वरिष्ठ जन केयर',
  'Corporate': 'कॉर्पोरेट वेलनेस',
};

const HI_FILTER_CHIPS: Record<string, string> = {
  'Popular': 'प्रमुख',
  'Full Body': 'फुल बॉडी',
  'Women': 'महिला',
  'Men': 'पुरुष',
  'Senior': 'वरिष्ठ जन',
  'Diabetes': 'डायबिटीज',
  'Thyroid': 'थायरॉयड',
  'Heart': 'हृदय',
  'Vitamins': 'विटामिन',
};

const HI_AGE_BANDS: Record<string, string> = {
  'All ages': 'सभी आयु वर्ग',
  '60+ yrs': '60+ वर्ष',
  'Up to 12 yrs': '12 वर्ष तक',
  '12-18 yrs': '12–18 वर्ष',
  '18-40 yrs': '18–40 वर्ष',
  '40-60 yrs': '40–60 वर्ष',
};

const HI_SAMPLES: Record<string, string> = {
  'Blood': 'रक्त',
  'Urine': 'मूत्र',
  'Stool': 'मल',
  'Semen': 'वीर्य',
  'Cervical swab': 'सर्विकल स्वैब',
  'Imaging': 'इमेजिंग',
  'Saliva': 'लार',
};

const HI_DESTINATION_TITLES: Record<string, string> = {
  // Gender & Age destinations
  'Boys up to 12 yrs': '12 वर्ष तक (लड़के)',
  'Girls up to 12 yrs': '12 वर्ष तक (लड़कियाँ)',
  'Up to 12 yrs (Male)': '12 वर्ष तक (लड़के)',
  '12-18 yrs (Male)': '12–18 वर्ष (पुरुष)',
  '18-40 yrs (Male)': '18–40 वर्ष (पुरुष)',
  '40-60 yrs (Male)': '40–60 वर्ष (पुरुष)',
  '60+ yrs (Male)': '60+ वर्ष (पुरुष)',
  'Up to 12 yrs (Female)': '12 वर्ष तक (लड़कियाँ)',
  '12-18 yrs (Female)': '12–18 वर्ष (महिला)',
  '18-40 yrs (Female)': '18–40 वर्ष (महिला)',
  '40-60 yrs (Female)': '40–60 वर्ष (महिला)',
  '60+ yrs (Female)': '60+ वर्ष (महिला)',
  // Allergy & Food Intolerance destinations
  'Insects': 'कीट और डंक',
  'Grass': 'घास पराग',
  'Moulds & Yeast': 'फफूंद और यीस्ट',
  'Veg & Non-Veg': 'वेज और नॉन-वेज',
  'Drugs': 'दवाइयाँ',
  'Pets': 'पालतू जानवर',
  'Dust & Mites': 'धूल और माइट्स',
  'Trees & Weeds': 'पेड़ और खरपतवार',
  'Total IgE': 'टोटल IgE',
  'Food Intolerance Test': 'Food Intolerance Test',
};

const HI_ALLERGY_CARD_LABELS: Record<string, string> = {
  insects: 'कीट और डंक',
  grass: 'घास पराग',
  moulds_yeast: 'फफूंद और यीस्ट',
  veg_non_veg: 'वेज और नॉन-वेज',
  drugs: 'दवाइयाँ',
  pets: 'पालतू जानवर',
  dust_mites: 'धूल और माइट्स',
  trees_weeds: 'पेड़ और खरपतवार',
  total_ige: 'टोटल IgE',
};

const HI_PARAM_GROUPS: Record<string, string> = {
  'Overall': 'सामान्य',
  'Cereals': 'अनाज',
  'Pulses & Legumes': 'दालें और फलियां',
  'Nuts & Seeds': 'मेवे और बीज',
  'Vegetables': 'सब्जियाँ',
  'Fruits': 'फल',
  'Spices': 'मसाले',
  'Dairy': 'डेयरी',
  'Others': 'अन्य',
  'Egg & Poultry': 'अंडा और पोल्ट्री',
  'Red Meat': 'रेड मीट',
  'Fish': 'मछली',
  'Shellfish': 'शेलफिश',
  'Dust & Mites': 'धूल और माइट्स',
  'Grass Pollen': 'घास पराग',
  'Moulds': 'फफूंद',
  'Yeasts': 'यीस्ट',
  'Pets & Animals': 'पालतू और जानवर',
  'Stings & Bites': 'डंक और काटने',
  'Common Medicines': 'सामान्य दवाइयाँ',
  'Foods tested (IgG)': 'जाँचे जाने वाले खाद्य पदार्थ (IgG)',
  'Weed Pollen': 'खरपतवार पराग',
  'Tree Pollen': 'पेड़ पराग',
};

const HI_REVIEW_NOTES: Record<string, { en: string | null; hi: string | null }> = {
  'Marker, not a diagnosis': {
    en: 'Marker test only — results are for screening support and should be interpreted alongside clinical evaluation by a doctor.',
    hi: 'यह केवल एक मार्कर जाँच है — यह किसी स्थिति का अंतिम निदान नहीं है। कृपया परिणामों पर अपने डॉक्टर से चर्चा करें।',
  },
  'Screening, not a diagnosis': {
    en: 'Screening test only — please discuss your report findings with your doctor for clinical interpretation.',
    hi: 'यह केवल एक स्क्रीनिंग जाँच है, निदान नहीं। कृपया परिणामों की सही व्याख्या के लिए अपने डॉक्टर से मिलें।',
  },
  'Allergen list is a typical panel; confirm exact allergens with your lab': {
    en: 'Allergen list is a typical panel; specific triggers included may vary slightly by partner lab.',
    hi: 'एलर्जी कारकों की यह एक सामान्य सूची है; पार्टनर लैब के अनुसार सूची में हल्का अंतर हो सकता है।',
  },
  'Blood IgE tests cover only a few medicines and are not a drug challenge; keep wording cautious': {
    en: 'Blood IgE tests cover only selected medicines and are not a supervised drug challenge. Please discuss medicine safety with your doctor.',
    hi: 'ब्लड IgE जाँच केवल चुनिंदा दवाइयों को देखती है और यह मेडिकल ड्रग चैलेंज नहीं है। किसी भी दवाई के उपयोग पर डॉक्टर से सलाह लें।',
  },
  "REVIEW: evidence for IgG food-intolerance tests is contested. Say 'IgG response to foods', never 'diagnoses intolerance'": {
    en: 'Measures IgG response to 62 common foods. Results do not diagnose a food intolerance or allergy; please discuss them with a doctor.',
    hi: 'यह 62 सामान्य खाद्य पदार्थों के प्रति IgG प्रतिक्रिया मापता है। यह किसी असहिष्णुता या एलर्जी का निदान नहीं है; कृपया डॉक्टर से सलाह लें।',
  },
  'REVIEW: evidence for IgG food-intolerance tests is contested; use cautious wording or leave out': {
    en: 'IgG panels measure circulating antibodies related to recent food exposure and do not diagnose food allergy or clinical intolerance. Please discuss any dietary changes with a doctor.',
    hi: 'IgG पैनल केवल हाल के आहार से जुड़े एंटीबॉडी स्तर मापता है और खाद्य एलर्जी या असहिष्णुता का निदान नहीं करता। आहार बदलने से पहले डॉक्टर से सलाह लें।',
  },
  'Collection at lab or with the kit provided': {
    en: 'Sample is collected at a partner lab or using the sterile collection kit provided.',
    hi: 'सैंपल कलेक्शन पार्टनर लैब में या प्रदान की गई स्टेराइल किट की मदद से किया जाता है।',
  },
  'Clinic or centre visit - not a home collection': {
    en: 'Available by appointment at a partner diagnostic centre only (not eligible for home collection).',
    hi: 'यह जाँच केवल पार्टनर केंद्र पर विज़िट द्वारा उपलब्ध है (घर पर कलेक्शन उपलब्ध नहीं)।',
  },
  'Needs an imaging partner centre': {
    en: 'Performed at a partner imaging centre with advance slot coordination.',
    hi: 'यह इमेजिंग जाँच पार्टनर केंद्र पर समय तय करके की जाती है।',
  },
  'Needs a genetics partner lab; ~3 weeks': {
    en: 'Processed at a specialized genetics partner lab; typical turnaround is around 3 weeks.',
    hi: 'विशेष आनुवंशिकी पार्टनर लैब में परीक्षण किया जाता है; रिपोर्ट लगभग 3 सप्ताह में आती है।',
  },
  'Needs a genetics partner lab': {
    en: 'Processed at a specialized genetics partner lab.',
    hi: 'विशेष आनुवंशिकी पार्टनर लैब में परीक्षण किया जाता है।',
  },
  includesPotassiumKft: {
    en: 'Includes serum potassium alongside core kidney filtration and electrolyte parameters.',
    hi: 'इस पैनल में किडनी के मुख्य पैरामीटर के साथ पोटैशियम भी शामिल है।',
  },
  'Parameter count varies by lab (11-12)': {
    en: 'Sub-parameter count can vary slightly between partner lab analysers.',
    hi: 'पार्टनर लैब के उपकरण के अनुसार उप-पैरामीटर की संख्या में हल्का अंतर हो सकता है।',
  },
  'Allergens included differ by lab - fill the count from the lab\'s panel': {
    en: 'Specific allergen triggers included in the panel depend on the partner lab.',
    hi: 'पैनल में शामिल एलर्जी कारकों की सूची पार्टनर लैब के अनुसार भिन्न हो सकती है।',
  },
  'Allergens included differ by lab': {
    en: 'Specific allergen triggers included in the panel depend on the partner lab.',
    hi: 'पैनल में शामिल एलर्जी कारकों की सूची पार्टनर लैब के अनुसार भिन्न हो सकती है।',
  },
  // Internal editorial reminders stripped cleanly from user UI
  '23 measured + 3 calculated indices; confirm the lab analyser\'s report format': {
    en: null,
    hi: null,
  },
  'Review wording with a doctor before publishing': {
    en: null,
    hi: null,
  },
};

function matchesFilterRule(pkg: PackageItem, rule: string): boolean {
  const r = rule.trim();
  if (r === 'popular==true') return Boolean(pkg.popular);
  if (r === "tile=='Full Body Checkup'") return pkg.tile === 'Full Body Checkup';
  if (r === "gender=='Female'") return pkg.gender === 'Female';
  if (r === "gender=='Male'") return pkg.gender === 'Male';
  if (r === "carePlan=='Elderly Care'") return pkg.carePlan === 'Elderly Care';
  if (r === "'Diabetes' in concerns") return pkg.concerns.includes('Diabetes');
  if (r === "'Thyroid' in concerns") return pkg.concerns.includes('Thyroid');
  if (r === "'Heart' in concerns") return pkg.concerns.includes('Heart');
  if (r === "'Vitamins' in concerns") return pkg.concerns.includes('Vitamins');
  return false;
}

export const dataService = {
  getCatalogue(): CatalogueData {
    return catalogue;
  },

  getMeta(): CatalogueMeta {
    return catalogue.meta;
  },

  getRules(): string[] {
    return catalogue.rules || [];
  },

  getDemoData(): DemoData {
    return demoData;
  },

  getCounts(): { tests: number; packages: number; doctors: number } {
    return {
      tests: this.getLiveTests().length,
      packages: this.getLivePackages().length,
      doctors: repositories.doctors.count(),
    };
  },

  // Live Tests & Packages (only status === 'Ready')
  getLiveTests(): TestItem[] {
    return (catalogue.tests || []).filter((t) => t.status === 'Ready');
  },

  getTests(): TestItem[] {
    return this.getLiveTests();
  },

  getTestById(id: string): TestItem | undefined {
    return this.getLiveTests().find((t) => t.id === id);
  },

  getTestsByCategory(category: string): TestItem[] {
    return this.getLiveTests().filter(
      (t) => t.category.toLowerCase() === category.toLowerCase()
    );
  },

  getPopularTests(): TestItem[] {
    return this.getLiveTests().filter((t) => t.popular);
  },

  getPopularBloodTests(): TestItem[] {
    return this.getLiveTests().filter(
      (t) => t.popular && t.tile === 'Blood Tests'
    );
  },

  getTestsByTile(tileIdOrName: string): TestItem[] {
    const tile = this.getTileById(tileIdOrName);
    const tileName = tile ? tile.name : tileIdOrName;
    return this.getLiveTests().filter(
      (t) => t.tile.toLowerCase() === tileName.toLowerCase()
    );
  },

  getLivePackages(): PackageItem[] {
    return (catalogue.packages || []).filter((p) => p.status === 'Ready');
  },

  getPackages(): PackageItem[] {
    return this.getLivePackages();
  },

  getPackageById(id: string): PackageItem | undefined {
    return this.getLivePackages().find((p) => p.id === id);
  },

  getPackagesByTile(tileIdOrName: string): PackageItem[] {
    const tile = this.getTileById(tileIdOrName);
    const tileName = tile ? tile.name : tileIdOrName;
    return this.getLivePackages().filter(
      (p) => p.tile.toLowerCase() === tileName.toLowerCase()
    );
  },

  // Tiles & Synthesized Category Groups
  getLiveTiles(): TileConfig[] {
    return (catalogue.tiles || []).filter((tile) => {
      if (tile.id === 'fullbody') {
        return this.getPackagesByTile(tile.name).length > 0;
      }
      return (
        this.getTestsByTile(tile.name).length > 0 ||
        this.getPackagesByTile(tile.name).length > 0
      );
    });
  },

  getTileById(idOrName: string): TileConfig | undefined {
    const norm = idOrName.toLowerCase();
    return (catalogue.tiles || []).find(
      (t) => t.id.toLowerCase() === norm || t.name.toLowerCase() === norm
    );
  },

  getMaxPromoDiscountPct(): number {
    const raw = catalogue.meta?.promo?.maxRealPackageDiscountPct;
    if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
      return Math.floor(raw);
    }
    const consumerPkgs = this.getLivePackages().filter(
      (p) => (p.fullBodyTier || '').toLowerCase() !== 'corporate'
    );
    const maxPct = consumerPkgs.reduce((best, p) => Math.max(best, p.discountPct || 0), 0);
    return Math.floor(maxPct);
  },

  getTileMaxDiscount(tileId: string): number {
    if (tileId === 'fullbody') {
      return this.getMaxPromoDiscountPct();
    }
    const pkgs = this.getPackagesByTile(tileId).filter(
      (p) => (p.fullBodyTier || '').toLowerCase() !== 'corporate'
    );
    return Math.floor(pkgs.reduce((best, p) => Math.max(best, p.discountPct || 0), 0));
  },

  getGroups(): CatalogueGroup[] {
    return (catalogue.tiles || [])
      .filter((t) => (t.categories || []).length > 0)
      .map((t) => ({
        id: t.id,
        name: t.name,
        categories: t.categories,
      }));
  },

  getGroupById(id: string): CatalogueGroup | undefined {
    return this.getGroups().find((g) => g.id === id);
  },

  getGroupByCategoryId(category: string): CatalogueGroup | undefined {
    return this.getGroups().find((g) =>
      g.categories.some((c) => c.toLowerCase() === category.toLowerCase())
    );
  },

  getTestsByGroup(groupId: string): TestItem[] {
    const group = this.getGroupById(groupId);
    if (!group) return [];
    const catSet = new Set(group.categories.map((c) => c.toLowerCase()));
    return this.getLiveTests().filter((t) => catSet.has(t.category.toLowerCase()));
  },

  getTestsForCategory(category: string): Array<{ test: TestItem; isRelated: boolean }> {
    const tests = this.getTestsByCategory(category);
    return tests.map((t) => ({ test: t, isRelated: false }));
  },

  getCategories(): string[] {
    const liveCats = new Set(this.getLiveTests().map((t) => t.category));
    const ordered: string[] = [];
    for (const tile of catalogue.tiles || []) {
      for (const cat of tile.categories || []) {
        if (liveCats.has(cat) && !ordered.includes(cat)) {
          ordered.push(cat);
        }
      }
    }
    for (const cat of liveCats) {
      if (!ordered.includes(cat)) ordered.push(cat);
    }
    return ordered;
  },

  getConcerns(): string[] {
    const concernSection = this.getHomeSectionByAxis('Health Concern');
    if (concernSection) {
      return concernSection.liveDestinations.map((d) => d.title);
    }
    const set = new Set<string>();
    this.getLiveTests().forEach((t) => t.concerns.forEach((c) => set.add(c)));
    this.getLivePackages().forEach((p) => p.concerns.forEach((c) => set.add(c)));
    return Array.from(set);
  },

  // homeSections & Destinations (rules-compliant)
  resolveDestination(axis: string, dest: DestinationItem): ResolvedDestination {
    const liveTestsMap = new Map(this.getLiveTests().map((t) => [t.id, t]));
    const livePkgsMap = new Map(this.getLivePackages().map((p) => [p.id, p]));

    const liveTests = (dest.liveTestIds || [])
      .map((id) => liveTestsMap.get(id))
      .filter((x): x is TestItem => Boolean(x));

    const livePackages = (dest.livePackageIds || [])
      .map((id) => livePkgsMap.get(id))
      .filter((x): x is PackageItem => Boolean(x));

    return {
      ...dest,
      axis,
      liveTests,
      livePackages,
      totalLiveCount: liveTests.length + livePackages.length,
    };
  },

  isDestinationLive(resolved: ResolvedDestination): boolean {
    return (
      Boolean(resolved.live) &&
      resolved.totalLiveCount >= (resolved.minItemsToGoLive || 1)
    );
  },

  getLiveHomeSections(): ResolvedHomeSection[] {
    const result: ResolvedHomeSection[] = [];
    for (const sec of catalogue.homeSections || []) {
      const homeAllowed =
        sec.placement ? sec.placement.home && sec.showOnHome !== false : sec.showOnHome !== false && sec.showsOnHome;
      if (!homeAllowed) continue;
      const liveDestinations = (sec.destinations || [])
        .map((d) => this.resolveDestination(sec.axis, d))
        .filter((d) => this.isDestinationLive(d));

      if (liveDestinations.length >= (sec.minLiveDestinations || 1)) {
        result.push({
          ...sec,
          liveDestinations,
        });
      }
    }
    return result;
  },

  getHiddenHomeSections(): Array<{ axis: string; title: string; reason: string }> {
    const hidden: Array<{ axis: string; title: string; reason: string }> = [];
    for (const sec of catalogue.homeSections || []) {
      const liveDestinations = (sec.destinations || [])
        .map((d) => this.resolveDestination(sec.axis, d))
        .filter((d) => this.isDestinationLive(d));
      const homeAllowed =
        sec.placement ? sec.placement.home && sec.showOnHome !== false : sec.showOnHome !== false && sec.showsOnHome;
      if (!homeAllowed) {
        hidden.push({ axis: sec.axis, title: sec.displayTitle || sec.title, reason: 'placement.home=false' });
      } else if (liveDestinations.length < (sec.minLiveDestinations || 1)) {
        hidden.push({
          axis: sec.axis,
          title: sec.displayTitle || sec.title,
          reason: `liveDestinations (${liveDestinations.length}) < minLiveDestinations (${sec.minLiveDestinations})`,
        });
      }
    }
    return hidden;
  },

  getCurrentSeasonalDestinations(month?: number): ResolvedDestination[] {
    const seasonal = this.getHomeSectionByAxis('Seasonal');
    if (!seasonal || seasonal.liveDestinations.length === 0) return [];
    const currentMonth = month ?? new Date().getMonth() + 1;
    const active = seasonal.liveDestinations.filter(
      (d) => Array.isArray(d.activeMonths) && d.activeMonths.includes(currentMonth)
    );
    return active.length > 0 ? active : [seasonal.liveDestinations[0]];
  },

  getSeasonRowHeading(
    dest: Pick<DestinationItem, 'slug' | 'rowTitle' | 'accentWord' | 'title'>,
    language: string = 'en'
  ): { rowTitle: string; accentWord: string } {
    if (language === 'hi') {
      if (dest.slug === 'monsoon_fever_season') {
        return { rowTitle: 'मानसून स्वास्थ्य सतर्कता', accentWord: 'मानसून' };
      }
      if (dest.slug === 'winter') {
        return { rowTitle: 'सर्दियों की स्वास्थ्य सतर्कता', accentWord: 'सर्दियों' };
      }
      if (dest.slug === 'summer') {
        return { rowTitle: 'गर्मियों की स्वास्थ्य सतर्कता', accentWord: 'गर्मियों' };
      }
    }
    return {
      rowTitle: dest.rowTitle || `${dest.title} Health Alert`,
      accentWord: dest.accentWord || dest.title,
    };
  },

  getGenderAgeRowLabel(sec: Pick<HomeSection, 'axis' | 'rowLabel'>, language: string = 'en'): string {
    const raw = sec.rowLabel || (sec.axis.includes('Female') ? 'For Women' : 'For Men');
    if (language === 'hi') {
      if (raw.toLowerCase().includes('women')) return 'महिलाओं के लिए';
      if (raw.toLowerCase().includes('men')) return 'पुरुषों के लिए';
    }
    return raw;
  },

  getHomeSectionByAxis(axis: string): ResolvedHomeSection | undefined {
    const sec = (catalogue.homeSections || []).find(
      (s) => s.axis.toLowerCase() === axis.toLowerCase()
    );
    if (!sec) return undefined;
    const liveDestinations = (sec.destinations || [])
      .map((d) => this.resolveDestination(sec.axis, d))
      .filter((d) => this.isDestinationLive(d));
    if (liveDestinations.length === 0) return undefined;
    return {
      ...sec,
      liveDestinations,
    };
  },

  getDestination(axis: string, slug: string): ResolvedDestination | undefined {
    const sec = (catalogue.homeSections || []).find(
      (s) => s.axis.toLowerCase() === axis.toLowerCase()
    );
    if (!sec) return undefined;
    const dest = (sec.destinations || []).find(
      (d) => d.slug.toLowerCase() === slug.toLowerCase()
    );
    if (!dest) return undefined;
    const resolved = this.resolveDestination(sec.axis, dest);
    return this.isDestinationLive(resolved) ? resolved : undefined;
  },

  findDestinationByTitleOrSlug(axis: string, query: string): ResolvedDestination | undefined {
    const sec = this.getHomeSectionByAxis(axis);
    if (!sec) return undefined;
    const norm = query.trim().toLowerCase();
    return sec.liveDestinations.find(
      (d) => d.slug.toLowerCase() === norm || d.title.toLowerCase() === norm
    );
  },

  // Filter chips & Search placeholders
  getPopularFilterChips(language: string = 'en'): Array<{
    id: string;
    label: string;
    items: PackageItem[];
  }> {
    const livePackages = this.getLivePackages();
    return (catalogue.filterChips?.popularPackages || [])
      .map((cfg) => {
        const items = livePackages.filter((pkg) => matchesFilterRule(pkg, cfg.rule));
        return {
          id: cfg.chip,
          label: language === 'hi' ? (HI_FILTER_CHIPS[cfg.chip] || cfg.chip) : cfg.chip,
          items,
        };
      })
      .filter((c) => c.items.length >= 2);
  },

  getSearchPlaceholders(language: string = 'en'): string[] {
    const list = catalogue.filterChips?.searchPlaceholders || [
      'CBC',
      'LFT',
      'HbA1c',
      'Thyroid',
      'Vitamin D',
      'Full Body Package',
    ];
    if (language !== 'hi') return list;
    return list.map((term) => {
      if (term === 'Thyroid') return 'थायरॉयड';
      if (term === 'Vitamin D') return 'विटामिन डी';
      if (term === 'Full Body Package') return 'फुल बॉडी पैकेज';
      return term;
    });
  },

  // Partner-only & Member pricing helpers
  isPartnerOnly(item: TestItem | PackageItem | null | undefined): boolean {
    if (!item) return false;
    if ('partnerNeeded' in item) {
      return Boolean(item.partnerNeeded) || item.homeCollection === false;
    }
    return (
      item.homeCollection === false ||
      (Array.isArray(item.partnerItemIds) && item.partnerItemIds.length > 0)
    );
  },

  getPartnerType(item: TestItem | PackageItem | null | undefined): 'imaging' | 'genetics' | 'clinic' | null {
    if (!item) return null;
    if ('partnerNeeded' in item) {
      return item.partnerNeeded || (item.homeCollection === false ? 'clinic' : null);
    }
    if (!this.isPartnerOnly(item)) return null;
    for (const id of item.partnerItemIds || []) {
      const t = this.getTestById(id);
      if (t?.partnerNeeded) return t.partnerNeeded;
    }
    return 'clinic';
  },

  getPackageMemberPrice(
    pkg: PackageItem,
    members: 1 | 2 | 4
  ): { total: number; perPerson: number; labelEn: string; labelHi: string } {
    if (members === 2 && pkg.pricing?.coupleTotal != null && pkg.pricing?.couplePerPerson != null) {
      return {
        total: pkg.pricing.coupleTotal,
        perPerson: pkg.pricing.couplePerPerson,
        labelEn: 'Couple (2 members)',
        labelHi: 'कपल (2 सदस्य)',
      };
    }
    if (members === 4 && pkg.pricing?.familyTotal4 != null) {
      return {
        total: pkg.pricing.familyTotal4,
        perPerson: Math.round(pkg.pricing.familyTotal4 / 4),
        labelEn: 'Family (4 members)',
        labelHi: 'परिवार (4 सदस्य)',
      };
    }
    return {
      total: pkg.pricing?.single ?? pkg.price,
      perPerson: pkg.pricing?.single ?? pkg.price,
      labelEn: '1 member',
      labelHi: '1 सदस्य',
    };
  },

  getTestReviewNote(test: TestItem, language: string = 'en'): string | null {
    if (!test.reviewNote) return null;
    if (/includes potassium/i.test(test.reviewNote)) {
      return language === 'hi' ? HI_REVIEW_NOTES.includesPotassiumKft.hi : HI_REVIEW_NOTES.includesPotassiumKft.en;
    }
    const mapped = HI_REVIEW_NOTES[test.reviewNote];
    if (mapped) {
      return language === 'hi' ? mapped.hi : mapped.en;
    }
    // Safety net: never leak internal editorial or competitor wording
    const raw = test.reviewNote.trim();
    if (/review:|healthians|before publishing|or leave out|confirm the/i.test(raw)) {
      return null;
    }
    return raw;
  },

  // Doctors & Clinics (backed by repositories + published gating)
  getDoctors(): DoctorItem[] {
    return srotasServices.admin.getPublishedDoctors().map(toDoctorItem);
  },

  getDoctorById(id: string): DoctorItem | undefined {
    const found = repositories.doctors.getById(id);
    return found ? toDoctorItem(found) : undefined;
  },

  getDoctorsBySpecialty(specialty: string): DoctorItem[] {
    const q = specialty.trim().toLowerCase();
    return srotasServices.admin
      .getPublishedDoctors()
      .filter((d) => d.specialty.toLowerCase() === q)
      .map(toDoctorItem);
  },

  getClinics(): Clinic[] {
    return repositories.clinics.getAll();
  },

  getClinicById(id: string): Clinic | undefined {
    return repositories.clinics.getById(id);
  },

  getLabs(): LabItem[] {
    return demoData.labs;
  },

  getCollectionCentres(): CollectionCentre[] {
    return demoData.collection_centres;
  },

  getHomeSlots(): string[] {
    return demoData.slots_home_collection;
  },

  getClinicSlots(): string[] {
    return demoData.sample_slots_clinic;
  },

  getDemoUser(): DemoUser {
    return demoData.demo_user;
  },

  getDemoOrder(): DemoOrder {
    return demoData.demo_order;
  },

  getDemoReport(): DemoReport {
    return demoData.demo_report;
  },

  getServiceablePincodes(): string[] {
    return demoData.serviceable_pincodes;
  },

  isPincodeServiceable(pincode: string): boolean {
    return demoData.serviceable_pincodes.includes(pincode);
  },

  // =========================================================================
  // LANGUAGE HELPERS (Strictly enforces meta.language.rule)
  // Test & package proper names ALWAYS stay English medical terms.
  // =========================================================================

  getTestName(test: TestItem | string, _language: string = 'en'): string {
    if (typeof test !== 'string') return test.name;
    return this.getTestById(test)?.name || test;
  },

  getPackageName(pkg: PackageItem | string, _language: string = 'en'): string {
    if (typeof pkg !== 'string') return pkg.name;
    return this.getPackageById(pkg)?.name || pkg;
  },

  getTileName(tileIdOrName: string, language: string = 'en'): string {
    const tile = this.getTileById(tileIdOrName);
    const id = tile ? tile.id : tileIdOrName;
    const defaultName = tile ? tile.name : tileIdOrName;
    if (language === 'hi' && HI_TILES[id]) {
      return HI_TILES[id].name;
    }
    return defaultName;
  },

  getTileDescription(tileIdOrName: string, language: string = 'en'): string {
    const tile = this.getTileById(tileIdOrName);
    const id = tile ? tile.id : tileIdOrName;
    if (HI_TILES[id]) {
      return language === 'hi'
        ? HI_TILES[id].description
        : tileIdOrName === 'blood'
        ? 'Essential blood panels, health concerns, and lifestyle tests.'
        : tileIdOrName === 'specialized'
        ? 'Hormones, allergies, autoimmune, markers, genetics, and fertility panels.'
        : tileIdOrName === 'fullbody'
        ? 'Complete preventive checkups from basic screens to senior care.'
        : 'Diagnostic scans and imaging at partner centres.';
    }
    return '';
  },

  getDestinationCardDescription(
    dest: Pick<DestinationItem, 'cardDescription' | 'intro'>,
    _language: string = 'en'
  ): string {
    return (dest.cardDescription || dest.intro || '').trim();
  },

  getHomeSectionTitle(axis: string, fallbackTitle: string, language: string = 'en'): string {
    if (language === 'hi' && HI_HOME_SECTIONS[axis]) {
      return HI_HOME_SECTIONS[axis];
    }
    const sec = (catalogue.homeSections || []).find(
      (s) => s.axis.toLowerCase() === axis.toLowerCase()
    );
    return sec?.displayTitle || sec?.title || fallbackTitle;
  },

  getHomeSectionSubtitle(axis: string, language: string = 'en'): string | null {
    const sec = (catalogue.homeSections || []).find(
      (s) => s.axis.toLowerCase() === axis.toLowerCase()
    );
    if (!sec?.subtitle) return null;
    if (language === 'hi' && axis.toLowerCase() === 'food intolerance') {
      return '62 सामान्य खाद्य पदार्थों के प्रति IgG प्रतिक्रिया। यह कोई निदान नहीं है।';
    }
    return sec.subtitle;
  },

  getAllergyCardLabel(
    dest: Pick<DestinationItem, 'slug' | 'cardLabel' | 'title'>,
    language: string = 'en'
  ): string {
    if (language === 'hi' && HI_ALLERGY_CARD_LABELS[dest.slug]) {
      return HI_ALLERGY_CARD_LABELS[dest.slug];
    }
    return dest.cardLabel || dest.title.toUpperCase();
  },

  getParameterGroupName(group: string, language: string = 'en'): string {
    if (language === 'hi' && HI_PARAM_GROUPS[group]) {
      return HI_PARAM_GROUPS[group];
    }
    return group;
  },

  getAllergyPackages(): PackageItem[] {
    const order = ['P047', 'P096', 'P097', 'P093'];
    const liveMap = new Map(this.getLivePackages().map((p) => [p.id, p]));
    return order
      .map((id) => liveMap.get(id))
      .filter((p): p is PackageItem => Boolean(p));
  },

  getDestinationTitle(axis: string, title: string, language: string = 'en'): string {
    if (language !== 'hi') return title;
    if (HI_DESTINATION_TITLES[title]) return HI_DESTINATION_TITLES[title];
    if (axis === 'Health Concern' && HI_CONCERNS[title]) return HI_CONCERNS[title];
    if (axis === 'Organ' && HI_ORGANS[title]) return HI_ORGANS[title];
    if (axis === 'Lifestyle' && HI_LIFESTYLE[title]) return HI_LIFESTYLE[title];
    if (axis === 'Care Plans' && HI_CARE_PLANS[title]) return HI_CARE_PLANS[title];
    if (axis === 'Seasonal' && HI_SEASONS[title]) return HI_SEASONS[title];
    if (axis === 'Full Body Tiers' && HI_TIERS[title]) return HI_TIERS[title];
    if (axis === 'Scans' && HI_CATEGORIES[title]) return HI_CATEGORIES[title];
    return HI_CONCERNS[title] || HI_CATEGORIES[title] || title;
  },

  getCategoryName(category: string, language: string = 'en'): string {
    if (language === 'hi' && HI_CATEGORIES[category]) {
      return HI_CATEGORIES[category];
    }
    return category;
  },

  getGroupName(groupName: string, language: string = 'en'): string {
    const tile = this.getTileById(groupName);
    if (tile) return this.getTileName(tile.id, language);
    if (language === 'hi' && HI_CATEGORIES[groupName]) return HI_CATEGORIES[groupName];
    return groupName;
  },

  getSpecialtyName(specialty: string, language: string = 'en'): string {
    if (language === 'hi' && hiNames.specialties?.[specialty]) {
      return hiNames.specialties[specialty];
    }
    return specialty;
  },

  getConcernName(concern: string, language: string = 'en'): string {
    if (language === 'hi') {
      return HI_CONCERNS[concern] || HI_CATEGORIES[concern] || concern;
    }
    return concern;
  },

  getOrganName(organ: string, language: string = 'en'): string {
    if (language === 'hi' && HI_ORGANS[organ]) return HI_ORGANS[organ];
    return organ;
  },

  getLifestyleName(habit: string, language: string = 'en'): string {
    if (language === 'hi' && HI_LIFESTYLE[habit]) return HI_LIFESTYLE[habit];
    return habit;
  },

  getCarePlanName(plan: string, language: string = 'en'): string {
    if (language === 'hi' && HI_CARE_PLANS[plan]) return HI_CARE_PLANS[plan];
    return plan;
  },

  getSeasonName(season: string, language: string = 'en'): string {
    if (language === 'hi' && HI_SEASONS[season]) return HI_SEASONS[season];
    return season;
  },

  getTierName(tier: string, language: string = 'en'): string {
    if (language === 'hi' && HI_TIERS[tier]) return HI_TIERS[tier];
    return tier;
  },

  getAgeBandLabel(ageBand: string, language: string = 'en'): string {
    if (language === 'hi' && HI_AGE_BANDS[ageBand]) return HI_AGE_BANDS[ageBand];
    return ageBand;
  },

  getGenderLabel(gender: string, language: string = 'en'): string {
    if (language === 'hi') {
      if (gender === 'Female') return 'महिला';
      if (gender === 'Male') return 'पुरुष';
      return 'सभी';
    }
    if (gender === 'Male') return 'Men';
    if (gender === 'Female') return 'Women';
    return 'Everyone';
  },

  getPrimaryConcern(pkg: PackageItem): string | null {
    if (pkg.primaryConcern) return pkg.primaryConcern;
    if (pkg.tile === 'Full Body Checkup' || !pkg.concerns?.length) return 'Full body';
    return pkg.concerns?.[0] || null;
  },

  getPackageEligibility(pkg: PackageItem): PackageEligibility {
    const meta = pkg.eligibility;
    const genderRaw = (meta?.forGender || pkg.gender || 'All').trim();
    const carePlan = (pkg.carePlan || '').trim();
    const forGender: 'Male' | 'Female' | 'All' =
      genderRaw === 'Male' || carePlan === 'Men Care'
        ? 'Male'
        : genderRaw === 'Female' || carePlan === 'Women Care'
        ? 'Female'
        : 'All';

    const ageBand = (pkg.ageBand || 'All ages').trim();
    const whoFor = (pkg.whoFor || '').trim();
    const textHint = `${pkg.cardDescription || ''} ${whoFor} ${pkg.name || ''}`;
    const isKnownChild =
      ageBand === 'Up to 12 yrs' || ageBand === '12-18 yrs' || carePlan === 'Kids Care';

    let minAge: number | null = meta?.minAge ?? null;
    let maxAge: number | null = meta?.maxAge ?? null;
    if (minAge == null && maxAge == null) {
      if (ageBand === 'Up to 12 yrs') {
        minAge = 0;
        maxAge = SROTAS_CONFIG.decisions.eligibility.childFastingNoteMaxAge;
      } else if (ageBand === '12-18 yrs') {
        minAge = 12;
        maxAge = SROTAS_CONFIG.decisions.eligibility.childMaxAgeYears;
      } else if (ageBand === '18-40 yrs') {
        minAge = 18;
        maxAge = 40;
      } else if (ageBand === '40-60 yrs') {
        minAge = 40;
        maxAge = 60;
      } else if (ageBand === '60+ yrs' || carePlan === 'Elderly Care') {
        minAge = SROTAS_CONFIG.decisions.eligibility.seniorMinAgeYears;
      } else if (!isKnownChild && /\bseniors?\b|\belder(?:ly)?\b/i.test(textHint)) {
        minAge = SROTAS_CONFIG.decisions.eligibility.seniorMinAgeYears;
      } else if (!isKnownChild && /\badults?\b|\bhealthy adults?\b/i.test(textHint)) {
        minAge = 18;
      }
    }

    const isChildUnder12 =
      ageBand === 'Up to 12 yrs' || (maxAge != null && maxAge <= SROTAS_CONFIG.decisions.eligibility.childFastingNoteMaxAge);
    const isChildPackage =
      isChildUnder12 ||
      ageBand === '12-18 yrs' ||
      carePlan === 'Kids Care' ||
      (maxAge != null && maxAge <= SROTAS_CONFIG.decisions.eligibility.childMaxAgeYears);

    const isSeniorPackage =
      ageBand === '60+ yrs' ||
      carePlan === 'Elderly Care' ||
      (minAge != null && minAge >= SROTAS_CONFIG.decisions.eligibility.seniorMinAgeYears);

    const coupleOnly = Boolean(
      meta?.coupleOnly || /couple|both partners/i.test(whoFor)
    );
    if (coupleOnly && minAge == null) {
      minAge = 18;
    }

    const singlePatientOnly = Boolean(meta?.singlePatientOnly ?? isChildPackage);
    const hasGroupPricing = Boolean(
      pkg.pricing && (pkg.pricing.coupleTotal != null || pkg.pricing.familyTotal4 != null)
    );

    const isEveryoneAdultsAnyGender =
      forGender === 'All' &&
      !isChildPackage &&
      !isSeniorPackage &&
      !coupleOnly;

    const groupPricingEligible =
      isEveryoneAdultsAnyGender &&
      hasGroupPricing &&
      meta?.groupPricingEligible !== false;

    const reason: PackageEligibility['reason'] = coupleOnly
      ? 'couple'
      : isChildPackage
      ? 'child'
      : isSeniorPackage
      ? 'senior'
      : forGender === 'Male'
      ? 'men'
      : forGender === 'Female'
      ? 'women'
      : hasGroupPricing
      ? 'none'
      : 'no_pricing';

    return {
      forGender,
      minAge,
      maxAge,
      isChildPackage,
      isChildUnder12,
      isSeniorPackage,
      coupleOnly,
      fixedMemberCount: coupleOnly ? SROTAS_CONFIG.decisions.eligibility.coupleFixedCount : null,
      singlePatientOnly,
      groupPricingEligible,
      reason,
    };
  },

  getWhoForLabel(pkg: PackageItem, language: string = 'en'): string {
    const elig = this.getPackageEligibility(pkg);
    if (elig.isChildPackage) {
      if (elig.forGender === 'Male') return language === 'hi' ? 'लड़के' : 'Boys';
      if (elig.forGender === 'Female') return language === 'hi' ? 'लड़कियाँ' : 'Girls';
      return language === 'hi' ? 'सभी' : 'Everyone';
    }
    return this.getGenderLabel(elig.forGender, language);
  },

  getMemberGender(member?: MemberProfileInput | null): 'Male' | 'Female' | 'Other' | null {
    if (!member) return null;
    const raw = (member.gender || '').trim().toLowerCase();
    if (raw === 'male' || raw === 'm' || raw === 'boy' || raw === 'men') return 'Male';
    if (raw === 'female' || raw === 'f' || raw === 'girl' || raw === 'women') return 'Female';
    if (raw === 'other') return 'Other';

    const rel = (member.relation || '').trim().toLowerCase();
    if (/(mother|mom|wife|daughter|sister|girl|female|grandmother|nani|dadi)/.test(rel)) return 'Female';
    if (/(father|dad|husband|son|brother|boy|male|grandfather|nana|dada)/.test(rel)) return 'Male';
    return null;
  },

  getMemberAgeYears(dob?: string | null): number | null {
    if (!dob) return null;
    const parsed = new Date(dob);
    if (Number.isNaN(parsed.getTime())) return null;
    const now = new Date();
    let age = now.getFullYear() - parsed.getFullYear();
    const m = now.getMonth() - parsed.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < parsed.getDate())) {
      age -= 1;
    }
    return age >= 0 ? age : null;
  },

  checkMemberFitsPackage(
    member: MemberProfileInput | null | undefined,
    pkg: PackageItem,
    language: string = 'en'
  ): MemberFitResult {
    if (!member) return { fits: true };
    const elig = this.getPackageEligibility(pkg);
    const memberGender = this.getMemberGender(member);
    const memberAge = this.getMemberAgeYears(member.dob);

    // Format concise 1-line eligibility target phrase
    const formatTargetPhraseEn = (): string => {
      if (elig.isChildPackage) {
        const who = elig.forGender === 'Male' ? 'boys' : elig.forGender === 'Female' ? 'girls' : 'children';
        if (elig.maxAge != null && (elig.minAge == null || elig.minAge === 0)) {
          return `${who} up to ${elig.maxAge} years`;
        }
        if (elig.minAge != null && elig.maxAge != null) {
          return `${who} aged ${elig.minAge}-${elig.maxAge} years`;
        }
        return who;
      }
      if (elig.isSeniorPackage) {
        const who = elig.forGender === 'Male' ? 'men' : elig.forGender === 'Female' ? 'women' : 'adults';
        return `${who} aged ${elig.minAge ?? 60}+ years`;
      }
      const who = elig.forGender === 'Male' ? 'men' : elig.forGender === 'Female' ? 'women' : 'adults';
      if (elig.minAge != null && elig.maxAge != null) {
        return `${who} aged ${elig.minAge}-${elig.maxAge} years`;
      }
      if (elig.minAge != null) {
        return `${who} aged ${elig.minAge}+ years`;
      }
      return who;
    };

    const formatTargetPhraseHi = (): string => {
      if (elig.isChildPackage) {
        const who = elig.forGender === 'Male' ? 'लड़कों' : elig.forGender === 'Female' ? 'लड़कियों' : 'बच्चों';
        if (elig.maxAge != null && (elig.minAge == null || elig.minAge === 0)) {
          return `${elig.maxAge} वर्ष तक के ${who}`;
        }
        if (elig.minAge != null && elig.maxAge != null) {
          return `${elig.minAge}-${elig.maxAge} वर्ष के ${who}`;
        }
        return who;
      }
      if (elig.isSeniorPackage) {
        const who = elig.forGender === 'Male' ? 'पुरुषों' : elig.forGender === 'Female' ? 'महिलाओं' : 'वरिष्ठों';
        return `${elig.minAge ?? 60}+ वर्ष के ${who}`;
      }
      const who = elig.forGender === 'Male' ? 'पुरुषों' : elig.forGender === 'Female' ? 'महिलाओं' : 'वयस्कों';
      if (elig.minAge != null && elig.maxAge != null) {
        return `${elig.minAge}-${elig.maxAge} वर्ष के ${who}`;
      }
      if (elig.minAge != null) {
        return `${elig.minAge}+ वर्ष के ${who}`;
      }
      return who;
    };

    if (elig.forGender !== 'All' && memberGender && memberGender !== elig.forGender) {
      return {
        fits: false,
        reason:
          language === 'hi'
            ? `यह पैकेज ${formatTargetPhraseHi()} के लिए है`
            : `This package is for ${formatTargetPhraseEn()}`,
      };
    }

    if (memberAge != null) {
      if (elig.minAge != null && memberAge < elig.minAge) {
        return {
          fits: false,
          reason:
            language === 'hi'
              ? `यह पैकेज ${formatTargetPhraseHi()} के लिए है`
              : `This package is for ${formatTargetPhraseEn()}`,
        };
      }
      if (elig.maxAge != null && memberAge > elig.maxAge) {
        return {
          fits: false,
          reason:
            language === 'hi'
              ? `यह पैकेज ${formatTargetPhraseHi()} के लिए है`
              : `This package is for ${formatTargetPhraseEn()}`,
        };
      }
    }

    return { fits: true };
  },

  getSampleLabel(sample: string, language: string = 'en'): string {
    if (language === 'hi') {
      if (HI_SAMPLES[sample]) return HI_SAMPLES[sample];
      const s = sample.toLowerCase();
      if (s.includes('blood') || s.includes('serum')) return 'रक्त';
      if (s.includes('urine')) return 'मूत्र';
      if (s.includes('stool')) return 'मल';
      if (s.includes('sputum')) return 'बलगम';
      if (s.includes('imaging')) return 'इमेजिंग';
    }
    return sample;
  },

  getFastingLabel(fasting: string, language: string = 'en'): string {
    if (!fasting) return language === 'hi' ? 'खाली पेट ज़रूरी नहीं' : 'No fasting';
    const f = fasting.toLowerCase().trim();
    if (f === 'none' || f.includes('not required') || f === 'no') {
      return language === 'hi' ? 'खाली पेट ज़रूरी नहीं' : 'No fasting required';
    }
    const match = fasting.match(/(\d+(?:\s*-\s*\d+)?)\s*(?:hours|hrs|hour|h)/i);
    if (language === 'hi') {
      if (match) return `${match[1].replace(/\s+/g, '')} घंटे खाली पेट`;
      return 'खाली पेट आवश्यक';
    }
    return fasting;
  },

  getReportTimeLabel(hours: number, language: string = 'en'): string {
    if (hours >= 72) {
      const days = Math.round(hours / 24);
      return language === 'hi' ? `रिपोर्ट ~${days} दिन` : `Report ~${days} days`;
    }
    if (language === 'hi') {
      return `रिपोर्ट ~${hours} घंटे`;
    }
    return `Report ~${hours} hrs`;
  },

  getPackageHeadlineLabel(pkg: PackageItem, language: string = 'en'): string {
    if (language === 'hi') {
      return `${pkg.testsCount} जाँच`;
    }
    return `${pkg.testsCount} Tests`;
  },

  getPackageSubLabel(pkg: PackageItem, language: string = 'en'): string {
    if (language === 'hi') {
      return `${pkg.profilesCount} प्रोफ़ाइल`;
    }
    return pkg.subLabel || `${pkg.profilesCount} profiles`;
  },

  getPackageCountLabel(pkg: PackageItem, language: string = 'en'): string {
    if (language === 'hi') {
      return pkg.profilesCount > 0
        ? `${pkg.testsCount} जाँच • ${pkg.profilesCount} प्रोफ़ाइल`
        : `${pkg.testsCount} जाँच`;
    }
    const testsLabel = pkg.testsCount === 1 ? '1 test' : `${pkg.testsCount} tests`;
    const profilesLabel = pkg.profilesCount === 1 ? '1 profile' : `${pkg.profilesCount} profiles`;
    return pkg.profilesCount > 0 ? `${testsLabel} • ${profilesLabel}` : testsLabel;
  },

  getTestCountLabel(test: TestItem, language: string = 'en'): string | null {
    if (test.testsCount == null || test.testsCount <= 0) return null;
    if (language === 'hi') {
      return test.testsCount === 1 ? '1 जाँच' : `${test.testsCount} जाँच`;
    }
    return test.testsCount === 1 ? '1 test' : `${test.testsCount} tests`;
  },

  getCollectionLabel(mode: string, language: string = 'en'): string {
    if (language === 'hi') {
      if (mode === 'partner') return 'पार्टनर केंद्र पर';
      return mode === 'home' ? 'घर पर कलेक्शन' : 'लैब विज़िट';
    }
    if (mode === 'partner') return 'At partner centre';
    return mode === 'home' ? 'Home collection' : 'Lab visit';
  },

  // =========================================================================
  // PHASE 1 HELPERS: H2 Custom Package, C2 Nearest Match, C5 Corporate Gate,
  // C15 Campaigns, and 4.12 Truthful Social Proof
  // =========================================================================

  getFullBodyTierDestinations(): ResolvedDestination[] {
    const sec = this.getHomeSectionByAxis('Full Body Tiers');
    if (!sec) return [];
    if (SROTAS_CONFIG.flags.corporate) return sec.liveDestinations;
    return sec.liveDestinations.filter((d) => d.slug.toLowerCase() !== 'corporate');
  },

  computeCustomPackageQuote(testIds: string[]): CustomPackageQuote {
    const minTests = 3;
    const uniqueIds = Array.from(new Set(testIds));
    const tests = uniqueIds
      .map((id) => this.getTestById(id))
      .filter((t): t is TestItem => Boolean(t) && !this.isPartnerOnly(t));

    const count = tests.length;
    const baseTotal = tests.reduce((sum, t) => sum + (t.price || 0), 0);
    const mrpTotal = tests.reduce((sum, t) => sum + (t.mrp || t.price || 0), 0);
    const tiers =
      (
        catalogue.meta?.pricing as
          | { customPackageDiscounts?: Array<{ minTests: number; discountPct: number }> }
          | undefined
      )?.customPackageDiscounts || [];
    const matchedTier = [...tiers]
      .filter((tier) => count >= tier.minTests && tier.discountPct > 0)
      .sort((a, b) => b.minTests - a.minTests)[0];
    const discountPct = matchedTier ? matchedTier.discountPct : 0;
    const extraBundleDiscount =
      discountPct > 0 ? Math.round((baseTotal * discountPct) / 100) : 0;
    const finalPrice = Math.max(0, baseTotal - extraBundleDiscount);
    const totalSaving =
      extraBundleDiscount > 0 ? Math.max(0, mrpTotal - finalPrice) : 0;
    const maxReportHours = tests.reduce((max, t) => Math.max(max, t.reportHours || 12), 12);

    const fastingTest = tests.find(
      (t) => t.fasting && !/none|not required|^no$/i.test(t.fasting.trim())
    );
    const strictestFasting = fastingTest?.fasting || 'No fasting required';

    return {
      tests,
      count,
      minTests,
      isReady: count >= minTests,
      mrpTotal,
      baseTotal,
      discountPct,
      extraBundleDiscount,
      finalPrice,
      totalSaving,
      maxReportHours,
      strictestFasting,
    };
  },

  getNearestSearchSuggestion(
    rawQuery: string,
    language: string = 'en'
  ): {
    label: string;
    type: 'destination' | 'test' | 'package';
    axis?: string;
    slug?: string;
    id?: string;
  } | null {
    const q = rawQuery.trim().toLowerCase();
    if (!q) return null;
    const tokens = q.split(/\s+/).filter((w) => w.length >= 2);
    const liveSecs = this.getLiveHomeSections();
    const tests = this.getLiveTests();
    const pkgs = this.getLivePackages();

    for (const sec of liveSecs) {
      for (const dest of sec.liveDestinations) {
        const title = dest.title.toLowerCase();
        const titleHi = this.getDestinationTitle(sec.axis, dest.title, 'hi').toLowerCase();
        if (
          tokens.some((tok) => title.includes(tok) || titleHi.includes(tok)) ||
          title.slice(0, 3) === q.slice(0, 3)
        ) {
          return {
            label: this.getDestinationTitle(sec.axis, dest.title, language),
            type: 'destination',
            axis: sec.axis,
            slug: dest.slug,
          };
        }
      }
    }

    const prefixTest = tests.find((t) => {
      const n = t.name.toLowerCase();
      return (
        tokens.some((tok) => n.includes(tok)) ||
        n.slice(0, 3) === q.slice(0, 3) ||
        (t.alsoKnownAs || []).some((a) => tokens.some((tok) => a.toLowerCase().includes(tok)))
      );
    });
    if (prefixTest) {
      return {
        label: this.getTestName(prefixTest, language),
        type: 'test',
        id: prefixTest.id,
      };
    }

    const prefixPkg = pkgs.find((p) =>
      tokens.some((tok) => p.name.toLowerCase().includes(tok))
    );
    if (prefixPkg) {
      return {
        label: this.getPackageName(prefixPkg, language),
        type: 'package',
        id: prefixPkg.id,
      };
    }

    // Fallback to popular Blood Count or Diabetes checkup
    const fallbackDest = this.findDestinationByTitleOrSlug('Health Concern', 'diabetes');
    if (fallbackDest) {
      return {
        label: this.getDestinationTitle('Health Concern', fallbackDest.title, language),
        type: 'destination',
        axis: 'Health Concern',
        slug: fallbackDest.slug,
      };
    }
    return null;
  },

  getCampaignBySlug(rawSlug: string): CampaignDefinition {
    const slug = (rawSlug || 'winter').toLowerCase();
    const allPkgs = this.getLivePackages().filter(
      (p) => SROTAS_CONFIG.flags.corporate || (p.fullBodyTier || '').toLowerCase() !== 'corporate'
    );
    const allTests = this.getLiveTests();

    if (slug === 'pcod' || slug === 'women_wellness') {
      const dest = this.getDestination('Health Concern', 'pcod');
      const pkgs = (dest?.livePackages?.length ? dest.livePackages : allPkgs.filter((p) => p.gender === 'Female')).slice(0, 4);
      const tests = (dest?.liveTests?.length ? dest.liveTests : allTests.filter((t) => t.concerns.includes('PCOD') || t.category === 'Hormones')).slice(0, 4);
      return {
        slug: 'pcod',
        badgeEn: "Women's Care Campaign",
        badgeHi: 'महिला स्वास्थ्य अभियान',
        titleEn: 'PCOD & Hormone Balance Care',
        titleHi: 'PCOD और हार्मोन संतुलन देखभाल',
        introEn: 'Curated hormone, thyroid, insulin and iron tests to understand irregular cycles, fatigue and skin changes.',
        introHi: 'अनियमित पीरियड्स, थकान और हार्मोन बदलावों को समझने के लिए चुनिंदा हार्मोन, थायरॉयड और आयरन जाँचें।',
        imageSlot: 'concern_pcod.png',
        icon: 'heart',
        packages: pkgs,
        tests,
        faqsEn: [
          {
            q: 'Which day of the cycle is best for PCOD hormone tests?',
            a: 'Some fertility hormones (FSH, LH, Estradiol) are often timed to Days 2–3 of your period. Check your doctor’s advice or test preparation notes.',
          },
          {
            q: 'Is fasting needed for a PCOD panel?',
            a: 'If the panel includes fasting insulin, glucose or lipid profile, 10–12 hours overnight fasting is needed.',
          },
        ],
        faqsHi: [
          {
            q: 'PCOD हार्मोन जाँच किस दिन करानी चाहिए?',
            a: 'FSH, LH जैसे कुछ हार्मोन अक्सर मासिक धर्म के दूसरे-तीसरे दिन कराए जाते हैं। डॉक्टर की सलाह या तैयारी निर्देश देखें।',
          },
          {
            q: 'क्या PCOD पैनल के लिए खाली पेट रहना ज़रूरी है?',
            a: 'यदि पैकेज में फास्टिंग इंसुलिन, शुगर या लिपिड शामिल है, तो 10–12 घंटे उपवास आवश्यक होता है।',
          },
        ],
      };
    }

    if (slug === 'mens_health' || slug === 'men_care') {
      const dest = this.getDestination('Care Plans', 'men_care');
      const pkgs = (dest?.livePackages?.length ? dest.livePackages : allPkgs.filter((p) => p.gender === 'Male')).slice(0, 4);
      const tests = allTests.filter((t) => t.concerns.includes('Heart') || t.concerns.includes('Vitamins')).slice(0, 4);
      return {
        slug: 'mens_health',
        badgeEn: "Men's Health Focus",
        badgeHi: 'पुरुष स्वास्थ्य अभियान',
        titleEn: "Men's Energy, Heart & Vitality",
        titleHi: 'पुरुषों की ऊर्जा, हृदय और संपूर्ण जाँच',
        introEn: 'Preventive checkups covering heart lipids, liver, kidney, blood sugar and vitamin reserves in one morning doorstep visit.',
        introHi: 'एक ही सुबह की होम विज़िट में हृदय, लिवर, किडनी, शुगर और विटामिन स्तरों की संपूर्ण निवारक जाँच।',
        imageSlot: 'careplan_men.png',
        icon: 'shield',
        packages: pkgs,
        tests,
        faqsEn: [
          {
            q: 'How often should men over 30 book a preventive checkup?',
            a: 'An annual baseline screen helps track lipids, HbA1c, liver and kidney markers before symptoms appear.',
          },
          {
            q: 'Are early morning fasting slots available?',
            a: 'Yes, trained collectors visit from 6 AM to 8 PM across serviceable Delhi NCR pincodes.',
          },
        ],
        faqsHi: [
          {
            q: '30 वर्ष से अधिक उम्र के पुरुषों को चेकअप कब कराना चाहिए?',
            a: 'लक्षण दिखने से पहले कोलेस्ट्रॉल, HbA1c, लिवर और किडनी की स्थिति समझने के लिए वर्ष में एक बार जाँच मददगार है।',
          },
          {
            q: 'क्या सुबह खाली पेट कलेक्शन स्लॉट उपलब्ध हैं?',
            a: 'हाँ, दिल्ली एनसीआर के सेवा क्षेत्रों में सुबह 6 बजे से रात 8 बजे तक होम कलेक्शन उपलब्ध है।',
          },
        ],
      };
    }

    if (slug === 'diabetes') {
      const dest = this.getDestination('Health Concern', 'diabetes');
      const pkgs = (dest?.livePackages || []).slice(0, 4);
      const tests = (dest?.liveTests || []).slice(0, 4);
      return {
        slug: 'diabetes',
        badgeEn: 'Sugar Care Campaign',
        badgeHi: 'डायबिटीज देखभाल अभियान',
        titleEn: 'Diabetes & Metabolic Care',
        titleHi: 'डायबिटीज और मेटाबॉलिक देखभाल',
        introEn: 'Track 3-month HbA1c averages, fasting glucose, kidney micro-markers and lipid balance together.',
        introHi: '3 महीने के HbA1c औसत, फास्टिंग शुगर, किडनी और कोलेस्ट्रॉल की एक साथ स्पष्ट जाँच।',
        imageSlot: 'concern_diabetes.png',
        icon: 'diabetes',
        packages: pkgs,
        tests,
        faqsEn: [
          {
            q: 'Does HbA1c require fasting?',
            a: 'HbA1c alone does not require fasting, though bundled panels with fasting blood sugar require 10–12 hours without food.',
          },
          {
            q: 'Do reports include plain-language guidance?',
            a: 'Yes, every eligible report includes Report Story explaining each value alongside lab ranges.',
          },
        ],
        faqsHi: [
          {
            q: 'क्या HbA1c के लिए खाली पेट रहना पड़ता है?',
            a: 'अकेले HbA1c के लिए उपवास की आवश्यकता नहीं होती, लेकिन फास्टिंग शुगर वाले पैकेज में 10–12 घंटे उपवास ज़रूरी है।',
          },
          {
            q: 'क्या रिपोर्ट में आसान शब्दों में विवरण मिलता है?',
            a: 'हाँ, हर योग्य रिपोर्ट के साथ रिपोर्ट स्टोरी शामिल होती है जो आसान भाषा में नतीजे समझाती है।',
          },
        ],
      };
    }

    if (slug === 'monsoon' || slug === 'monsoon_fever_season') {
      const dest = this.getDestination('Seasonal', 'monsoon_fever_season');
      const pkgs = (dest?.livePackages || []).slice(0, 4);
      const tests = allTests.filter((t) => t.category === 'Fever & Infection').slice(0, 4);
      return {
        slug: 'monsoon',
        badgeEn: 'Seasonal Health Alert',
        badgeHi: 'मौसमी स्वास्थ्य सतर्कता',
        titleEn: 'Monsoon & Fever Screening',
        titleHi: 'मानसून और बुखार स्क्रीनिंग',
        introEn: 'Early fever panels for persistent fever, fatigue, platelet tracking and seasonal immunity checks.',
        introHi: 'लगातार बुखार, कमजोरी, प्लेटलेट्स और मौसमी संक्रमण की समय पर जाँच के लिए उपयुक्त पैनल।',
        imageSlot: 'season_monsoon.png',
        icon: 'flask',
        packages: pkgs,
        tests,
        faqsEn: [
          {
            q: 'How fast are fever test results ready?',
            a: 'Core fever markers are typically reported within 12–24 hours in your Health Records.',
          },
          {
            q: 'Can these be collected at home?',
            a: 'Yes, all listed blood fever panels support safe single-use kit home sample collection.',
          },
        ],
        faqsHi: [
          {
            q: 'बुखार जाँच की रिपोर्ट कितने समय में आती है?',
            a: 'प्रमुख बुखार जाँचों की रिपोर्ट आमतौर पर 12 से 24 घंटे में हेल्थ रिकॉर्ड्स में आ जाती है।',
          },
          {
            q: 'क्या इनका सैंपल घर से लिया जा सकता है?',
            a: 'हाँ, सूचीबद्ध सभी ब्लड फीवर पैनल के लिए सुरक्षित होम कलेक्शन उपलब्ध है।',
          },
        ],
      };
    }

    // Default / winter campaign
    const winterDest = this.getDestination('Seasonal', 'winter') || this.getCurrentSeasonalDestinations()[0];
    const pkgs = (winterDest?.livePackages || allPkgs.filter((p) => p.popular)).slice(0, 4);
    const tests = allTests.filter((t) => t.concerns.includes('Immunity') || t.concerns.includes('Vitamins')).slice(0, 4);
    return {
      slug: 'winter',
      badgeEn: 'Seasonal Immunity & Wellness',
      badgeHi: 'सर्दियों की रोग प्रतिरोधक देखभाल',
      titleEn: winterDest?.title === 'Winter' ? 'Winter Immunity, Vitamins & Joint Care' : (winterDest?.title || 'Seasonal Preventive Care'),
      titleHi: 'सर्दियों की प्रतिरोधक क्षमता, विटामिन और जोड़ों की देखभाल',
      introEn: winterDest?.intro || 'Check Vitamin D, Vitamin B12, thyroid, blood sugar and heart wellness during colder months.',
      introHi: 'सर्दियों में विटामिन D, विटामिन B12, थायरॉयड, शुगर और हृदय स्वास्थ्य की समय पर जाँच करें।',
      imageSlot: winterDest?.imageSlot || 'season_winter.png',
      icon: 'vitamins',
      packages: pkgs,
      tests,
      faqsEn: [
        {
          q: 'Why check Vitamin D and B12 in winter?',
          a: 'Shorter winter sunlight hours often drop Vitamin D levels, affecting energy, bone comfort and immunity.',
        },
        {
          q: 'Can I book for my parents together?',
          a: 'Yes, select 2 or 4 members on any package to unlock multi-member pricing and a single home visit.',
        },
      ],
      faqsHi: [
        {
          q: 'सर्दियों में विटामिन D और B12 की जाँच क्यों ज़रूरी है?',
          a: 'धूप कम मिलने से विटामिन D का स्तर घट सकता है, जिससे थकान और जोड़ों में दर्द महसूस हो सकता है।',
        },
        {
          q: 'क्या माता-पिता दोनों के लिए एक साथ बुक कर सकते हैं?',
          a: 'हाँ, किसी भी पैकेज पर 2 या 4 सदस्य चुनकर एक ही विज़िट और बेहतर दर का लाभ लें।',
        },
      ],
    };
  },

  // Blueprint Section 4.12 Truthful Social Proof helpers
  formatBookingCountBadge(completedBookingsLast12Months: number, language: string = 'en'): string | null {
    if (!Number.isFinite(completedBookingsLast12Months) || completedBookingsLast12Months < 50) {
      return null;
    }
    let rounded: number;
    if (completedBookingsLast12Months < 100) {
      rounded = Math.floor(completedBookingsLast12Months / 10) * 10;
    } else if (completedBookingsLast12Months < 1000) {
      rounded = Math.floor(completedBookingsLast12Months / 50) * 50;
    } else {
      rounded = Math.floor(completedBookingsLast12Months / 100) * 100;
    }
    return language === 'hi' ? `${rounded}+ बुकिंग` : `${rounded}+ bookings`;
  },

  getRatingSummary(
    reviews: VerifiedReviewItem[],
    minForAverage: number = SROTAS_CONFIG.decisions.D14_reviews.minForAverage
  ): { average: number | null; count: number; isNew: boolean } {
    const valid = (reviews || []).filter((r) => r.verified && r.rating >= 1 && r.rating <= 5);
    const count = valid.length;
    if (count < minForAverage) {
      return { average: null, count, isNew: true };
    }
    const sum = valid.reduce((acc, r) => acc + r.rating, 0);
    return {
      average: Math.round((sum / count) * 10) / 10,
      count,
      isNew: false,
    };
  },

  getCleanLabName(name?: string): string {
    if (!name) return 'Srotas Partner Diagnostic Lab';
    return name
      .replace(/\s*\(demo[^)]*\)/gi, '')
      .replace(/\s*\bdemo\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
  },

  getVerifiedLabAccreditation(labId?: string): LabAccreditationInfo | null {
    const lab = (demoData.labs || []).find((l) => !labId || l.id === labId) || demoData.labs?.[0];
    if (!lab) return null;
    // Per Blueprint 4.12 RV6: Only show cert ID & validity if the lab record has a real, non-demo certificate
    if (!lab.certId || !lab.validUntil) return null;
    if (/demo|mc-0000|tc-0000/i.test(`${lab.certId} ${lab.accreditation}`)) return null;
    return {
      labName: this.getCleanLabName(lab.name),
      accreditation: lab.accreditation,
      certId: lab.certId,
      validUntil: lab.validUntil,
    };
  },

  hasLabTourVideo(): boolean {
    // Per Blueprint 4.12 RV7: Show "Inside Srotas labs" ONLY when real partner lab video/photo assets exist
    return false;
  },
};

export default dataService;
