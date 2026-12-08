import dataService, { PackageItem, TestItem } from '../data/dataService';

export interface CategoryVisual {
  asset: string;
  tint: string;
}

export const CATEGORY_VISUAL_MAP: Record<string, CategoryVisual> = {
  'Blood Count & Basics': { asset: 'cat-heart', tint: '#FFD6DE' },
  'Diabetes': { asset: 'cat-diabetes', tint: '#E6DEFF' },
  'Heart & Cholesterol': { asset: 'cat-heart', tint: '#FFD6DE' },
  'Thyroid': { asset: 'cat-thyroid', tint: '#CFF6F3' },
  'Hormones': { asset: 'cat-thyroid', tint: '#CFF6F3' },
  'Liver': { asset: 'cat-liver', tint: '#FFE8B8' },
  'Digestive & Stool': { asset: 'cat-liver', tint: '#FFE8B8' },
  'Kidney & Urine': { asset: 'cat-kidney', tint: '#D6EBFF' },
  'Vitamins & Minerals': { asset: 'cat-vitamins', tint: '#D8F5DC' },
  'Trace Elements': { asset: 'cat-vitamins', tint: '#D8F5DC' },
  'Fever & Infection': { asset: 'cat-fever', tint: '#FFDCCF' },
  'Hepatitis & Viral': { asset: 'cat-liver', tint: '#FFE8B8' },
  'Cardiac & Coagulation': { asset: 'cat-heart', tint: '#FFD6DE' },
  'Blood Disorders': { asset: 'cat-women', tint: '#FFD9CC' },
  'Pregnancy & Fertility': { asset: 'cat-women', tint: '#FFD9CC' },
  'Allergy': { asset: 'cat-fever', tint: '#FFF3B8' },
  'Food Intolerance': { asset: 'cat-fever', tint: '#FFE8B8' },
  'Cancer Markers': { asset: 'cat-seniors', tint: '#DDE8DA' },
  'Joint & Autoimmune': { asset: 'cat-seniors', tint: '#E6DEFF' },
  'Infection Screening (STD)': { asset: 'cat-fever', tint: '#FFDCCF' },
  'DNA & Genetics': { asset: 'cat-thyroid', tint: '#E6DEFF' },
  'X-Ray': { asset: 'cat-seniors', tint: '#D5DDEA' },
  'Ultrasound': { asset: 'cat-kidney', tint: '#D6EBFF' },
  'CT Scan': { asset: 'cat-men', tint: '#D5DDEA' },
  'MRI Scan': { asset: 'cat-men', tint: '#E6DEFF' },
  'Heart & Lung Tests': { asset: 'cat-heart', tint: '#FFD6DE' },
  'Bone & Breast Imaging': { asset: 'cat-seniors', tint: '#DDE8DA' },
  'PET-CT': { asset: 'cat-men', tint: '#D5DDEA' },
};

export const GROUP_VISUAL_MAP: Record<string, CategoryVisual> = {
  'blood': { asset: 'cat-heart', tint: '#FFD6DE' },
  'specialized': { asset: 'cat-thyroid', tint: '#CFF6F3' },
  'fullbody': { asset: 'pkg-fullbody', tint: '#D8F5DC' },
  'scans': { asset: 'cat-men', tint: '#D5DDEA' },
};

export function getGroupVisual(groupId: string): CategoryVisual {
  const g = groupId.toLowerCase();
  return GROUP_VISUAL_MAP[g] || { asset: 'cat-heart', tint: '#FFD6DE' };
}

export function getCategoryVisual(category: string): CategoryVisual {
  if (CATEGORY_VISUAL_MAP[category]) {
    return CATEGORY_VISUAL_MAP[category];
  }
  const found = Object.keys(CATEGORY_VISUAL_MAP).find(
    (key) => key.toLowerCase() === category.toLowerCase()
  );
  if (found) return CATEGORY_VISUAL_MAP[found];

  const lower = category.toLowerCase();
  if (lower.includes('diabetes')) return { asset: 'cat-diabetes', tint: '#E6DEFF' };
  if (lower.includes('heart') || lower.includes('cardiac')) return { asset: 'cat-heart', tint: '#FFD6DE' };
  if (lower.includes('thyroid') || lower.includes('hormone')) return { asset: 'cat-thyroid', tint: '#CFF6F3' };
  if (lower.includes('liver') || lower.includes('digestive')) return { asset: 'cat-liver', tint: '#FFE8B8' };
  if (lower.includes('kidney') || lower.includes('urine')) return { asset: 'cat-kidney', tint: '#D6EBFF' };
  if (lower.includes('vitamin') || lower.includes('trace')) return { asset: 'cat-vitamins', tint: '#D8F5DC' };
  if (lower.includes('pregnancy') || lower.includes('women')) return { asset: 'cat-women', tint: '#FFD9CC' };
  if (lower.includes('bone') || lower.includes('joint') || lower.includes('cancer')) return { asset: 'cat-seniors', tint: '#DDE8DA' };
  if (lower.includes('fever') || lower.includes('infection')) return { asset: 'cat-fever', tint: '#FFDCCF' };

  return { asset: 'cat-heart', tint: '#FFD6DE' };
}

export function calculateSavings(mrp: number, packagePrice: number): number {
  const diff = mrp - packagePrice;
  return diff > 0 ? diff : 0;
}

export interface AreaCoveredInfo {
  category: string;
  asset: string;
  tint: string;
  count: number;
  tests: TestItem[];
}

export function getAreasCovered(pkg: PackageItem): AreaCoveredInfo[] {
  const orderedCategories: string[] = [];
  const categoryTestsMap = new Map<string, TestItem[]>();

  for (const testId of pkg.testIds || []) {
    const test = dataService.getTestById(testId);
    if (test) {
      const cat = test.category;
      if (!categoryTestsMap.has(cat)) {
        orderedCategories.push(cat);
        categoryTestsMap.set(cat, []);
      }
      categoryTestsMap.get(cat)!.push(test);
    }
  }

  return orderedCategories.map((cat) => {
    const visual = getCategoryVisual(cat);
    const tests = categoryTestsMap.get(cat) || [];
    return {
      category: cat,
      asset: visual.asset,
      tint: visual.tint,
      count: tests.length,
      tests,
    };
  });
}

export function formatFastingLabel(fasting: string, language: string = 'en'): string {
  if (!fasting) return language === 'hi' ? 'खाली पेट ज़रूरी नहीं' : 'No fasting';
  const trimmed = fasting.trim();
  const lower = trimmed.toLowerCase();

  if (lower === 'none' || lower.startsWith('usually not') || lower.includes('not required') || lower === 'no') {
    return language === 'hi' ? 'खाली पेट ज़रूरी नहीं' : 'No fasting';
  }

  const match = trimmed.match(/(\d+(?:\s*-\s*\d+)?)\s*(?:hours|hrs|hour|h)/i);
  if (match) {
    const hours = match[1].replace(/\s+/g, '');
    return language === 'hi' ? `${hours} घंटे` : `${hours} hrs`;
  }

  return language === 'hi' ? 'आवश्यक' : 'Required';
}

export function formatReportLabel(reportHours: number, language: string = 'en'): string {
  if (reportHours >= 72) {
    const days = Math.round(reportHours / 24);
    return language === 'hi' ? `रिपोर्ट ~${days} दिन` : `Report ~${days} days`;
  }
  return language === 'hi' ? `रिपोर्ट ~${reportHours} घंटे` : `Report ~${reportHours} hrs`;
}

export function getPackageCoverAsset(pkg: PackageItem): string {
  const plan = (pkg.carePlan || '').toLowerCase();
  const concerns = (pkg.concerns || []).map((c) => c.toLowerCase());
  const gender = (pkg.gender || '').toLowerCase();

  if (plan.includes('elderly')) return 'pkg-senior';
  if (plan.includes('women') || gender === 'female') return 'pkg-women';
  if (plan.includes('men') || gender === 'male') return 'pkg-men';
  if (concerns.includes('diabetes')) return 'pkg-diabetes';
  if (concerns.includes('heart')) return 'pkg-heart';
  if (concerns.includes('thyroid')) return 'pkg-thyroid';
  if (pkg.tile === 'Full Body Checkup') return 'pkg-fullbody';

  return 'pkg-basic';
}
