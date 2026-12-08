export type AssetGroup =
  | 'brand'
  | 'onboarding'
  | 'hero'
  | 'category'
  | 'trust'
  | 'step'
  | 'states'
  | 'package'
  | 'scene'
  | 'avatar'
  | 'specialty'
  | 'pattern';

export type AssetKey =
  // Brand (3)
  | 'brand-logo-mark'
  | 'brand-app-icon'
  | 'brand-splash-bg'
  // Onboarding (3)
  | 'onboarding-1-book'
  | 'onboarding-2-doorstep'
  | 'onboarding-3-report'
  // Hero (4)
  | 'hero-free-collection'
  | 'hero-understand-reports'
  | 'hero-clinic-visit'
  | 'hero-dengue-season'
  // Category (11)
  | 'cat-heart'
  | 'cat-diabetes'
  | 'cat-thyroid'
  | 'cat-liver'
  | 'cat-kidney'
  | 'cat-vitamins'
  | 'cat-women'
  | 'cat-men'
  | 'cat-kids'
  | 'cat-seniors'
  | 'cat-fever'
  // Trust (4)
  | 'trust-home'
  | 'trust-lab'
  | 'trust-report'
  | 'trust-clinic'
  // Step (4)
  | 'step-book'
  | 'step-collector'
  | 'step-sample'
  | 'step-report'
  // States (7)
  | 'state-empty-search'
  | 'state-empty-orders'
  | 'state-empty-reports'
  | 'state-empty-cart'
  | 'state-offline'
  | 'success-booked'
  | 'success-appointment'
  // Package (8)
  | 'pkg-basic'
  | 'pkg-fullbody'
  | 'pkg-women'
  | 'pkg-men'
  | 'pkg-diabetes'
  | 'pkg-heart'
  | 'pkg-thyroid'
  | 'pkg-senior'
  // Scene (5)
  | 'scene-sample-transit'
  | 'scene-lab-processing'
  | 'scene-report-ready'
  | 'scene-centre-pickup'
  | 'scene-fasting'
  // Avatar (7)
  | 'doc-anita'
  | 'doc-rohan'
  | 'doc-sunita'
  | 'doc-arjun'
  | 'doc-neha'
  | 'doc-vikram'
  | 'collector'
  // Specialty (6)
  | 'spec-general'
  | 'spec-endocrine'
  | 'spec-gynae'
  | 'spec-paeds'
  | 'spec-derma'
  | 'spec-ortho'
  // Pattern & Texture
  | 'pattern-soft'
  | 'texture-grain'
  | 'texture-paper'
  | 'pattern-jaali'
  | 'pattern-dots'
  | 'divider-wave'
  // Seal
  | 'seal-lab';

export interface AssetManifestItem {
  key: AssetKey;
  group: AssetGroup;
  ratio: '1:1' | '4:5' | '2:1' | '16:9' | '4:3' | '9:19' | '6:1';
  width: number;
  height: number;
  objectPosition: string;
  fallbackGradient: string;
  altKey: string;
}

export const GROUP_GRADIENTS: Record<AssetGroup, string> = {
  brand: 'linear-gradient(135deg, #0C6478 0%, #213A58 100%)',
  trust: 'linear-gradient(135deg, #0C6478 0%, #213A58 100%)',
  onboarding: 'linear-gradient(135deg, #09D1C7 0%, #0C6478 100%)',
  hero: 'linear-gradient(135deg, #09D1C7 0%, #0C6478 100%)',
  category: 'linear-gradient(135deg, #46DFB1 0%, #15919B 100%)',
  step: 'linear-gradient(135deg, #46DFB1 0%, #15919B 100%)',
  specialty: 'linear-gradient(135deg, #46DFB1 0%, #15919B 100%)',
  states: 'linear-gradient(135deg, #EAF6F6 0%, #CFF6F3 100%)',
  package: 'linear-gradient(135deg, #46DFB1 0%, #0C6478 100%)',
  scene: 'linear-gradient(135deg, #B9A4FF 0%, #09D1C7 100%)',
  avatar: 'linear-gradient(135deg, #CFF6F3 0%, #46DFB1 100%)',
  pattern: 'linear-gradient(135deg, #F4FAFA 0%, #EAF6F6 100%)',
};

export const GROUP_LABELS: Record<AssetGroup, string> = {
  brand: 'Brand & Identity',
  onboarding: 'Onboarding Flow',
  hero: 'Hero Banners',
  category: 'Health Categories',
  trust: 'Trust Badges',
  step: 'Sample Collection Steps',
  states: 'Empty & Success States',
  package: 'Health Packages',
  scene: 'Clinical & Lab Scenes',
  avatar: 'Doctor & Staff Avatars',
  specialty: 'Doctor Specialties',
  pattern: 'Background Patterns',
};

export const ASSET_MANIFEST: Record<AssetKey, AssetManifestItem> = {
  // Brand
  'brand-logo-mark': {
    key: 'brand-logo-mark',
    group: 'brand',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.brand,
    altKey: 'brand_logo_mark',
  },
  'brand-app-icon': {
    key: 'brand-app-icon',
    group: 'brand',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.brand,
    altKey: 'brand_app_icon',
  },
  'brand-splash-bg': {
    key: 'brand-splash-bg',
    group: 'brand',
    ratio: '9:19',
    width: 360,
    height: 760,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.brand,
    altKey: 'brand_splash_bg',
  },

  // Onboarding (4:5)
  'onboarding-1-book': {
    key: 'onboarding-1-book',
    group: 'onboarding',
    ratio: '4:5',
    width: 400,
    height: 500,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.onboarding,
    altKey: 'onboarding_1_book',
  },
  'onboarding-2-doorstep': {
    key: 'onboarding-2-doorstep',
    group: 'onboarding',
    ratio: '4:5',
    width: 400,
    height: 500,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.onboarding,
    altKey: 'onboarding_2_doorstep',
  },
  'onboarding-3-report': {
    key: 'onboarding-3-report',
    group: 'onboarding',
    ratio: '4:5',
    width: 400,
    height: 500,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.onboarding,
    altKey: 'onboarding_3_report',
  },

  // Hero (2:1, objectPosition right center)
  'hero-free-collection': {
    key: 'hero-free-collection',
    group: 'hero',
    ratio: '2:1',
    width: 600,
    height: 300,
    objectPosition: 'right center',
    fallbackGradient: GROUP_GRADIENTS.hero,
    altKey: 'hero_free_collection',
  },
  'hero-understand-reports': {
    key: 'hero-understand-reports',
    group: 'hero',
    ratio: '2:1',
    width: 600,
    height: 300,
    objectPosition: 'right center',
    fallbackGradient: GROUP_GRADIENTS.hero,
    altKey: 'hero_understand_reports',
  },
  'hero-clinic-visit': {
    key: 'hero-clinic-visit',
    group: 'hero',
    ratio: '2:1',
    width: 600,
    height: 300,
    objectPosition: 'right center',
    fallbackGradient: GROUP_GRADIENTS.hero,
    altKey: 'hero_clinic_visit',
  },
  'hero-dengue-season': {
    key: 'hero-dengue-season',
    group: 'hero',
    ratio: '2:1',
    width: 600,
    height: 300,
    objectPosition: 'right center',
    fallbackGradient: GROUP_GRADIENTS.hero,
    altKey: 'hero_dengue_season',
  },

  // Category (1:1)
  'cat-heart': {
    key: 'cat-heart',
    group: 'category',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.category,
    altKey: 'cat_heart',
  },
  'cat-diabetes': {
    key: 'cat-diabetes',
    group: 'category',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.category,
    altKey: 'cat_diabetes',
  },
  'cat-thyroid': {
    key: 'cat-thyroid',
    group: 'category',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.category,
    altKey: 'cat_thyroid',
  },
  'cat-liver': {
    key: 'cat-liver',
    group: 'category',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.category,
    altKey: 'cat_liver',
  },
  'cat-kidney': {
    key: 'cat-kidney',
    group: 'category',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.category,
    altKey: 'cat_kidney',
  },
  'cat-vitamins': {
    key: 'cat-vitamins',
    group: 'category',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.category,
    altKey: 'cat_vitamins',
  },
  'cat-women': {
    key: 'cat-women',
    group: 'category',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.category,
    altKey: 'cat_women',
  },
  'cat-men': {
    key: 'cat-men',
    group: 'category',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.category,
    altKey: 'cat_men',
  },
  'cat-kids': {
    key: 'cat-kids',
    group: 'category',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.category,
    altKey: 'cat_kids',
  },
  'cat-seniors': {
    key: 'cat-seniors',
    group: 'category',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.category,
    altKey: 'cat_seniors',
  },
  'cat-fever': {
    key: 'cat-fever',
    group: 'category',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.category,
    altKey: 'cat_fever',
  },

  // Trust (1:1)
  'trust-home': {
    key: 'trust-home',
    group: 'trust',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.trust,
    altKey: 'trust_home',
  },
  'trust-lab': {
    key: 'trust-lab',
    group: 'trust',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.trust,
    altKey: 'trust_lab',
  },
  'trust-report': {
    key: 'trust-report',
    group: 'trust',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.trust,
    altKey: 'trust_report',
  },
  'trust-clinic': {
    key: 'trust-clinic',
    group: 'trust',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.trust,
    altKey: 'trust_clinic',
  },

  // Step (1:1)
  'step-book': {
    key: 'step-book',
    group: 'step',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.step,
    altKey: 'step_book',
  },
  'step-collector': {
    key: 'step-collector',
    group: 'step',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.step,
    altKey: 'step_collector',
  },
  'step-sample': {
    key: 'step-sample',
    group: 'step',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.step,
    altKey: 'step_sample',
  },
  'step-report': {
    key: 'step-report',
    group: 'step',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.step,
    altKey: 'step_report',
  },

  // States (1:1)
  'state-empty-search': {
    key: 'state-empty-search',
    group: 'states',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.states,
    altKey: 'state_empty_search',
  },
  'state-empty-orders': {
    key: 'state-empty-orders',
    group: 'states',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.states,
    altKey: 'state_empty_orders',
  },
  'state-empty-reports': {
    key: 'state-empty-reports',
    group: 'states',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.states,
    altKey: 'state_empty_reports',
  },
  'state-empty-cart': {
    key: 'state-empty-cart',
    group: 'states',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.states,
    altKey: 'state_empty_cart',
  },
  'state-offline': {
    key: 'state-offline',
    group: 'states',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.states,
    altKey: 'state_offline',
  },
  'success-booked': {
    key: 'success-booked',
    group: 'states',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.states,
    altKey: 'success_booked',
  },
  'success-appointment': {
    key: 'success-appointment',
    group: 'states',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.states,
    altKey: 'success_appointment',
  },

  // Package (16:9)
  'pkg-basic': {
    key: 'pkg-basic',
    group: 'package',
    ratio: '16:9',
    width: 640,
    height: 360,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.package,
    altKey: 'pkg_basic',
  },
  'pkg-fullbody': {
    key: 'pkg-fullbody',
    group: 'package',
    ratio: '16:9',
    width: 640,
    height: 360,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.package,
    altKey: 'pkg_fullbody',
  },
  'pkg-women': {
    key: 'pkg-women',
    group: 'package',
    ratio: '16:9',
    width: 640,
    height: 360,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.package,
    altKey: 'pkg_women',
  },
  'pkg-men': {
    key: 'pkg-men',
    group: 'package',
    ratio: '16:9',
    width: 640,
    height: 360,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.package,
    altKey: 'pkg_men',
  },
  'pkg-diabetes': {
    key: 'pkg-diabetes',
    group: 'package',
    ratio: '16:9',
    width: 640,
    height: 360,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.package,
    altKey: 'pkg_diabetes',
  },
  'pkg-heart': {
    key: 'pkg-heart',
    group: 'package',
    ratio: '16:9',
    width: 640,
    height: 360,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.package,
    altKey: 'pkg_heart',
  },
  'pkg-thyroid': {
    key: 'pkg-thyroid',
    group: 'package',
    ratio: '16:9',
    width: 640,
    height: 360,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.package,
    altKey: 'pkg_thyroid',
  },
  'pkg-senior': {
    key: 'pkg-senior',
    group: 'package',
    ratio: '16:9',
    width: 640,
    height: 360,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.package,
    altKey: 'pkg_senior',
  },

  // Scene (4:3)
  'scene-sample-transit': {
    key: 'scene-sample-transit',
    group: 'scene',
    ratio: '4:3',
    width: 400,
    height: 300,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.scene,
    altKey: 'scene_sample_transit',
  },
  'scene-lab-processing': {
    key: 'scene-lab-processing',
    group: 'scene',
    ratio: '4:3',
    width: 400,
    height: 300,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.scene,
    altKey: 'scene_lab_processing',
  },
  'scene-report-ready': {
    key: 'scene-report-ready',
    group: 'scene',
    ratio: '4:3',
    width: 400,
    height: 300,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.scene,
    altKey: 'scene_report_ready',
  },
  'scene-centre-pickup': {
    key: 'scene-centre-pickup',
    group: 'scene',
    ratio: '4:3',
    width: 400,
    height: 300,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.scene,
    altKey: 'scene_centre_pickup',
  },
  'scene-fasting': {
    key: 'scene-fasting',
    group: 'scene',
    ratio: '4:3',
    width: 400,
    height: 300,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.scene,
    altKey: 'scene_fasting',
  },

  // Avatar (1:1)
  'doc-anita': {
    key: 'doc-anita',
    group: 'avatar',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.avatar,
    altKey: 'doc_anita',
  },
  'doc-rohan': {
    key: 'doc-rohan',
    group: 'avatar',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.avatar,
    altKey: 'doc_rohan',
  },
  'doc-sunita': {
    key: 'doc-sunita',
    group: 'avatar',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.avatar,
    altKey: 'doc_sunita',
  },
  'doc-arjun': {
    key: 'doc-arjun',
    group: 'avatar',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.avatar,
    altKey: 'doc_arjun',
  },
  'doc-neha': {
    key: 'doc-neha',
    group: 'avatar',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.avatar,
    altKey: 'doc_neha',
  },
  'doc-vikram': {
    key: 'doc-vikram',
    group: 'avatar',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.avatar,
    altKey: 'doc_vikram',
  },
  collector: {
    key: 'collector',
    group: 'avatar',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.avatar,
    altKey: 'collector',
  },

  // Specialty (1:1)
  'spec-general': {
    key: 'spec-general',
    group: 'specialty',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.specialty,
    altKey: 'spec_general',
  },
  'spec-endocrine': {
    key: 'spec-endocrine',
    group: 'specialty',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.specialty,
    altKey: 'spec_endocrine',
  },
  'spec-gynae': {
    key: 'spec-gynae',
    group: 'specialty',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.specialty,
    altKey: 'spec_gynae',
  },
  'spec-paeds': {
    key: 'spec-paeds',
    group: 'specialty',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.specialty,
    altKey: 'spec_paeds',
  },
  'spec-derma': {
    key: 'spec-derma',
    group: 'specialty',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.specialty,
    altKey: 'spec_derma',
  },
  'spec-ortho': {
    key: 'spec-ortho',
    group: 'specialty',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.specialty,
    altKey: 'spec_ortho',
  },

  // Pattern (1:1 & 6:1)
  'pattern-soft': {
    key: 'pattern-soft',
    group: 'pattern',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.pattern,
    altKey: 'pattern_soft',
  },
  'texture-grain': {
    key: 'texture-grain',
    group: 'pattern',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: 'linear-gradient(135deg, #FBF8F3 0%, #F4FAFA 100%)',
    altKey: 'texture_grain',
  },
  'texture-paper': {
    key: 'texture-paper',
    group: 'pattern',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: 'linear-gradient(135deg, #FBF8F3 0%, #EAF6F6 100%)',
    altKey: 'texture_paper',
  },
  'pattern-jaali': {
    key: 'pattern-jaali',
    group: 'pattern',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: 'linear-gradient(135deg, #F4FAFA 0%, #EAF6F6 100%)',
    altKey: 'pattern_jaali',
  },
  'pattern-dots': {
    key: 'pattern-dots',
    group: 'pattern',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: 'linear-gradient(135deg, #F4FAFA 0%, #EAF6F6 100%)',
    altKey: 'pattern_dots',
  },
  'divider-wave': {
    key: 'divider-wave',
    group: 'pattern',
    ratio: '6:1',
    width: 600,
    height: 100,
    objectPosition: 'center',
    fallbackGradient: 'linear-gradient(90deg, rgba(9,209,199,0.25) 0%, rgba(70,223,177,0.25) 100%)',
    altKey: 'divider_wave',
  },
  'seal-lab': {
    key: 'seal-lab',
    group: 'trust',
    ratio: '1:1',
    width: 256,
    height: 256,
    objectPosition: 'center',
    fallbackGradient: GROUP_GRADIENTS.trust,
    altKey: 'seal_lab',
  },
};

export const ALL_ASSET_KEYS: AssetKey[] = Object.keys(ASSET_MANIFEST) as AssetKey[];
