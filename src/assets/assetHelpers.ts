import { AssetKey } from './manifest';

/**
 * Maps lab test categories to cat-* asset keys according to the Srotas specification.
 */
export function categoryAsset(category?: string | null): AssetKey {
  if (!category) return 'cat-heart';
  const c = category.trim();

  switch (c) {
    case 'Haematology':
      return 'cat-heart';
    case 'Diabetes':
      return 'cat-diabetes';
    case 'Heart & Lipids':
      return 'cat-heart';
    case 'Thyroid':
      return 'cat-thyroid';
    case 'Hormones & Fertility':
      return 'cat-thyroid';
    case 'Liver':
      return 'cat-liver';
    case 'Digestive & Pancreas':
      return 'cat-liver';
    case 'Kidney':
      return 'cat-kidney';
    case 'Minerals & Electrolytes':
    case 'Vitamins':
    case 'Anaemia & Iron':
      return 'cat-vitamins';
    case "Women's Health & Hormones":
    case "Women's Health":
      return 'cat-women';
    case "Men's Health":
      return 'cat-men';
    case 'Bone & Joint':
    case 'Autoimmune':
    case 'Cancer Markers':
      return 'cat-seniors';
    case 'Fever & Infections':
    case 'Allergy':
    case 'Fever':
      return 'cat-fever';
    case 'Hepatitis & Screening':
      return 'cat-liver';
    case 'Coagulation':
      return 'cat-heart';
    case 'Urine & Stool':
      return 'cat-kidney';
    default:
      // Case-insensitive or partial matching fallback
      const lower = c.toLowerCase();
      if (lower.includes('digest') || lower.includes('pancrea') || lower.includes('liver') || lower.includes('hepatitis')) return 'cat-liver';
      if (lower.includes('hormone') || lower.includes('fertilit') || lower.includes('thyroid')) return 'cat-thyroid';
      if (lower.includes('diabet')) return 'cat-diabetes';
      if (lower.includes('kidney') || lower.includes('urine')) return 'cat-kidney';
      if (lower.includes('vitamin') || lower.includes('mineral') || lower.includes('iron')) return 'cat-vitamins';
      if (lower.includes('women')) return 'cat-women';
      if (lower.includes('men')) return 'cat-men';
      if (lower.includes('kid')) return 'cat-kids';
      if (lower.includes('senior') || lower.includes('bone') || lower.includes('joint') || lower.includes('cancer')) return 'cat-seniors';
      if (lower.includes('fever') || lower.includes('infect') || lower.includes('allerg')) return 'cat-fever';
      return 'cat-heart';
  }
}

/**
 * Maps catalogue v2 group ids to cat-* asset keys according to the Srotas specification:
 * blood-heart -> cat-heart; sugar-thyroid-hormones -> cat-diabetes; vitamins-minerals -> cat-vitamins;
 * organs -> cat-kidney; infections-immunity -> cat-fever; women-men -> cat-women; more -> cat-seniors.
 */
export function groupAsset(groupId?: string | null): AssetKey {
  if (!groupId) return 'cat-heart';
  const g = groupId.trim().toLowerCase();

  switch (g) {
    case 'blood':
      return 'cat-heart';
    case 'specialized':
      return 'cat-thyroid';
    case 'fullbody':
      return 'pkg-fullbody';
    case 'scans':
      return 'cat-kidney';
    case 'blood-heart':
      return 'cat-heart';
    case 'sugar-thyroid-hormones':
      return 'cat-diabetes';
    case 'vitamins-minerals':
      return 'cat-vitamins';
    case 'organs':
      return 'cat-kidney';
    case 'infections-immunity':
      return 'cat-fever';
    case 'women-men':
      return 'cat-women';
    case 'more':
      return 'cat-seniors';
    default:
      return 'cat-heart';
  }
}

/**
 * Maps package objects or strings to pkg-* asset keys.
 */
export function packageCover(pkg?: { name?: string; goal?: string; type?: string; [key: string]: unknown } | string | null): AssetKey {
  if (!pkg) return 'pkg-basic';

  const name = typeof pkg === 'string' ? pkg : (pkg.name || pkg.goal || pkg.type || '');
  const goal = typeof pkg === 'object' && pkg !== null && 'goal' in pkg ? String(pkg.goal || '') : '';
  const combined = `${name} ${goal}`.toLowerCase();

  if (combined.includes('full body') || combined.includes('fullbody')) {
    return 'pkg-fullbody';
  }
  if (combined.includes('women')) {
    return 'pkg-women';
  }
  if (combined.includes('men') && !combined.includes('women')) {
    return 'pkg-men';
  }
  if (combined.includes('diabet')) {
    return 'pkg-diabetes';
  }
  if (combined.includes('heart') || combined.includes('lipid')) {
    return 'pkg-heart';
  }
  if (combined.includes('thyroid')) {
    return 'pkg-thyroid';
  }
  if (combined.includes('senior') || combined.includes('elder')) {
    return 'pkg-senior';
  }
  if (combined.includes('general') || combined.includes('basic')) {
    return 'pkg-basic';
  }

  return 'pkg-basic';
}

/**
 * Maps doctor IDs (d1..d6) to doc-* asset keys, fallback to doc-anita.
 */
export function doctorAvatar(id?: string | null): AssetKey {
  if (!id) return 'doc-anita';
  const cleanId = id.trim().toLowerCase();

  switch (cleanId) {
    case 'd1':
      return 'doc-anita';
    case 'd2':
      return 'doc-rohan';
    case 'd3':
      return 'doc-sunita';
    case 'd4':
      return 'doc-arjun';
    case 'd5':
      return 'doc-neha';
    case 'd6':
      return 'doc-vikram';
    default:
      return 'doc-anita';
  }
}

/**
 * Maps doctor specialty names to spec-* asset keys.
 */
export function specialtyIcon(name?: string | null): AssetKey {
  if (!name) return 'spec-general';
  const cleanName = name.trim();

  switch (cleanName) {
    case 'General Medicine':
      return 'spec-general';
    case 'Endocrinology & Diabetes':
      return 'spec-endocrine';
    case 'Gynaecology':
    case 'Gynecology':
      return 'spec-gynae';
    case 'Paediatrics':
    case 'Pediatrics':
      return 'spec-paeds';
    case 'Dermatology':
      return 'spec-derma';
    case 'Orthopaedics':
    case 'Orthopedics':
      return 'spec-ortho';
    default:
      const lower = cleanName.toLowerCase();
      if (lower.includes('endocrin') || lower.includes('diabet')) return 'spec-endocrine';
      if (lower.includes('gyn')) return 'spec-gynae';
      if (lower.includes('paed') || lower.includes('ped')) return 'spec-paeds';
      if (lower.includes('derm')) return 'spec-derma';
      if (lower.includes('ortho')) return 'spec-ortho';
      return 'spec-general';
  }
}
