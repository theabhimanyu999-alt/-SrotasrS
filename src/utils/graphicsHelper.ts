import dataService, { PackageItem, DoctorItem, TestItem } from '../data/dataService';

export function getDoctorAsset(doctor: DoctorItem | string): string {
  const idOrName = typeof doctor === 'string' ? doctor : `${doctor.id} ${doctor.name}`;
  const lower = idOrName.toLowerCase();

  if (lower.includes('d1') || lower.includes('anita')) return 'doc-anita';
  if (lower.includes('d2') || lower.includes('rohan')) return 'doc-rohan';
  if (lower.includes('d3') || lower.includes('sunita')) return 'doc-sunita';
  if (lower.includes('d4') || lower.includes('arjun')) return 'doc-arjun';
  if (lower.includes('d5') || lower.includes('neha')) return 'doc-neha';
  if (lower.includes('d6') || lower.includes('vikram')) return 'doc-vikram';

  return 'doc-anita';
}

export function getPackageAsset(pkg: PackageItem | string): string {
  if (typeof pkg === 'string') {
    const lower = pkg.toLowerCase();
    if (lower.includes('senior') || lower.includes('elderly')) return 'pkg-senior';
    if (lower.includes('women')) return 'pkg-women';
    if (lower.includes('men')) return 'pkg-men';
    if (lower.includes('diabetes')) return 'pkg-diabetes';
    if (lower.includes('heart')) return 'pkg-heart';
    if (lower.includes('thyroid')) return 'pkg-thyroid';
    if (lower.includes('full body') || lower.includes('fullbody')) return 'pkg-fullbody';
    return 'pkg-basic';
  }

  const plan = (pkg.carePlan || '').toLowerCase();
  const gender = (pkg.gender || '').toLowerCase();
  const concerns = (pkg.concerns || []).map((c) => c.toLowerCase());

  if (plan.includes('elderly')) return 'pkg-senior';
  if (plan.includes('women') || gender === 'female') return 'pkg-women';
  if (plan.includes('men') || gender === 'male') return 'pkg-men';
  if (concerns.includes('diabetes')) return 'pkg-diabetes';
  if (concerns.includes('heart')) return 'pkg-heart';
  if (concerns.includes('thyroid')) return 'pkg-thyroid';
  if (pkg.tile === 'Full Body Checkup') return 'pkg-fullbody';

  return 'pkg-basic';
}

export function getConcernAsset(concern: string): string {
  const lower = concern.toLowerCase();
  if (lower.includes('heart') || lower.includes('hypertension')) return 'cat-heart';
  if (lower.includes('diabetes') || lower.includes('obesity')) return 'cat-diabetes';
  if (lower.includes('thyroid') || lower.includes('hormone') || lower.includes('pcod')) return 'cat-thyroid';
  if (lower.includes('liver') || lower.includes('jaundice') || lower.includes('digestion') || lower.includes('acidity')) return 'cat-liver';
  if (lower.includes('kidney')) return 'cat-kidney';
  if (lower.includes('vitamin') || lower.includes('immunity') || lower.includes('fatigue') || lower.includes('hair')) return 'cat-vitamins';
  if (lower.includes('women') || lower.includes('pregnancy') || lower.includes('infertility')) return 'cat-women';
  if (lower.includes('men')) return 'cat-men';
  if (lower.includes('kid') || lower.includes('child')) return 'cat-kids';
  if (lower.includes('senior') || lower.includes('bone') || lower.includes('joint') || lower.includes('arthritis') || lower.includes('cancer')) return 'cat-seniors';
  if (lower.includes('fever') || lower.includes('infection') || lower.includes('hepatitis') || lower.includes('std') || lower.includes('allergy')) return 'cat-fever';

  return 'cat-heart';
}

export function getCategoryAsset(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes('heart') || lower.includes('cardiac') || lower.includes('blood count')) return 'cat-heart';
  if (lower.includes('diabetes')) return 'cat-diabetes';
  if (lower.includes('thyroid') || lower.includes('hormone') || lower.includes('dna')) return 'cat-thyroid';
  if (lower.includes('liver') || lower.includes('digestive') || lower.includes('hepatitis')) return 'cat-liver';
  if (lower.includes('kidney') || lower.includes('urine') || lower.includes('ultrasound')) return 'cat-kidney';
  if (lower.includes('vitamin') || lower.includes('trace')) return 'cat-vitamins';
  if (lower.includes('pregnancy') || lower.includes('blood disorder')) return 'cat-women';
  if (lower.includes('mri') || lower.includes('ct') || lower.includes('pet')) return 'cat-men';
  if (lower.includes('bone') || lower.includes('joint') || lower.includes('cancer') || lower.includes('x-ray')) return 'cat-seniors';
  if (lower.includes('fever') || lower.includes('infection') || lower.includes('allergy') || lower.includes('food')) return 'cat-fever';

  return 'cat-heart';
}

export function getCategoryColor(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes('heart') || lower.includes('cardiac') || lower.includes('blood count')) return '#FF8FA3';
  if (lower.includes('diabetes')) return '#B9A4FF';
  if (lower.includes('thyroid') || lower.includes('hormone')) return '#09D1C7';
  if (lower.includes('liver') || lower.includes('digestive')) return '#E8A317';
  if (lower.includes('kidney') || lower.includes('urine')) return '#38BDF8';
  if (lower.includes('vitamin') || lower.includes('trace')) return '#46DFB1';
  if (lower.includes('pregnancy') || lower.includes('blood disorder')) return '#FB7185';
  if (lower.includes('bone') || lower.includes('joint') || lower.includes('cancer')) return '#84CC16';
  if (lower.includes('fever') || lower.includes('infection') || lower.includes('allergy')) return '#F97316';
  return '#0C6478';
}

export interface PackageAreaInfo {
  category: string;
  asset: string;
  color: string;
  count: number;
  tests: TestItem[];
}

export function getPackageAreas(pkg: PackageItem): PackageAreaInfo[] {
  const map = new Map<string, TestItem[]>();

  for (const tid of pkg.testIds || []) {
    const t = dataService.getTestById(tid);
    if (t) {
      const cat = t.category;
      if (!map.has(cat)) {
        map.set(cat, []);
      }
      map.get(cat)!.push(t);
    }
  }

  const areas: PackageAreaInfo[] = [];
  map.forEach((tests, category) => {
    areas.push({
      category,
      asset: getCategoryAsset(category),
      color: getCategoryColor(category),
      count: tests.length,
      tests,
    });
  });

  return areas;
}
