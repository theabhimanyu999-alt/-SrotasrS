import React, { useEffect, useState } from 'react';
import {
  Accessibility,
  Activity,
  AlertCircle,
  AlertTriangle,
  Apple,
  Award,
  Baby,
  BadgeCheck,
  BatteryLow,
  Bone,
  Brain,
  Briefcase,
  Bug,
  Cigarette,
  CircleDot,
  Clock,
  CloudRain,
  Coffee,
  Crown,
  Dna,
  Droplet,
  Droplets,
  Dumbbell,
  Eye,
  FileText,
  Filter,
  Flame,
  FlaskConical,
  Flower2,
  Gauge,
  Gem,
  Gift,
  Heart,
  HeartHandshake,
  HeartPulse,
  Home,
  Layers,
  Microscope,
  Moon,
  PawPrint,
  Pill,
  Pizza,
  Salad,
  Scale,
  Scan,
  ScanSearch,
  Scissors,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smile,
  Snowflake,
  Sofa,
  Soup,
  Sparkles,
  Sprout,
  Star,
  Stethoscope,
  Sun,
  Thermometer,
  ThermometerSun,
  Trees,
  TrendingUp,
  User,
  UserCheck,
  Users,
  Utensils,
  Wheat,
  Wind,
  Wine,
  Zap,
} from 'lucide-react';
import { getAssetUrl } from '../../assets/assetLoader';

export type HomeVisualIconName =
  | 'flask'
  | 'report'
  | 'doctor'
  | 'fever'
  | 'std'
  | 'vitamins'
  | 'diabetes'
  | 'heart'
  | 'thyroid'
  | 'kidney'
  | 'allergy'
  | 'liver'
  | 'joints'
  | 'bone'
  | 'fatigue'
  | 'acidity'
  | 'cancer'
  | 'anaemia'
  | 'hypertension'
  | 'obesity'
  | 'hormones'
  | 'arthritis'
  | 'hepatitis'
  | 'immunity'
  | 'jaundice'
  | 'digestion'
  | 'infections'
  | 'pregnancy'
  | 'infertility'
  | 'hair_fall'
  | 'skin_care'
  | 'pcod'
  | 'stomach'
  | 'pancreas'
  | 'brain'
  | 'lungs'
  | 'reproductive'
  | 'blood'
  | 'alcoholism'
  | 'anger'
  | 'eating_poorly'
  | 'heartburn'
  | 'junk_food'
  | 'low_iron_diet'
  | 'medicine_overuse'
  | 'poor_nutrition'
  | 'sleeplessness'
  | 'smoking'
  | 'stress'
  | 'zero_exercise'
  | 'women'
  | 'men'
  | 'kids'
  | 'seniors'
  | 'rx'
  | 'home'
  | 'fasting'
  | 'transit'
  | 'lab'
  | 'shield'
  | 'clock'
  | 'gift'
  | 'sparkles'
  | 'fitness'
  | 'meal'
  | 'wind'
  | 'award'
  | 'collector'
  | 'scan'
  | 'ultrasound'
  | 'ct_scan'
  | 'mri_scan'
  | 'pet_ct'
  | 'dna'
  | 'monsoon'
  | 'winter'
  | 'summer'
  | 'tier_star'
  | 'tier_crown'
  | 'tier_gem'
  | 'tier_briefcase'
  | 'tier_badge'
  | 'sprout'
  | 'trees'
  | 'paw_print'
  | 'wheat';

const ICON_MAP: Record<HomeVisualIconName, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  flask: FlaskConical,
  report: FileText,
  doctor: Stethoscope,
  fever: Thermometer,
  std: ShieldAlert,
  vitamins: Sun,
  diabetes: Droplet,
  heart: Heart,
  thyroid: Activity,
  kidney: Filter,
  allergy: Flower2,
  liver: Shield,
  joints: Layers,
  bone: Bone,
  fatigue: BatteryLow,
  acidity: Flame,
  cancer: ScanSearch,
  anaemia: HeartPulse,
  hypertension: Gauge,
  obesity: Scale,
  hormones: Sparkles,
  arthritis: Accessibility,
  hepatitis: AlertTriangle,
  immunity: ShieldCheck,
  jaundice: Eye,
  digestion: Utensils,
  infections: Bug,
  pregnancy: Baby,
  infertility: HeartHandshake,
  hair_fall: Scissors,
  skin_care: Smile,
  pcod: CircleDot,
  stomach: Soup,
  pancreas: TrendingUp,
  brain: Brain,
  lungs: Wind,
  reproductive: HeartHandshake,
  blood: Droplets,
  alcoholism: Wine,
  anger: Zap,
  eating_poorly: Pizza,
  heartburn: Flame,
  junk_food: Coffee,
  low_iron_diet: Apple,
  medicine_overuse: Pill,
  poor_nutrition: Salad,
  sleeplessness: Moon,
  smoking: Cigarette,
  stress: Brain,
  zero_exercise: Sofa,
  women: UserCheck,
  men: User,
  kids: Baby,
  seniors: Users,
  rx: FileText,
  home: Home,
  fasting: Clock,
  transit: Home,
  lab: Microscope,
  shield: ShieldCheck,
  clock: Clock,
  gift: Gift,
  sparkles: Sparkles,
  fitness: Dumbbell,
  meal: Utensils,
  wind: Wind,
  award: Award,
  collector: UserCheck,
  scan: Scan,
  ultrasound: ScanSearch,
  ct_scan: Layers,
  mri_scan: Brain,
  pet_ct: AlertCircle,
  dna: Dna,
  monsoon: CloudRain,
  winter: Snowflake,
  summer: ThermometerSun,
  tier_star: Star,
  tier_crown: Crown,
  tier_gem: Gem,
  tier_briefcase: Briefcase,
  tier_badge: BadgeCheck,
  sprout: Sprout,
  trees: Trees,
  paw_print: PawPrint,
  wheat: Wheat,
};

export interface DestinationVisualSpec {
  icon: HomeVisualIconName;
  gradient: string;
  assetKey?: string;
}

const CLEAN_TEAL_GRADIENT = 'linear-gradient(135deg, #0C6478 0%, #15919B 56%, #22A8AA 100%)';
const CLEAN_TEAL_EMERALD_GRADIENT = 'linear-gradient(135deg, #0C6478 0%, #12858E 56%, #1E9E6A 100%)';
const CLEAN_TEAL_MINT_GRADIENT = 'linear-gradient(135deg, #0E7083 0%, #15919B 56%, #2CB598 100%)';

const HEALTH_CONCERN_VISUALS: Record<string, DestinationVisualSpec> = {
  fever: { icon: 'fever', gradient: CLEAN_TEAL_GRADIENT, assetKey: 'cat-fever' },
  std: { icon: 'std', gradient: CLEAN_TEAL_GRADIENT },
  vitamins: { icon: 'vitamins', gradient: CLEAN_TEAL_MINT_GRADIENT, assetKey: 'cat-vitamins' },
  diabetes: { icon: 'diabetes', gradient: CLEAN_TEAL_GRADIENT, assetKey: 'cat-diabetes' },
  heart: { icon: 'heart', gradient: CLEAN_TEAL_GRADIENT, assetKey: 'cat-heart' },
  thyroid: { icon: 'thyroid', gradient: CLEAN_TEAL_MINT_GRADIENT, assetKey: 'cat-thyroid' },
  kidney: { icon: 'kidney', gradient: CLEAN_TEAL_GRADIENT, assetKey: 'cat-kidney' },
  allergy: { icon: 'allergy', gradient: CLEAN_TEAL_GRADIENT },
  liver: { icon: 'liver', gradient: CLEAN_TEAL_EMERALD_GRADIENT, assetKey: 'cat-liver' },
  joints: { icon: 'joints', gradient: CLEAN_TEAL_GRADIENT, assetKey: 'cat-seniors' },
  bone: { icon: 'bone', gradient: CLEAN_TEAL_GRADIENT, assetKey: 'cat-seniors' },
  fatigue: { icon: 'fatigue', gradient: CLEAN_TEAL_MINT_GRADIENT },
  acidity: { icon: 'acidity', gradient: CLEAN_TEAL_GRADIENT },
  cancer: { icon: 'cancer', gradient: CLEAN_TEAL_GRADIENT },
  anaemia: { icon: 'anaemia', gradient: CLEAN_TEAL_GRADIENT },
  hypertension: { icon: 'hypertension', gradient: CLEAN_TEAL_GRADIENT },
  obesity: { icon: 'obesity', gradient: CLEAN_TEAL_EMERALD_GRADIENT },
  hormones: { icon: 'hormones', gradient: CLEAN_TEAL_MINT_GRADIENT },
  arthritis: { icon: 'arthritis', gradient: CLEAN_TEAL_GRADIENT },
  hepatitis: { icon: 'hepatitis', gradient: CLEAN_TEAL_EMERALD_GRADIENT },
  immunity: { icon: 'immunity', gradient: CLEAN_TEAL_EMERALD_GRADIENT },
  jaundice: { icon: 'jaundice', gradient: CLEAN_TEAL_GRADIENT },
  digestion: { icon: 'digestion', gradient: CLEAN_TEAL_GRADIENT },
  infections: { icon: 'infections', gradient: CLEAN_TEAL_GRADIENT },
  pregnancy: { icon: 'pregnancy', gradient: CLEAN_TEAL_MINT_GRADIENT, assetKey: 'pkg-women' },
  infertility: { icon: 'infertility', gradient: CLEAN_TEAL_MINT_GRADIENT, assetKey: 'pkg-women' },
  hair_fall: { icon: 'hair_fall', gradient: CLEAN_TEAL_MINT_GRADIENT },
  skin_care: { icon: 'skin_care', gradient: CLEAN_TEAL_MINT_GRADIENT },
  pcod: { icon: 'pcod', gradient: CLEAN_TEAL_MINT_GRADIENT },
};

const ORGAN_VISUALS: Record<string, DestinationVisualSpec> = {
  heart: { icon: 'heart', gradient: CLEAN_TEAL_GRADIENT, assetKey: 'cat-heart' },
  liver: { icon: 'liver', gradient: CLEAN_TEAL_EMERALD_GRADIENT, assetKey: 'cat-liver' },
  kidney: { icon: 'kidney', gradient: CLEAN_TEAL_GRADIENT, assetKey: 'cat-kidney' },
  thyroid: { icon: 'thyroid', gradient: CLEAN_TEAL_MINT_GRADIENT, assetKey: 'cat-thyroid' },
  bone: { icon: 'bone', gradient: CLEAN_TEAL_GRADIENT, assetKey: 'cat-seniors' },
  stomach: { icon: 'stomach', gradient: CLEAN_TEAL_GRADIENT },
  pancreas: { icon: 'pancreas', gradient: CLEAN_TEAL_GRADIENT, assetKey: 'cat-diabetes' },
  brain: { icon: 'brain', gradient: CLEAN_TEAL_GRADIENT },
  lungs: { icon: 'lungs', gradient: CLEAN_TEAL_GRADIENT },
  reproductive: { icon: 'reproductive', gradient: CLEAN_TEAL_MINT_GRADIENT, assetKey: 'pkg-women' },
  blood: { icon: 'blood', gradient: CLEAN_TEAL_GRADIENT },
};

const LIFESTYLE_VISUALS: Record<string, DestinationVisualSpec> = {
  alcoholism: { icon: 'alcoholism', gradient: CLEAN_TEAL_GRADIENT },
  anger: { icon: 'anger', gradient: CLEAN_TEAL_MINT_GRADIENT },
  eating_poorly: { icon: 'eating_poorly', gradient: CLEAN_TEAL_GRADIENT },
  heartburn: { icon: 'heartburn', gradient: CLEAN_TEAL_GRADIENT },
  junk_food: { icon: 'junk_food', gradient: CLEAN_TEAL_GRADIENT },
  low_iron_diet: { icon: 'low_iron_diet', gradient: CLEAN_TEAL_EMERALD_GRADIENT },
  medicine_overuse: { icon: 'medicine_overuse', gradient: CLEAN_TEAL_GRADIENT },
  poor_nutrition: { icon: 'poor_nutrition', gradient: CLEAN_TEAL_MINT_GRADIENT },
  sleeplessness: { icon: 'sleeplessness', gradient: CLEAN_TEAL_GRADIENT },
  smoking: { icon: 'smoking', gradient: CLEAN_TEAL_GRADIENT },
  stress: { icon: 'stress', gradient: CLEAN_TEAL_GRADIENT },
  zero_exercise: { icon: 'zero_exercise', gradient: CLEAN_TEAL_EMERALD_GRADIENT },
};

const SCANS_VISUALS: Record<string, DestinationVisualSpec> = {
  x_ray: { icon: 'scan', gradient: CLEAN_TEAL_GRADIENT },
  ultrasound: { icon: 'ultrasound', gradient: CLEAN_TEAL_GRADIENT },
  ct_scan: { icon: 'ct_scan', gradient: CLEAN_TEAL_GRADIENT },
  mri_scan: { icon: 'mri_scan', gradient: CLEAN_TEAL_GRADIENT },
  heart_lung_tests: { icon: 'anaemia', gradient: CLEAN_TEAL_GRADIENT, assetKey: 'cat-heart' },
  bone_breast_imaging: { icon: 'bone', gradient: CLEAN_TEAL_MINT_GRADIENT, assetKey: 'cat-seniors' },
  pet_ct: { icon: 'pet_ct', gradient: CLEAN_TEAL_GRADIENT },
};

const TIER_VISUALS: Record<string, DestinationVisualSpec> = {
  basic: { icon: 'flask', gradient: CLEAN_TEAL_GRADIENT, assetKey: 'pkg-fullbody' },
  essential: { icon: 'tier_badge', gradient: CLEAN_TEAL_GRADIENT, assetKey: 'pkg-fullbody' },
  vital: { icon: 'anaemia', gradient: CLEAN_TEAL_GRADIENT, assetKey: 'pkg-fullbody' },
  advanced: { icon: 'award', gradient: CLEAN_TEAL_GRADIENT, assetKey: 'pkg-fullbody' },
  comprehensive: { icon: 'shield', gradient: CLEAN_TEAL_EMERALD_GRADIENT, assetKey: 'pkg-fullbody' },
  premium: { icon: 'tier_star', gradient: CLEAN_TEAL_MINT_GRADIENT, assetKey: 'pkg-fullbody' },
  life_maximiser: { icon: 'tier_crown', gradient: CLEAN_TEAL_GRADIENT, assetKey: 'pkg-fullbody' },
  life_maximiser_plus: { icon: 'tier_gem', gradient: CLEAN_TEAL_MINT_GRADIENT, assetKey: 'pkg-fullbody' },
  senior_care: { icon: 'seniors', gradient: CLEAN_TEAL_GRADIENT, assetKey: 'pkg-senior' },
  corporate: { icon: 'tier_briefcase', gradient: CLEAN_TEAL_GRADIENT },
};

export type ThumbTone =
  | 'teal'
  | 'blue'
  | 'pink'
  | 'amber'
  | 'green'
  | 'purple'
  | 'orange'
  | 'emerald'
  | 'slate';

export const ALLERGY_CARD_VISUALS: Record<
  string,
  { icon: HomeVisualIconName; thumbTone: ThumbTone; gradient: string }
> = {
  insects: {
    icon: 'infections',
    thumbTone: 'orange',
    gradient: CLEAN_TEAL_GRADIENT,
  },
  grass: {
    icon: 'sprout',
    thumbTone: 'green',
    gradient: CLEAN_TEAL_EMERALD_GRADIENT,
  },
  moulds_yeast: {
    icon: 'lab',
    thumbTone: 'purple',
    gradient: CLEAN_TEAL_GRADIENT,
  },
  veg_non_veg: {
    icon: 'digestion',
    thumbTone: 'emerald',
    gradient: CLEAN_TEAL_EMERALD_GRADIENT,
  },
  drugs: {
    icon: 'medicine_overuse',
    thumbTone: 'blue',
    gradient: CLEAN_TEAL_GRADIENT,
  },
  pets: {
    icon: 'paw_print',
    thumbTone: 'pink',
    gradient: CLEAN_TEAL_GRADIENT,
  },
  dust_mites: {
    icon: 'lungs',
    thumbTone: 'slate',
    gradient: CLEAN_TEAL_GRADIENT,
  },
  trees_weeds: {
    icon: 'trees',
    thumbTone: 'amber',
    gradient: CLEAN_TEAL_EMERALD_GRADIENT,
  },
  total_ige: {
    icon: 'std',
    thumbTone: 'teal',
    gradient: CLEAN_TEAL_GRADIENT,
  },
};

export function getAllergyCardVisual(slug: string, imageSlot?: string | null): {
  icon: HomeVisualIconName;
  thumbTone: ThumbTone;
  gradient: string;
} {
  const s = (slug || '').toLowerCase();
  if (ALLERGY_CARD_VISUALS[s]) return ALLERGY_CARD_VISUALS[s];
  const slot = (imageSlot || '').toLowerCase();
  if (slot.includes('insects')) return ALLERGY_CARD_VISUALS.insects;
  if (slot.includes('grass')) return ALLERGY_CARD_VISUALS.grass;
  if (slot.includes('moulds_yeast')) return ALLERGY_CARD_VISUALS.moulds_yeast;
  if (slot.includes('veg_non_veg')) return ALLERGY_CARD_VISUALS.veg_non_veg;
  if (slot.includes('drugs')) return ALLERGY_CARD_VISUALS.drugs;
  if (slot.includes('pets')) return ALLERGY_CARD_VISUALS.pets;
  if (slot.includes('dust_mites')) return ALLERGY_CARD_VISUALS.dust_mites;
  if (slot.includes('trees_weeds')) return ALLERGY_CARD_VISUALS.trees_weeds;
  if (slot.includes('total_ige')) return ALLERGY_CARD_VISUALS.total_ige;
  return { icon: 'allergy', thumbTone: 'teal', gradient: CLEAN_TEAL_GRADIENT };
}

export function getDestinationVisual(axis: string, _title: string, slug: string): DestinationVisualSpec {
  const slugKey = (slug || '').toLowerCase();
  const axisLower = (axis || '').toLowerCase();

  if (axisLower === 'allergy tests') {
    const v = getAllergyCardVisual(slugKey);
    return { icon: v.icon, gradient: v.gradient };
  }
  if (axisLower === 'food intolerance') {
    return { icon: 'wheat', gradient: CLEAN_TEAL_GRADIENT };
  }
  if (axisLower === 'health concern' && HEALTH_CONCERN_VISUALS[slugKey]) {
    return HEALTH_CONCERN_VISUALS[slugKey];
  }
  if (axisLower === 'organ' && ORGAN_VISUALS[slugKey]) {
    return ORGAN_VISUALS[slugKey];
  }
  if (axisLower === 'lifestyle' && LIFESTYLE_VISUALS[slugKey]) {
    return LIFESTYLE_VISUALS[slugKey];
  }
  if (axisLower === 'scans' && SCANS_VISUALS[slugKey]) {
    return SCANS_VISUALS[slugKey];
  }
  if (axisLower === 'full body tiers' && TIER_VISUALS[slugKey]) {
    return TIER_VISUALS[slugKey];
  }

  // Uniform icon style for all Gender & Age cards (Fix A)
  if (axisLower.includes('gender & age') && axisLower.includes('female')) {
    if (slugKey === 'up_to_12_yrs' || slugKey === 'girls_up_to_12_yrs') {
      return {
        icon: 'kids',
        gradient: CLEAN_TEAL_MINT_GRADIENT,
        assetKey: 'cat-kids',
      };
    }
    return {
      icon: 'women',
      gradient: CLEAN_TEAL_MINT_GRADIENT,
      assetKey: 'pkg-women',
    };
  }
  if (axisLower.includes('gender & age') && axisLower.includes('male')) {
    if (slugKey === 'up_to_12_yrs' || slugKey === 'boys_up_to_12_yrs') {
      return {
        icon: 'kids',
        gradient: CLEAN_TEAL_GRADIENT,
        assetKey: 'cat-kids',
      };
    }
    return {
      icon: 'men',
      gradient: CLEAN_TEAL_GRADIENT,
      assetKey: 'pkg-men',
    };
  }

  if (axisLower === 'care plans') {
    if (slugKey.includes('women')) return { icon: 'women', gradient: CLEAN_TEAL_MINT_GRADIENT, assetKey: 'pkg-women' };
    if (slugKey.includes('men')) return { icon: 'men', gradient: CLEAN_TEAL_GRADIENT, assetKey: 'pkg-men' };
    if (slugKey.includes('elderly')) return { icon: 'seniors', gradient: CLEAN_TEAL_GRADIENT, assetKey: 'pkg-senior' };
    if (slugKey.includes('kids')) return { icon: 'kids', gradient: CLEAN_TEAL_MINT_GRADIENT, assetKey: 'cat-kids' };
  }

  if (axisLower === 'seasonal') {
    if (slugKey.includes('monsoon')) return { icon: 'monsoon', gradient: CLEAN_TEAL_GRADIENT, assetKey: 'cat-fever' };
    if (slugKey.includes('winter')) return { icon: 'winter', gradient: CLEAN_TEAL_GRADIENT };
    if (slugKey.includes('summer')) return { icon: 'summer', gradient: CLEAN_TEAL_MINT_GRADIENT, assetKey: 'cat-vitamins' };
  }

  return HEALTH_CONCERN_VISUALS[slugKey] || ORGAN_VISUALS[slugKey] || LIFESTYLE_VISUALS[slugKey] || SCANS_VISUALS[slugKey] || {
    icon: 'flask',
    gradient: CLEAN_TEAL_GRADIENT,
  };
}

export function getTestCategoryIcon(category?: string | null, imageSlot?: string | null): HomeVisualIconName {
  const key = `${category || ''} ${imageSlot || ''}`.toLowerCase();
  if (key.includes('allergy_') || key.includes('foodintolerance')) {
    if (key.includes('foodintolerance')) return 'wheat';
    return getAllergyCardVisual('', imageSlot).icon;
  }
  if (key.includes('x_ray') || key.includes('x-ray') || key.includes('ultrasound') || key.includes('ct_scan') || key.includes('mri') || key.includes('pet_ct') || key.includes('imaging') || key.includes('scan')) {
    if (key.includes('ultrasound')) return 'ultrasound';
    if (key.includes('ct_scan') || key.includes('ct scan')) return 'ct_scan';
    if (key.includes('mri')) return 'mri_scan';
    if (key.includes('pet_ct')) return 'pet_ct';
    if (key.includes('heart_lung')) return 'lungs';
    if (key.includes('bone_breast')) return 'bone';
    return 'scan';
  }
  if (key.includes('diabetes') || key.includes('sugar')) return 'diabetes';
  if (key.includes('thyroid')) return 'thyroid';
  if (key.includes('heart') || key.includes('cholesterol') || key.includes('cardiac')) return 'heart';
  if (key.includes('liver') || key.includes('hepatitis')) return 'liver';
  if (key.includes('kidney') || key.includes('urine')) return 'kidney';
  if (key.includes('vitamin') || key.includes('mineral') || key.includes('trace')) return 'vitamins';
  if (key.includes('fever') || key.includes('infection') || key.includes('std')) return 'fever';
  if (key.includes('allergy') || key.includes('intolerance')) return 'allergy';
  if (key.includes('hormone') || key.includes('pregnancy') || key.includes('fertility')) return 'hormones';
  if (key.includes('joint') || key.includes('autoimmune') || key.includes('bone')) return 'bone';
  if (key.includes('cancer')) return 'cancer';
  if (key.includes('digestive') || key.includes('stool')) return 'digestion';
  if (key.includes('blood')) return 'blood';
  if (key.includes('dna') || key.includes('genetic')) return 'dna';
  return 'flask';
}

export function getPackageImageIcon(imageSlot?: string | null, pkgName?: string | null): HomeVisualIconName {
  const key = `${imageSlot || ''} ${pkgName || ''}`.toLowerCase();
  if (key.includes('pregnancy') || key.includes('antenatal')) return 'pregnancy';
  if (key.includes('women') || key.includes('mother') || key.includes('pcod')) return 'women';
  if (key.includes('men') || key.includes('father')) return 'men';
  if (key.includes('senior') || key.includes('elder')) return 'seniors';
  if (key.includes('kid')) return 'kids';
  if (key.includes('couple') || key.includes('marital')) return 'infertility';
  if (key.includes('corporate')) return 'tier_briefcase';
  if (key.includes('monsoon')) return 'monsoon';
  if (key.includes('winter')) return 'winter';
  if (key.includes('summer')) return 'summer';
  if (key.includes('organ_heart')) return 'heart';
  if (key.includes('organ_liver')) return 'liver';
  if (key.includes('organ_kidney')) return 'kidney';
  if (key.includes('organ_thyroid')) return 'thyroid';
  if (key.includes('organ_bone')) return 'bone';
  if (key.includes('organ_stomach')) return 'stomach';
  if (key.includes('organ_pancreas')) return 'diabetes';
  if (key.includes('organ_brain')) return 'brain';
  if (key.includes('organ_lungs')) return 'lungs';
  if (key.includes('organ_blood')) return 'blood';
  return 'shield';
}

export interface HomeArtworkProps {
  assetKey?: string;
  imageSlot?: string;
  icon: HomeVisualIconName;
  alt?: string;
  gradient?: string;
  accentColor?: string;
  iconClassName?: string;
  className?: string;
  iconSize?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'card' | 'tile' | 'avatar' | 'portrait' | 'age' | 'thumb';
  thumbTone?: ThumbTone;
  onImageStatusChange?: (loaded: boolean) => void;
}

export const HomeArtwork: React.FC<HomeArtworkProps> = ({
  assetKey,
  imageSlot,
  icon,
  alt = '',
  gradient = 'linear-gradient(135deg, #0C6478 0%, #15919B 56%, #22A8AA 100%)',
  accentColor = '#80EE98',
  iconClassName = '',
  className = '',
  iconSize = 'md',
  variant = 'card',
  thumbTone = 'teal',
  onImageStatusChange,
}) => {
  const [assetError, setAssetError] = useState(false);
  const [slotError, setSlotError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    setSlotError(false);
    setImgLoaded(false);
  }, [imageSlot]);

  useEffect(() => {
    setAssetError(false);
    setImgLoaded(false);
  }, [assetKey]);

  const assetUrl = assetKey ? getAssetUrl(assetKey) : null;
  const slotUrl = imageSlot ? `/assets/images/${imageSlot}` : null;
  const IconComp = ICON_MAP[icon] || FlaskConical;

  const activeImageUrl =
    slotUrl && !slotError
      ? slotUrl
      : assetUrl && !assetError && variant !== 'thumb' && variant !== 'age'
      ? assetUrl
      : null;

  useEffect(() => {
    onImageStatusChange?.(Boolean(activeImageUrl && imgLoaded));
  }, [activeImageUrl, imgLoaded, onImageStatusChange]);

  const handleImageError = () => {
    setImgLoaded(false);
    if (slotUrl && !slotError) {
      setSlotError(true);
    } else {
      setAssetError(true);
    }
  };

  const sizeMap = {
    sm: 'w-5 h-5',
    md: 'w-6 h-6',
    lg: 'w-10 h-10',
    xl: 'w-12 h-12',
  };

  const imageOverlay = activeImageUrl ? (
    <img
      src={activeImageUrl}
      alt={imgLoaded ? alt : ''}
      onLoad={(e) => {
        if (e.currentTarget.naturalWidth > 0) {
          setImgLoaded(true);
        } else {
          handleImageError();
        }
      }}
      onError={handleImageError}
      className={`absolute inset-0 w-full h-full object-cover z-20 transition-opacity duration-150 ${
        imgLoaded ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    />
  ) : null;

  if (variant === 'thumb' || variant === 'age') {
    const toneStyles =
      thumbTone === 'blue'
        ? { box: 'bg-[#DBEAFE]/80 border border-[#93C5FD]/40', icon: 'text-[#1D4ED8]' }
        : thumbTone === 'pink'
        ? { box: 'bg-[#FCE7F3]/85 border border-[#F9A8D4]/40', icon: 'text-[#BE185D]' }
        : thumbTone === 'amber'
        ? { box: 'bg-[#FEF3C7]/85 border border-[#FCD34D]/40', icon: 'text-[#B45309]' }
        : thumbTone === 'green'
        ? { box: 'bg-[#E4F7EE] border border-[#1E9E6A]/20', icon: 'text-[#167950]' }
        : thumbTone === 'purple'
        ? { box: 'bg-[#F3EEFF] border border-[#C4B5FD]/45', icon: 'text-[#6D28D9]' }
        : thumbTone === 'orange'
        ? { box: 'bg-[#FFEDD5] border border-[#FDBA74]/45', icon: 'text-[#C2410C]' }
        : thumbTone === 'emerald'
        ? { box: 'bg-[#E6F7F4] border border-[#6EE7B7]/45', icon: 'text-[#047857]' }
        : thumbTone === 'slate'
        ? { box: 'bg-[#EEF2F6] border border-[#CBD5E1]/60', icon: 'text-[#334155]' }
        : { box: 'bg-[#EAF6F6] border border-[#0C6478]/12', icon: 'text-[#0C6478]' };

    return (
      <div
        className={`relative overflow-hidden flex items-center justify-center ${toneStyles.box} ${className}`}
        aria-hidden={alt ? undefined : true}
      >
        <IconComp
          className={`relative z-10 ${toneStyles.icon} ${sizeMap[iconSize]} ${iconClassName}`}
          strokeWidth={1.85}
        />
        {imageOverlay}
      </div>
    );
  }

  if (variant === 'tile') {
    return (
      <div
        className={`relative overflow-hidden flex items-center justify-center ${className}`}
        style={{ background: gradient }}
        aria-hidden={alt ? undefined : true}
      >
        <div
          className="absolute -right-2 -bottom-2 w-10 h-10 rounded-full opacity-25 pointer-events-none"
          style={{ backgroundColor: accentColor }}
        />
        <IconComp
          className={`relative z-10 text-white ${sizeMap[iconSize]} ${iconClassName}`}
          strokeWidth={1.8}
        />
        {imageOverlay}
      </div>
    );
  }

  if (variant === 'avatar') {
    return (
      <div
        className={`relative overflow-hidden flex items-center justify-center ${className}`}
        style={{ background: gradient }}
        aria-hidden={alt ? undefined : true}
      >
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 28% 24%, ${accentColor}, transparent 68%)`,
          }}
        />
        <IconComp
          className={`relative z-10 text-white ${sizeMap[iconSize]} ${iconClassName}`}
          strokeWidth={1.75}
        />
        {imageOverlay}
      </div>
    );
  }

  if (variant === 'portrait') {
    return (
      <div
        className={`relative overflow-hidden flex items-center justify-center ${className}`}
        style={{ background: gradient }}
        aria-hidden={alt ? undefined : true}
      >
        <div
          className="absolute -top-6 -right-6 w-28 h-28 rounded-full opacity-25 pointer-events-none"
          style={{ background: `radial-gradient(circle, ${accentColor}, transparent 70%)` }}
        />
        <div
          className="absolute -bottom-8 -left-6 w-24 h-24 rounded-full opacity-20 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #46DFB1, transparent 70%)' }}
        />
        <IconComp
          className={`relative z-10 text-white/95 -translate-y-4 ${sizeMap[iconSize]} ${iconClassName}`}
          strokeWidth={1.65}
        />
        {imageOverlay}
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center ${className}`}
      style={{ background: gradient }}
      aria-hidden={alt ? undefined : true}
    >
      <div
        className="absolute -top-8 -right-8 w-36 h-36 rounded-full opacity-20 pointer-events-none"
        style={{ background: `radial-gradient(circle, ${accentColor}, transparent 70%)` }}
      />
      <div
        className="absolute bottom-0 left-0 w-28 h-28 rounded-full opacity-15 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #9FE9E2, transparent 70%)' }}
      />
      <div className="relative z-10 w-16 h-16 rounded-full bg-white/12 border border-white/20 flex items-center justify-center">
        <IconComp
          className={`text-white/95 ${sizeMap[iconSize]} ${iconClassName}`}
          strokeWidth={1.65}
        />
      </div>
      {imageOverlay}
    </div>
  );
};

export default HomeArtwork;
