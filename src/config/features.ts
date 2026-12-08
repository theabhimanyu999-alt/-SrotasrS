/**
 * Srotas Feature Flags (Blueprint Section 8) & Product Decisions (Blueprint Section 10)
 * Single source of truth for feature gating and product defaults.
 */

export interface FeatureFlags {
  doctors: boolean;
  teleConsult: boolean;
  payAtCollection: boolean;
  wellnessStore: boolean;
  govtPanels: boolean;
  corporate: boolean;
  partners: boolean;
  aiAssistant: boolean;
  dietPlan: boolean;
  compare: boolean;
  lowestPriceGuarantee: boolean; // not built
  luckyDraw: boolean; // never built
  demoData: boolean; // internal flag only; never show the word "demo" to users
  sathiNewTag: boolean;
}

export interface ProductDecisions {
  D1_hubName: string;
  D1_scoreName: string;
  D2_teleConsultAtLaunch: boolean;
  D3_payAtCollection: boolean;
  D4_welcomeSrotasCash: number;
  D6_wellnessStore: boolean;
  D7_freeRescheduleCancelCutoffHours: number;
  D8_aiAssistant: boolean;
  D9_collectionHours: {
    start: string;
    end: string;
    label: string;
    labelHi: string;
  };
  D10_luckyDraw: boolean;
  D11_referralRewardEach: number;
  D12_advisorHours: {
    start: string;
    end: string;
    label: string;
    labelHi: string;
  };
  D13_supportedLanguages: readonly ['en', 'hi'];
  D14_reviews: {
    minForAverage: number;
    verifiedBadge: boolean;
    allowPilotConsentTestimonials: boolean;
  };
  sathiNewBadge: {
    startDate: string;
    durationDays: number;
  };
  collectionPolicy: {
    freeThreshold: number;
    feeBelowThreshold: number;
    refundWindowText: string;
    refundWindowTextHi: string;
  };
  eligibility: {
    childMaxAgeYears: number;
    childFastingNoteMaxAge: number;
    seniorMinAgeYears: number;
    coupleFixedCount: number;
  };
  freeCollection: {
    minOrderAmount: number;
    feeBelowMin: number;
    termsSubpage: 'legal';
    termsDoc: 'terms';
  };
  callToBook: {
    collapseAfterMs: number;
    collapsedSizePx: number;
  };
  helplines: {
    teleManas: string;
    emergencyNumber: string;
    ambulanceNumber: string;
    advisorHours: string;
    advisorHoursHi: string;
  };
  doctorQuickFeeCap: number;
  doctorCheckInWindowMinutes: number;
  showMatchSuggestedTests: boolean;
  doctorFirstVisitOffer: {
    enabled: boolean;
    discountAmount: number;
    labelEn: string;
    labelHi: string; // needs translator review
  };
  doctorCoupons: Array<{
    code: string;
    flatDiscount: number;
    minFee: number;
    labelEn: string;
    labelHi: string; // needs translator review
  }>;
  doctorPreVisitTestsBySpecialty: Record<string, string[]>;
}

export interface SrotasConfig {
  flags: FeatureFlags;
  decisions: ProductDecisions;
}

export const SROTAS_CONFIG: SrotasConfig = {
  flags: {
    doctors: true,
    teleConsult: false,
    payAtCollection: false,
    wellnessStore: false,
    govtPanels: false,
    corporate: false,
    partners: false,
    aiAssistant: true,
    dietPlan: true,
    compare: false,
    lowestPriceGuarantee: false,
    luckyDraw: false,
    demoData: true,
    sathiNewTag: true,
  },
  decisions: {
    D1_hubName: 'My Health',
    D1_scoreName: 'Srotas Score',
    D2_teleConsultAtLaunch: false,
    D3_payAtCollection: false,
    D4_welcomeSrotasCash: 100,
    D6_wellnessStore: false,
    D7_freeRescheduleCancelCutoffHours: 2,
    D8_aiAssistant: true,
    D9_collectionHours: {
      start: '06:00',
      end: '20:00',
      label: '6 AM to 8 PM',
      labelHi: 'सुबह 6 से रात 8 बजे',
    },
    D10_luckyDraw: false,
    D11_referralRewardEach: 100,
    D12_advisorHours: {
      start: '07:00',
      end: '22:00',
      label: '7 AM to 10 PM',
      labelHi: 'सुबह 7 से रात 10 बजे',
    },
    D13_supportedLanguages: ['en', 'hi'] as const,
    D14_reviews: {
      minForAverage: 5,
      verifiedBadge: true,
      allowPilotConsentTestimonials: true,
    },
    sathiNewBadge: {
      startDate: '2026-12-01',
      durationDays: 14,
    },
    collectionPolicy: {
      freeThreshold: 999,
      feeBelowThreshold: 149,
      refundWindowText: '5 to 7 working days to original payment method',
      refundWindowTextHi: 'मूल भुगतान माध्यम में 5 से 7 कार्य दिवस',
    },
    eligibility: {
      childMaxAgeYears: 17,
      childFastingNoteMaxAge: 12,
      seniorMinAgeYears: 60,
      coupleFixedCount: 2,
    },
    freeCollection: {
      minOrderAmount: 999,
      feeBelowMin: 149,
      termsSubpage: 'legal',
      termsDoc: 'terms',
    },
    callToBook: {
      collapseAfterMs: 3000,
      collapsedSizePx: 52,
    },
    helplines: {
      teleManas: '14416',
      emergencyNumber: '112',
      ambulanceNumber: '108',
      advisorHours: '7 AM to 10 PM',
      advisorHoursHi: 'सुबह 7 से रात 10 बजे', // needs translator review
    },
    doctorQuickFeeCap: 700,
    doctorCheckInWindowMinutes: 60,
    showMatchSuggestedTests: true,
    doctorFirstVisitOffer: {
      enabled: false,
      discountAmount: 100,
      labelEn: 'First clinic visit savings',
      labelHi: 'पहली क्लिनिक विज़िट छूट', // needs translator review
    },
    doctorCoupons: [
      {
        code: 'SROTAS50',
        flatDiscount: 50,
        minFee: 300,
        labelEn: 'Rs 50 off clinic consultation',
        labelHi: 'क्लिनिक परामर्श पर Rs 50 की छूट', // needs translator review
      },
      {
        code: 'CARE100',
        flatDiscount: 100,
        minFee: 700,
        labelEn: 'Rs 100 off specialist consultation',
        labelHi: 'विशेषज्ञ परामर्श पर Rs 100 की छूट', // needs translator review
      },
    ],
    doctorPreVisitTestsBySpecialty: {
      'General Physician': ['T001', 'T006'],
      'Diabetes and Hormones': ['T009', 'T011'],
      Heart: ['T016', 'T006'],
      "Women's Health": ['T011', 'T041'],
      'Stomach and Liver': ['T025', 'T001'],
      'Urine and Kidney': ['T035', 'T039'],
      'Bones and Joints': ['T041', 'T042'],
      'Skin and Hair': ['T047', 'T041'],
      'Diet and Nutrition': ['T009', 'T042'],
    },
  },
};

export const featureFlags = SROTAS_CONFIG.flags;
export const appDecisions = SROTAS_CONFIG.decisions;

export function isFeatureEnabled(flag: keyof FeatureFlags): boolean {
  return Boolean(SROTAS_CONFIG.flags[flag]);
}

export function isSathiNewBadgeActive(now: Date = new Date()): boolean {
  if (!SROTAS_CONFIG.flags.sathiNewTag) return false;
  const { startDate, durationDays } = SROTAS_CONFIG.decisions.sathiNewBadge;
  const [y, m, d] = startDate.split('-').map(Number);
  if (!y || !m || !d || durationDays <= 0) return false;
  const startUtc = Date.UTC(y, m - 1, d);
  const nowUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const elapsedDays = Math.floor((nowUtc - startUtc) / 86400000);
  return elapsedDays >= 0 && elapsedDays < durationDays;
}

export default SROTAS_CONFIG;
