import React, { useState, useMemo } from 'react';
import {
  ArrowRight,
  Plus,
  Check,
  Phone,
  FileUp,
  Stethoscope,
  ChevronRight,
  Clock,
  Droplet,
  ShieldCheck,
  X,
  HelpCircle,
  MessageCircle,
  Sparkles,
  Info,
  Calendar,
  Layers,
  ArrowUpRight,
} from 'lucide-react';
import { useApp } from '../state/AppContext';
import { formatUiDate } from '../utils/formatters';
import { brand } from '../config/brand';
import dataService, {
  TestItem,
  PackageItem,
  DoctorItem,
  CatalogueGroup,
} from '../data/dataService';
import { formatPrice } from '../utils/formatters';
import {
  formatFastingLabel,
  formatReportLabel,
  getCategoryVisual,
  getPackageCoverAsset,
} from '../utils/careHelpers';
import CollectionTicks from './CollectionTicks';
import { isHomeAvailable } from '../utils/collectionHelper';
import { groupAsset, categoryAsset } from '../assets/assetHelpers';
import { getDoctorAsset } from '../utils/graphicsHelper';
import { useCardTap, stopCardPropagation } from '../utils/cardTapHelper';
import { formatDemoLabel } from '../config/demo';
import AuroraGraphic from './AuroraGraphic';

export interface ExploreMoreContext {
  type:
    | 'testDetail'
    | 'packageDetail'
    | 'doctorProfile'
    | 'comparePackages'
    | 'cart'
    | 'bookingConfirmation'
    | 'reportStory';
  id?: string;
  packageIds?: string[];
  data?: {
    items?: string[];
    hasFasting?: boolean;
    [key: string]: any;
  };
}

export interface ExploreMoreProps {
  context: ExploreMoreContext;
  onSelectTest?: (test: TestItem) => void;
  onSelectPackage?: (pkg: PackageItem) => void;
  onSelectDoctor?: (doctor: DoctorItem) => void;
  onOpenCart?: () => void;
  className?: string;
}

/* =====================================================================
 * SECTION CAROUSEL TEST CARD
 * ===================================================================== */
const CarouselTestCard: React.FC<{
  test: TestItem;
  inCart: boolean;
  onOpen: (test: TestItem) => void;
  onAdd: (test: TestItem) => void;
  strings: any;
}> = ({ test, inCart, onOpen, onAdd, strings }) => {
  const { language } = useApp();
  const cardTap = useCardTap(() => onOpen(test));
  const { tint: catTint } = getCategoryVisual(test.category);
  const catGraphic = categoryAsset(test.category);

  return (
    <div
      {...cardTap}
      role="link"
      tabIndex={0}
      aria-label={language === 'hi' ? `${dataService.getTestName(test, language)} के विवरण खोलें` : `Open details for ${test.name}`}
      className="min-w-[240px] max-w-[250px] snap-start shrink-0 bg-white rounded-[22px] p-3.5 border border-[#0C6478]/12 flex flex-col justify-between shadow-2xs hover:shadow-xs transition-all duration-150 active:scale-[0.985] cursor-pointer select-none"
    >
      <div>
        <div className="flex items-center gap-2 mb-2">
          <AuroraGraphic
            name={catGraphic}
            width={32}
            height={32}
            aspect="w-8 h-8"
            className="!rounded-full shrink-0 shadow-2xs"
          />
          <div className="min-w-0 flex-1">
            <span
              className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full truncate max-w-full text-[#213A58]"
              style={{ backgroundColor: `${catTint}40` }}
            >
              {dataService.getCategoryName(test.category, language)}
            </span>
          </div>
        </div>

        <h4 className="text-[13px] font-bold text-[#213A58] font-heading line-clamp-2 leading-snug">
          {dataService.getTestName(test, language)}
        </h4>

        <div className="flex items-center gap-2 text-[11px] text-[#5B7186] mt-1.5 flex-wrap">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3 text-[#0C6478]" />
            <span>{formatReportLabel(test.reportHours, language)}</span>
          </span>
          <span>•</span>
          <span className="truncate">{formatFastingLabel(test.fasting, language)}</span>
        </div>

        {/* Collection ticks directly under chips and above price */}
        <div className="mt-2">
          <CollectionTicks homeAvailable={isHomeAvailable(test)} />
        </div>
      </div>

      <div className="flex items-center justify-between mt-2.5 pt-1">
        <span className="text-[15px] font-black text-[#0C6478] font-heading tabular-nums">
          {formatPrice(test.price)}
        </span>

        <div {...stopCardPropagation}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!inCart) onAdd(test);
            }}
            className={`h-8 px-3 rounded-full text-[11px] font-bold flex items-center gap-1 transition-all ${
              inCart
                ? 'bg-[#1E9E6A] text-white'
                : 'bg-[#0C6478] hover:bg-[#0C6478]/90 text-white shadow-xs active:scale-95'
            }`}
          >
            {inCart ? (
              <>
                <Check className="w-3 h-3" />
                <span>{strings.exploreMore?.added || 'Added'}</span>
              </>
            ) : (
              <>
                <Plus className="w-3 h-3" />
                <span>{strings.exploreMore?.quickAdd || 'Add'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

/* =====================================================================
 * SECTION CAROUSEL PACKAGE CARD
 * ===================================================================== */
const CarouselPackageCard: React.FC<{
  pkg: PackageItem;
  inCart: boolean;
  savings?: number;
  highlightText?: string;
  onOpen: (pkg: PackageItem) => void;
  onAdd: (pkg: PackageItem) => void;
  strings: any;
}> = ({ pkg, inCart, savings = 0, highlightText, onOpen, onAdd, strings }) => {
  const { language } = useApp();
  const cardTap = useCardTap(() => onOpen(pkg));
  const pkgAsset = getPackageCoverAsset(pkg);

  return (
    <div
      {...cardTap}
      role="link"
      tabIndex={0}
      aria-label={language === 'hi' ? `${dataService.getPackageName(pkg, language)} के विवरण खोलें` : `Open details for ${pkg.name}`}
      className="min-w-[260px] max-w-[270px] snap-start shrink-0 bg-white rounded-[22px] p-3.5 border border-[#0C6478]/12 flex flex-col justify-between shadow-2xs hover:shadow-xs transition-all duration-150 active:scale-[0.985] cursor-pointer select-none"
    >
      <div>
        <div className="flex items-center gap-2.5 mb-2">
          <AuroraGraphic
            name={pkgAsset}
            width={40}
            height={40}
            aspect="w-10 h-10"
            className="!rounded-xl shrink-0 shadow-2xs"
          />
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EAF6F6] text-[#0C6478] uppercase tracking-wider block truncate max-w-fit">
              {dataService.getConcernName(pkg.concerns?.[0] || pkg.carePlan || pkg.tile, language) || (language === 'hi' ? 'हेल्थ पैकेज' : 'Health Package')}
            </span>
          </div>
        </div>

        <h4 className="text-[14px] font-bold text-[#213A58] font-heading line-clamp-2 leading-snug">
          {dataService.getPackageName(pkg, language)}
        </h4>

        {highlightText && (
          <div className="mt-1.5 text-[11px] font-semibold text-[#1E9E6A] bg-[#1E9E6A]/10 px-2 py-1 rounded-lg">
            {highlightText}
          </div>
        )}

        <div className="flex items-center gap-2 text-[11px] text-[#5B7186] mt-1.5">
          <span>{formatReportLabel(pkg.reportHours, language)}</span>
          <span>•</span>
          <span className="truncate">{formatFastingLabel(pkg.fasting, language)}</span>
        </div>

        {/* Collection ticks directly under chips and above price */}
        <div className="mt-2">
          <CollectionTicks homeAvailable={isHomeAvailable(pkg)} />
        </div>
      </div>

      <div className="flex items-center justify-between mt-2.5 pt-1">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[16px] font-black text-[#0C6478] font-heading tabular-nums">
              {formatPrice(pkg.price)}
            </span>
            {pkg.mrp > pkg.price && (
              <span className="text-[11px] text-[#5B7186] line-through tabular-nums">
                {formatPrice(pkg.mrp)}
              </span>
            )}
          </div>
          {savings > 0 && !highlightText && (
            <span className="text-[10px] font-bold text-[#1E9E6A] block">
              Save ₹{savings}
            </span>
          )}
        </div>

        <div {...stopCardPropagation}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!inCart) onAdd(pkg);
            }}
            className={`h-8 px-3 rounded-full text-[11px] font-bold flex items-center gap-1 transition-all ${
              inCart
                ? 'bg-[#1E9E6A] text-white'
                : 'bg-[#0C6478] hover:bg-[#0C6478]/90 text-white shadow-xs active:scale-95'
            }`}
          >
            {inCart ? (
              <>
                <Check className="w-3 h-3" />
                <span>{strings.exploreMore?.added || 'Added'}</span>
              </>
            ) : (
              <>
                <Plus className="w-3 h-3" />
                <span>{strings.exploreMore?.quickAdd || 'Add'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

/* =====================================================================
 * SECTION CAROUSEL DOCTOR CARD
 * ===================================================================== */
const CarouselDoctorCard: React.FC<{
  doctor: DoctorItem;
  onOpen: (doc: DoctorItem) => void;
  strings: any;
}> = ({ doctor, onOpen, strings }) => {
  const { language } = useApp();
  const cardTap = useCardTap(() => onOpen(doctor));
  const docGraphic = getDoctorAsset(doctor);

  return (
    <div
      {...cardTap}
      role="link"
      tabIndex={0}
      aria-label={language === 'hi' ? `${formatDemoLabel(doctor.name)} की प्रोफ़ाइल खोलें` : `Open profile for ${formatDemoLabel(doctor.name)}`}
      className="min-w-[240px] max-w-[250px] snap-start shrink-0 bg-white rounded-[22px] p-3.5 border border-[#0C6478]/12 flex flex-col justify-between shadow-2xs hover:shadow-xs transition-all duration-150 active:scale-[0.985] cursor-pointer select-none"
    >
      <div>
        <div className="flex items-center gap-3 mb-2">
          <AuroraGraphic
            name={docGraphic}
            width={44}
            height={44}
            aspect="w-11 h-11"
            className="!rounded-full shrink-0 shadow-2xs border border-[#0C6478]/15"
          />
          <div className="min-w-0 flex-1">
            <h4 className="text-[13px] font-bold text-[#213A58] font-heading truncate">
              {formatDemoLabel(doctor.name)}
            </h4>
            <span className="text-[11px] text-[#0C6478] font-medium block truncate">
              {dataService.getSpecialtyName(doctor.specialty, language)}
            </span>
          </div>
        </div>

        <div className="text-[11px] text-[#5B7186] flex flex-col gap-0.5 mt-1">
          <span className="truncate">{doctor.clinic}</span>
          <span>{language === 'hi' ? `मेट्रो: ${doctor.metro}` : `Metro: ${doctor.metro}`}</span>
          <span>{doctor.experience_years} {language === 'hi' ? 'वर्ष का अनुभव' : 'years experience'}</span>
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-gray-100">
        <div>
          <span className="text-[15px] font-black text-[#0C6478] font-heading tabular-nums">
            {formatPrice(doctor.fee)}
          </span>
          <span className="text-[10px] text-[#5B7186] block">
            {language === 'hi' ? 'परामर्श शुल्क' : 'Consultation fee'}
          </span>
        </div>

        <span className="text-[11px] font-bold text-[#0C6478] hover:underline flex items-center gap-0.5">
          <span>{strings.exploreMore?.viewDetails || 'View details'}</span>
          <ArrowRight className="w-3 h-3" />
        </span>
      </div>
    </div>
  );
};

/* =====================================================================
 * MAIN COMPONENT: ExploreMore
 * ===================================================================== */
export const ExploreMore: React.FC<ExploreMoreProps> = ({
  context,
  onSelectTest,
  onSelectPackage,
  onSelectDoctor,
  onOpenCart,
  className = '',
}) => {
  const {
    language,
    strings,
    pushNav,
    navigate,
    addToCart,
    cart,
    setActiveTab,
    resetNav,
    updateCareListState,
    activePatient,
    openUploadPrescription,
    openHelp,
    getSpecialtiesFromReport,
    getResolvedRecordById,
  } = useApp();

  const [isSupportSheetOpen, setIsSupportSheetOpen] = useState(false);
  const [isUploadSheetOpen, setIsUploadSheetOpen] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const currentLang = language;

  // Retrieve current items
  const allTests = useMemo(() => dataService.getTests(), []);
  const allPackages = useMemo(() => dataService.getPackages(), []);
  const allDoctors = useMemo(() => dataService.getDoctors(), []);
  const allGroups = useMemo(() => dataService.getGroups(), []);

  // Cart IDs for deduplication
  const cartIds = useMemo(() => new Set(cart.map((c) => c.id)), [cart]);

  // Handlers for navigation
  const handleOpenTest = (test: TestItem) => {
    if (onSelectTest) {
      onSelectTest(test);
    } else {
      pushNav({ type: 'testDetail', id: test.id });
    }
  };

  const handleOpenPackage = (pkg: PackageItem) => {
    if (onSelectPackage) {
      onSelectPackage(pkg);
    } else {
      pushNav({ type: 'packageDetail', id: pkg.id });
    }
  };

  const handleOpenDoctor = (doc: DoctorItem) => {
    if (onSelectDoctor) {
      onSelectDoctor(doc);
    } else {
      pushNav({ type: 'doctorProfile', id: doc.id });
    }
  };

  const handleAddToCart = (item: TestItem | PackageItem, type: 'test' | 'package') => {
    if (dataService.isPartnerOnly(item)) {
      openHelp({ context: item.name, preselected: 'callback' });
      return;
    }
    addToCart({
      id: item.id,
      type,
      name: item.name,
      price: item.price,
      reportHours: item.reportHours,
      fasting: item.fasting,
      patientName: activePatient,
      homeCollection: true,
      mrp: item.mrp,
    });
  };

  const handleNavigateToCareFiltered = (options: {
    type: 'tests' | 'packages' | 'doctors';
    groupId?: string;
    category?: string;
    categories?: string[];
    concern?: string;
    forTarget?: 'Everyone' | 'Women' | 'Men' | 'Kids' | 'Seniors';
  }) => {
    resetNav();
    updateCareListState({
      activeSegment: options.type,
      selectedGoal: options.concern || options.category || 'All',
      selectedGroupId: options.groupId || 'all',
      selectedCategoryId: options.category || 'all',
      filterState: {
        category: options.category || 'All',
        selectedCategories: options.categories || (options.category ? [options.category] : []),
        forTarget: options.forTarget || 'Everyone',
        fasting: 'all',
        collectionMode: 'all',
        priceRange: 'all',
      },
    });
    pushNav({ type: 'tileLanding', tileId: 'blood' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /* ===================================================================
   * CONTEXT 1: TEST DETAIL
   * =================================================================== */
  const testDetailData = useMemo(() => {
    if (context.type !== 'testDetail' || !context.id) return null;
    const currentTest = dataService.getTestById(context.id);
    if (!currentTest) return null;

    // (a) "More in <category>" (up to 8 tests, same primary category, excluding current, not in cart)
    const moreInCategory = allTests
      .filter(
        (t) =>
          t.id !== currentTest.id &&
          t.category.toLowerCase() === currentTest.category.toLowerCase() &&
          !cartIds.has(t.id)
      )
      .slice(0, 8);

    // (b) "Packages that include this test" (up to 3, not in cart)
    const packagesIncluding = allPackages
      .filter((p) => (p.testIds?.includes(currentTest.id) || (currentTest.inPackageIds || []).includes(p.id)) && !cartIds.has(p.id))
      .slice(0, 3);

    // (c) "Related tests" (tests from same group, excluding current and moreInCategory, not in cart)
    const testGroup = dataService.getGroupByCategoryId(currentTest.category);
    const relatedGroupTests = testGroup
      ? dataService
          .getTestsByGroup(testGroup.id)
          .filter(
            (t) =>
              t.id !== currentTest.id &&
              !moreInCategory.some((m) => m.id === t.id) &&
              !cartIds.has(t.id)
          )
          .slice(0, 8)
      : [];

    return {
      currentTest,
      moreInCategory,
      packagesIncluding,
      relatedGroupTests,
      testGroup,
    };
  }, [context, allTests, allPackages, cartIds]);

  /* ===================================================================
   * CONTEXT 2: PACKAGE DETAIL
   * =================================================================== */
  const packageDetailData = useMemo(() => {
    if (context.type !== 'packageDetail' || !context.id) return null;
    const currentPkg = dataService.getPackageById(context.id);
    if (!currentPkg) return null;

    const currentConcerns = new Set((currentPkg.concerns || []).map((c) => c.toLowerCase()));
    // (a) "Similar packages" (matching concern/tile and gender suitability, excluding current, not in cart)
    const similarPackages = allPackages
      .filter((p) => {
        if (p.id === currentPkg.id) return false;
        if (cartIds.has(p.id)) return false;
        if (currentPkg.gender === 'Female' && p.gender === 'Male') return false;
        if (currentPkg.gender === 'Male' && p.gender === 'Female') return false;
        const sharesConcern = (p.concerns || []).some((c) => currentConcerns.has(c.toLowerCase()));
        return sharesConcern || p.tile === currentPkg.tile;
      })
      .slice(0, 6);

    // (b) "Add single tests" (up to 4 popular tests not in package.testIds and not in cart)
    const includedTestSet = new Set(currentPkg.testIds || []);
    const singleTests = allTests
      .filter((t) => !includedTestSet.has(t.id) && !cartIds.has(t.id) && t.popular && !dataService.isPartnerOnly(t))
      .slice(0, 4);

    return {
      currentPkg,
      similarPackages,
      singleTests,
    };
  }, [context, allPackages, allTests, cartIds]);

  /* ===================================================================
   * CONTEXT 3: DOCTOR PROFILE
   * =================================================================== */
  const doctorProfileData = useMemo(() => {
    if (context.type !== 'doctorProfile' || !context.id) return null;
    const currentDoc = dataService.getDoctorById(context.id);
    if (!currentDoc) return null;

    // (a) "Other doctors in <specialty>"
    const otherInSpecialty = allDoctors
      .filter(
        (d) =>
          d.id !== currentDoc.id &&
          d.specialty.toLowerCase() === currentDoc.specialty.toLowerCase()
      )
      .slice(0, 4);

    // (b) "Doctors near <metro>" (doctor's clinic location, excluding specialty duplicates)
    const doctorsNearMetro = allDoctors
      .filter(
        (d) =>
          d.id !== currentDoc.id &&
          !otherInSpecialty.some((s) => s.id === d.id) &&
          d.metro.toLowerCase() === currentDoc.metro.toLowerCase()
      )
      .slice(0, 4);

    // (c) "Explore related tests" mapping specialty to v2 categories for browsing only
    const specLower = currentDoc.specialty.toLowerCase();
    let mappedCategories: string[] = [];

    if (specLower.includes('general')) {
      mappedCategories = ['Blood Count & Basics', 'Fever & Infection', 'Kidney & Urine'];
    } else if (specLower.includes('endocrin') || specLower.includes('diabet')) {
      mappedCategories = ['Diabetes', 'Thyroid', 'Hormones'];
    } else if (specLower.includes('gynaec')) {
      mappedCategories = ['Pregnancy & Fertility', 'Hormones'];
    } else if (specLower.includes('paediat')) {
      mappedCategories = ['Vitamins & Minerals', 'Blood Count & Basics'];
    } else if (specLower.includes('dermat')) {
      mappedCategories = ['Vitamins & Minerals', 'Allergy'];
    } else if (specLower.includes('ortho')) {
      mappedCategories = ['Joint & Autoimmune', 'Vitamins & Minerals'];
    } else {
      mappedCategories = ['Blood Count & Basics', 'Heart & Cholesterol'];
    }

    const relatedTests = allTests
      .filter((t) => mappedCategories.includes(t.category) && !cartIds.has(t.id))
      .slice(0, 6);

    return {
      currentDoc,
      otherInSpecialty,
      doctorsNearMetro,
      relatedTests,
      mappedCategories,
    };
  }, [context, allDoctors, allTests, cartIds]);

  /* ===================================================================
   * CONTEXT 4: COMPARE PACKAGES
   * =================================================================== */
  const compareData = useMemo(() => {
    if (context.type !== 'comparePackages') return null;
    const compareSet = new Set(context.packageIds || (context.id ? [context.id] : []));
    const comparedPkgs = allPackages.filter((p) => compareSet.has(p.id));
    const primaryConcern = comparedPkgs[0]?.concerns?.[0] || comparedPkgs[0]?.tile || 'Full Body Checkup';

    // "Packages you might also compare" (matching concern/tile, not currently compared, not in cart)
    const alsoCompare = allPackages
      .filter(
        (p) =>
          !compareSet.has(p.id) &&
          !cartIds.has(p.id) &&
          ((p.concerns || []).includes(primaryConcern) || p.tile === comparedPkgs[0]?.tile)
      )
      .slice(0, 6);

    return {
      primaryConcern,
      alsoCompare,
    };
  }, [context, allPackages, cartIds]);

  /* ===================================================================
   * CONTEXT 5: CART
   * =================================================================== */
  const cartSectionData = useMemo(() => {
    if (context.type !== 'cart') return null;
    if (cart.length === 0) return null;

    // Collect categories represented in cart
    const cartCategorySet = new Set<string>();
    for (const c of cart) {
      if (c.type === 'test') {
        const t = dataService.getTestById(c.id);
        if (t) cartCategorySet.add(t.category);
      }
    }

    // (a) "Add more tests" (related to cart contents, home-collection only)
    const addMoreTests = allTests
      .filter((t) => !cartIds.has(t.id) && !dataService.isPartnerOnly(t) && (cartCategorySet.has(t.category) || t.popular))
      .slice(0, 6);

    // (b) "Packages that include items in your cart"
    const matchingPackages: Array<{
      pkg: PackageItem;
      includedCount: number;
      sumIncluded: number;
      savings: number;
    }> = [];

    for (const pkg of allPackages) {
      if (cartIds.has(pkg.id) || dataService.isPartnerOnly(pkg)) continue;
      const pkgTestIds = new Set(pkg.testIds || []);

      const includedCartItems = cart.filter(
        (c) => c.type === 'test' && pkgTestIds.has(c.id)
      );

      if (includedCartItems.length >= 2) {
        const sumIncluded = includedCartItems.reduce((acc, c) => acc + c.price, 0);
        if (pkg.price < sumIncluded) {
          const savings = sumIncluded - pkg.price;
          matchingPackages.push({
            pkg,
            includedCount: includedCartItems.length,
            sumIncluded,
            savings,
          });
        }
      }
    }

    matchingPackages.sort((a, b) => b.savings - a.savings);

    return {
      addMoreTests,
      bundlePackages: matchingPackages.slice(0, 4),
    };
  }, [context, cart, allTests, allPackages, cartIds]);

  /* ===================================================================
   * CONTEXT 6: BOOKING CONFIRMATION
   * =================================================================== */
  const bookingConfirmData = useMemo(() => {
    if (context.type !== 'bookingConfirmation') return null;
    const hasFasting = !!context.data?.hasFasting;
    return { hasFasting };
  }, [context]);

  /* ===================================================================
   * CONTEXT 7: REPORT STORY
   * =================================================================== */
  const reportStoryData = useMemo(() => {
    if (context.type !== 'reportStory') return null;

    const reportId = context.id || 'rec-1';
    const reportRecord = getResolvedRecordById(reportId);
    const specialties = getSpecialtiesFromReport(reportId);
    const reportContext = reportRecord
      ? {
          type: 'report' as const,
          id: reportRecord.id,
          label: `${reportRecord.title} · ${formatUiDate(reportRecord.dateFormatted)}`,
          specialties,
        }
      : undefined;

    // Sort doctors by relevance to derived specialties
    const rankedDoctors = [...allDoctors].sort((a, b) => {
      const idxA = specialties.findIndex((s) =>
        a.specialty.toLowerCase().includes(s.toLowerCase())
      );
      const idxB = specialties.findIndex((s) =>
        b.specialty.toLowerCase().includes(s.toLowerCase())
      );
      const scoreA = idxA === -1 ? 999 : idxA;
      const scoreB = idxB === -1 ? 999 : idxB;
      return scoreA - scoreB;
    });
    const reportDoctors = rankedDoctors.slice(0, 4);

    // Related tests for browsing (Diabetes, Heart & Cholesterol, Vitamins & Minerals)
    const relatedBrowsingTests = allTests
      .filter(
        (t) =>
          !cartIds.has(t.id) &&
          (t.category === 'Diabetes' ||
            t.category === 'Heart & Cholesterol' ||
            t.category === 'Vitamins & Minerals')
      )
      .slice(0, 6);

    return {
      specialties,
      reportContext,
      reportDoctors,
      relatedBrowsingTests,
    };
  }, [context, allDoctors, allTests, cartIds, getResolvedRecordById, getSpecialtiesFromReport]);

  /* ===================================================================
   * REUSABLE SUB-SECTION: 2-COLUMN CATEGORIES GRID (7 GROUPS)
   * =================================================================== */
  const renderCategoriesGrid = () => {
    return (
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
            {strings.exploreMore?.exploreCategories || 'Explore categories'}
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {allGroups.map((grp) => {
            const grpAsset = groupAsset(grp.id);
            const grpName =
              (strings.groups as Record<string, string>)?.[grp.id] || grp.name;

            return (
              <div
                key={grp.id}
                onClick={() =>
                  handleNavigateToCareFiltered({
                    type: 'tests',
                    groupId: grp.id,
                    categories: grp.categories,
                  })
                }
                role="button"
                tabIndex={0}
                className="p-3 rounded-2xl bg-white border border-[#0C6478]/12 hover:border-[#0C6478]/35 flex flex-col justify-between shadow-2xs hover:shadow-xs transition-all cursor-pointer active:scale-[0.985] group select-none min-h-[92px]"
              >
                <div className="flex items-center justify-between">
                  <AuroraGraphic
                    name={grpAsset}
                    width={36}
                    height={36}
                    aspect="w-9 h-9"
                    className="!rounded-full shrink-0 shadow-2xs"
                  />
                  <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#0C6478] transition-colors" />
                </div>

                <div className="mt-2">
                  <h4 className="text-[12px] font-extrabold text-[#213A58] font-heading line-clamp-1 leading-snug group-hover:text-[#0C6478] transition-colors">
                    {grpName}
                  </h4>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  /* ===================================================================
   * REUSABLE SUB-SECTION: "OTHER WAYS WE CAN HELP"
   * =================================================================== */
  const renderOtherWaysWeCanHelp = () => {
    return (
      <section className="flex flex-col gap-3">
        <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
          {strings.exploreMore?.otherWaysWeCanHelp || 'Other ways we can help'}
        </h3>

        <div className="grid grid-cols-1 gap-2.5">
          {/* Tile 1: Upload prescription */}
          <div
            onClick={openUploadPrescription}
            role="button"
            tabIndex={0}
            className="p-3.5 rounded-2xl bg-white border border-[#0C6478]/12 hover:border-[#0C6478]/30 flex items-center justify-between gap-3 shadow-2xs cursor-pointer active:scale-[0.985] transition-all select-none"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
                <FileUp className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-[13px] font-bold text-[#213A58] font-heading">
                  {strings.exploreMore?.uploadPrescription || 'Upload prescription'}
                </h4>
                <p className="text-[11px] text-[#5B7186] line-clamp-1">
                  {strings.exploreMore?.uploadPrescriptionDesc ||
                    'Share your prescription and we will organize your tests'}
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#0C6478] shrink-0" />
          </div>

          {/* Tile 2: Talk to us */}
          <div
            onClick={() => setIsSupportSheetOpen(true)}
            role="button"
            tabIndex={0}
            className="p-3.5 rounded-2xl bg-white border border-[#0C6478]/12 hover:border-[#0C6478]/30 flex items-center justify-between gap-3 shadow-2xs cursor-pointer active:scale-[0.985] transition-all select-none"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-[13px] font-bold text-[#213A58] font-heading">
                  {strings.exploreMore?.talkToUs || 'Talk to us'}
                </h4>
                <p className="text-[11px] text-[#5B7186] line-clamp-1">
                  {strings.exploreMore?.talkToUsDesc ||
                    'Need help choosing or have questions? Reach our care team'}
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#0C6478] shrink-0" />
          </div>

          {/* Tile 3: Doctors for this area */}
          <div
            onClick={() => handleNavigateToCareFiltered({ type: 'doctors' })}
            role="button"
            tabIndex={0}
            className="p-3.5 rounded-2xl bg-white border border-[#0C6478]/12 hover:border-[#0C6478]/30 flex items-center justify-between gap-3 shadow-2xs cursor-pointer active:scale-[0.985] transition-all select-none"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
                <Stethoscope className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-[13px] font-bold text-[#213A58] font-heading">
                  {strings.exploreMore?.doctorsForThisArea || 'Doctors for this area'}
                </h4>
                <p className="text-[11px] text-[#5B7186] line-clamp-1">
                  {strings.exploreMore?.doctorsForThisAreaDesc ||
                    'Consult in-clinic specialists across South Delhi'}
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#0C6478] shrink-0" />
          </div>
        </div>
      </section>
    );
  };

  /* ===================================================================
   * REUSABLE SUB-SECTION: "SHOP FOR SOMEONE ELSE" TILES
   * =================================================================== */
  const renderShopForSomeoneElse = () => {
    const targets: Array<{
      id: 'Women' | 'Men' | 'Seniors' | 'Kids';
      name: string;
      sub: string;
      asset: any;
    }> = [
      {
        id: 'Women',
        name: strings.exploreMore?.women || 'Women',
        sub: strings.exploreMore?.womenSub || 'Female health profiles',
        asset: 'cat-women',
      },
      {
        id: 'Men',
        name: strings.exploreMore?.men || 'Men',
        sub: strings.exploreMore?.menSub || 'Male health profiles',
        asset: 'cat-men',
      },
      {
        id: 'Seniors',
        name: strings.exploreMore?.seniors || 'Seniors',
        sub: strings.exploreMore?.seniorsSub || 'Elderly care profiles',
        asset: 'cat-seniors',
      },
      {
        id: 'Kids',
        name: strings.exploreMore?.kids || 'Kids',
        sub: strings.exploreMore?.kidsSub || 'Child growth & vitamins',
        asset: 'cat-kids',
      },
    ];

    return (
      <section className="flex flex-col gap-3">
        <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
          {strings.exploreMore?.shopForSomeoneElse || 'Shop for someone else'}
        </h3>

        <div className="grid grid-cols-2 gap-2.5">
          {targets.map((t) => (
            <div
              key={t.id}
              onClick={() =>
                handleNavigateToCareFiltered({
                  type: 'packages',
                  forTarget: t.id,
                })
              }
              role="button"
              tabIndex={0}
              className="p-3 rounded-2xl bg-white border border-[#0C6478]/12 hover:border-[#0C6478]/35 flex flex-col justify-between shadow-2xs hover:shadow-xs transition-all cursor-pointer active:scale-[0.985] group select-none min-h-[92px]"
            >
              <div className="flex items-center justify-between">
                <AuroraGraphic
                  name={t.asset}
                  width={36}
                  height={36}
                  aspect="w-9 h-9"
                  className="!rounded-full shrink-0 shadow-2xs"
                />
                <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#0C6478] transition-colors" />
              </div>

              <div className="mt-2">
                <h4 className="text-[13px] font-extrabold text-[#213A58] font-heading leading-snug group-hover:text-[#0C6478] transition-colors">
                  {t.name}
                </h4>
                <span className="text-[10px] text-[#5B7186] font-medium block mt-0.5 truncate">
                  {t.sub}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  };

  return (
    <div className={`flex flex-col space-y-7 font-sans ${className}`}>
      {/* ===============================================================
       * 1. TEST DETAIL VIEW
       * =============================================================== */}
      {testDetailData && (
        <>
          {/* (a) More in <category> */}
          {testDetailData.moreInCategory.length > 0 && (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
                  {strings.exploreMore?.moreInCategory?.replace(
                    '{category}',
                    testDetailData.currentTest.category
                  ) || `More in ${testDetailData.currentTest.category}`}
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    handleNavigateToCareFiltered({
                      type: 'tests',
                      category: testDetailData.currentTest.category,
                    })
                  }
                  className="text-[12px] font-bold text-[#0C6478] hover:underline flex items-center gap-1"
                >
                  <span>{strings.exploreMore?.seeAll || 'See all'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none px-5 -mx-5 pb-2">
                {testDetailData.moreInCategory.map((t) => (
                  <CarouselTestCard
                    key={t.id}
                    test={t}
                    inCart={cartIds.has(t.id)}
                    onOpen={handleOpenTest}
                    onAdd={(item) => handleAddToCart(item, 'test')}
                    strings={strings}
                  />
                ))}
              </div>
            </section>
          )}

          {/* (b) Packages that include this test */}
          {testDetailData.packagesIncluding.length > 0 && (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
                  {strings.exploreMore?.packagesIncludingThis ||
                    'Packages that include this test'}
                </h3>
              </div>

              <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none px-5 -mx-5 pb-2">
                {testDetailData.packagesIncluding.map((p) => {
                  const sav = p.mrp > p.price ? p.mrp - p.price : 0;
                  return (
                    <CarouselPackageCard
                      key={p.id}
                      pkg={p}
                      inCart={cartIds.has(p.id)}
                      savings={sav}
                      onOpen={handleOpenPackage}
                      onAdd={(item) => handleAddToCart(item, 'package')}
                      strings={strings}
                    />
                  );
                })}
              </div>
            </section>
          )}

          {/* (c) Related tests (from same group) */}
          {testDetailData.relatedGroupTests.length > 0 && (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
                  {strings.exploreMore?.relatedTests || 'Related tests'}
                </h3>
                {testDetailData.testGroup && (
                  <button
                    type="button"
                    onClick={() =>
                      handleNavigateToCareFiltered({
                        type: 'tests',
                        categories: testDetailData.testGroup?.categories,
                      })
                    }
                    className="text-[12px] font-bold text-[#0C6478] hover:underline flex items-center gap-1"
                  >
                    <span>{strings.exploreMore?.seeAll || 'See all'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none px-5 -mx-5 pb-2">
                {testDetailData.relatedGroupTests.map((t) => (
                  <CarouselTestCard
                    key={t.id}
                    test={t}
                    inCart={cartIds.has(t.id)}
                    onOpen={handleOpenTest}
                    onAdd={(item) => handleAddToCart(item, 'test')}
                    strings={strings}
                  />
                ))}
              </div>
            </section>
          )}

          {/* (d) Explore categories */}
          {renderCategoriesGrid()}

          {/* (e) Other ways we can help */}
          {renderOtherWaysWeCanHelp()}
        </>
      )}

      {/* ===============================================================
       * 2. PACKAGE DETAIL VIEW
       * =============================================================== */}
      {packageDetailData && (
        <>
          {/* (a) Similar packages */}
          {packageDetailData.similarPackages.length > 0 && (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
                  {strings.exploreMore?.similarPackages || 'Similar packages'}
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    handleNavigateToCareFiltered({
                      type: 'packages',
                      concern: packageDetailData.currentPkg.concerns?.[0] || packageDetailData.currentPkg.tile,
                    })
                  }
                  className="text-[12px] font-bold text-[#0C6478] hover:underline flex items-center gap-1"
                >
                  <span>{strings.exploreMore?.seeAll || 'See all'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none px-5 -mx-5 pb-2">
                {packageDetailData.similarPackages.map((p) => {
                  const sav = p.mrp > p.price ? p.mrp - p.price : 0;
                  return (
                    <CarouselPackageCard
                      key={p.id}
                      pkg={p}
                      inCart={cartIds.has(p.id)}
                      savings={sav}
                      onOpen={handleOpenPackage}
                      onAdd={(item) => handleAddToCart(item, 'package')}
                      strings={strings}
                    />
                  );
                })}
              </div>
            </section>
          )}

          {/* (b) Add single tests */}
          {packageDetailData.singleTests.length > 0 && (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
                  {strings.exploreMore?.addSingleTests || 'Add single tests'}
                </h3>
              </div>

              <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none px-5 -mx-5 pb-2">
                {packageDetailData.singleTests.map((t) => (
                  <CarouselTestCard
                    key={t.id}
                    test={t}
                    inCart={cartIds.has(t.id)}
                    onOpen={handleOpenTest}
                    onAdd={(item) => handleAddToCart(item, 'test')}
                    strings={strings}
                  />
                ))}
              </div>
            </section>
          )}

          {/* (c) Shop for someone else */}
          {renderShopForSomeoneElse()}

          {/* (d) Explore categories */}
          {renderCategoriesGrid()}

          {/* (e) Other ways we can help */}
          {renderOtherWaysWeCanHelp()}
        </>
      )}

      {/* ===============================================================
       * 3. DOCTOR PROFILE VIEW
       * =============================================================== */}
      {doctorProfileData && (
        <>
          {/* (a) Other doctors in <specialty> */}
          {doctorProfileData.otherInSpecialty.length > 0 && (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
                  {strings.exploreMore?.otherDoctorsInSpecialty?.replace(
                    '{specialty}',
                    doctorProfileData.currentDoc.specialty
                  ) || `Other doctors in ${doctorProfileData.currentDoc.specialty}`}
                </h3>
              </div>

              <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none px-5 -mx-5 pb-2">
                {doctorProfileData.otherInSpecialty.map((doc) => (
                  <CarouselDoctorCard
                    key={doc.id}
                    doctor={doc}
                    onOpen={handleOpenDoctor}
                    strings={strings}
                  />
                ))}
              </div>
            </section>
          )}

          {/* (b) Doctors near <metro> */}
          {doctorProfileData.doctorsNearMetro.length > 0 && (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
                  {strings.exploreMore?.doctorsNearMetro?.replace(
                    '{metro}',
                    doctorProfileData.currentDoc.metro
                  ) || `Doctors near ${doctorProfileData.currentDoc.metro}`}
                </h3>
              </div>

              <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none px-5 -mx-5 pb-2">
                {doctorProfileData.doctorsNearMetro.map((doc) => (
                  <CarouselDoctorCard
                    key={doc.id}
                    doctor={doc}
                    onOpen={handleOpenDoctor}
                    strings={strings}
                  />
                ))}
              </div>
            </section>
          )}

          {/* (c) Explore related tests (browsing only, never as recommendation) */}
          {doctorProfileData.relatedTests.length > 0 && (
            <section className="flex flex-col gap-3">
              <div>
                <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
                  {strings.exploreMore?.exploreRelatedTests || 'Explore related tests'}
                </h3>
                <p className="text-[11px] text-[#5B7186] mt-0.5">
                  {strings.exploreMore?.exploreRelatedTestsDesc ||
                    'Diagnostic areas relevant to this specialty for your browsing'}
                </p>
              </div>

              <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none px-5 -mx-5 pb-2">
                {doctorProfileData.relatedTests.map((t) => (
                  <CarouselTestCard
                    key={t.id}
                    test={t}
                    inCart={cartIds.has(t.id)}
                    onOpen={handleOpenTest}
                    onAdd={(item) => handleAddToCart(item, 'test')}
                    strings={strings}
                  />
                ))}
              </div>
            </section>
          )}

          {/* (d) Other ways we can help */}
          {renderOtherWaysWeCanHelp()}
        </>
      )}

      {/* ===============================================================
       * 4. COMPARE PACKAGES VIEW
       * =============================================================== */}
      {compareData && (
        <>
          {/* Packages you might also compare */}
          {compareData.alsoCompare.length > 0 && (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
                  {strings.exploreMore?.packagesAlsoCompare ||
                    'Packages you might also compare'}
                </h3>
              </div>

              <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none px-5 -mx-5 pb-2">
                {compareData.alsoCompare.map((p) => {
                  const sav = p.mrp > p.price ? p.mrp - p.price : 0;
                  return (
                    <CarouselPackageCard
                      key={p.id}
                      pkg={p}
                      inCart={cartIds.has(p.id)}
                      savings={sav}
                      onOpen={handleOpenPackage}
                      onAdd={(item) => handleAddToCart(item, 'package')}
                      strings={strings}
                    />
                  );
                })}
              </div>
            </section>
          )}

          {/* Explore categories */}
          {renderCategoriesGrid()}
        </>
      )}

      {/* ===============================================================
       * 5. CART VIEW
       * =============================================================== */}
      {cartSectionData && (
        <>
          {/* (b) Packages that include items in your cart (bundle savings) */}
          {cartSectionData.bundlePackages.length > 0 && (
            <section className="flex flex-col gap-3">
              <div>
                <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
                  {strings.exploreMore?.packagesIncludeCartItems ||
                    'Packages that include items in your cart'}
                </h3>
                <p className="text-[11px] text-[#5B7186] mt-0.5">
                  Combine separate tests into a package to save on individual test prices
                </p>
              </div>

              <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none px-5 -mx-5 pb-2">
                {cartSectionData.bundlePackages.map(({ pkg, includedCount, savings }) => (
                  <CarouselPackageCard
                    key={pkg.id}
                    pkg={pkg}
                    inCart={cartIds.has(pkg.id)}
                    savings={savings}
                    highlightText={`Includes ${includedCount} cart tests • Save ₹${savings}`}
                    onOpen={handleOpenPackage}
                    onAdd={(item) => handleAddToCart(item, 'package')}
                    strings={strings}
                  />
                ))}
              </div>
            </section>
          )}

          {/* (a) Add more tests */}
          {cartSectionData.addMoreTests.length > 0 && (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
                  {strings.exploreMore?.addMoreTests || 'Add more tests'}
                </h3>
              </div>

              <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none px-5 -mx-5 pb-2">
                {cartSectionData.addMoreTests.map((t) => (
                  <CarouselTestCard
                    key={t.id}
                    test={t}
                    inCart={cartIds.has(t.id)}
                    onOpen={handleOpenTest}
                    onAdd={(item) => handleAddToCart(item, 'test')}
                    strings={strings}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* ===============================================================
       * 6. BOOKING CONFIRMATION VIEW
       * =============================================================== */}
      {bookingConfirmData && (
        <>
          {/* While you wait cards */}
          <section className="flex flex-col gap-3">
            <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
              {strings.exploreMore?.whileYouWait || 'While you wait'}
            </h3>

            {/* How home collection works card */}
            <div className="p-4 rounded-[22px] bg-white border border-[#0C6478]/12 shadow-2xs flex flex-col gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-[14px] font-bold text-[#213A58] font-heading">
                    {strings.exploreMore?.howHomeCollectionWorks ||
                      'How home collection works'}
                  </h4>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-[#213A58]">
                <div className="bg-[#F4FAFA] p-2.5 rounded-xl border border-gray-100 flex flex-col gap-0.5">
                  <span className="font-bold text-[#0C6478]">1. Morning Visit</span>
                  <span className="text-[#5B7186]">Arrives at your chosen slot</span>
                </div>
                <div className="bg-[#F4FAFA] p-2.5 rounded-xl border border-gray-100 flex flex-col gap-0.5">
                  <span className="font-bold text-[#0C6478]">2. Sealed Kit</span>
                  <span className="text-[#5B7186]">Single-use sterile equipment</span>
                </div>
                <div className="bg-[#F4FAFA] p-2.5 rounded-xl border border-gray-100 flex flex-col gap-0.5">
                  <span className="font-bold text-[#0C6478]">3. Gentle Draw</span>
                  <span className="text-[#5B7186]">Completed in ~5 minutes</span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('recordTrends', { recordId: 'rec-1' })}
                  className="bg-[#EAF6F6] hover:bg-[#0C6478]/15 p-2.5 rounded-xl border border-[#0C6478]/15 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-bold text-[#0C6478]">4. Lab Report</span>
                    <span className="text-[#213A58]">View trends in Records tab</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-[#0C6478] shrink-0" />
                </button>
              </div>
            </div>

            {/* Fasting Guide Card (if booking includes fasting tests) */}
            {bookingConfirmData.hasFasting && (
              <div className="p-4 rounded-[22px] bg-[#EAF6F6] border border-[#0C6478]/20 shadow-2xs flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#0C6478]" />
                    <h4 className="text-[13px] font-extrabold text-[#213A58] font-heading">
                      {strings.exploreMore?.fastingBuddy || 'Fasting Guide'}
                    </h4>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1E9E6A]/10 text-[#1E9E6A]">
                    {strings.exploreMore?.fastingActive || 'Fasting guidance active'}
                  </span>
                </div>
                <p className="text-[12px] text-[#213A58] leading-relaxed">
                  {strings.exploreMore?.fastingBuddyDesc ||
                    'Your booking has tests needing fasting. Please keep water-only intake for 10-12 hours prior.'}
                </p>
                <div className="flex items-center gap-2 text-[11px] text-[#5B7186] pt-1 border-t border-[#0C6478]/10">
                  <Droplet className="w-3.5 h-3.5 text-[#0C6478]" />
                  <span>Plain drinking water is fully allowed and recommended.</span>
                </div>
              </div>
            )}
          </section>

          {/* Explore categories */}
          {renderCategoriesGrid()}
        </>
      )}

      {/* ===============================================================
       * 7. REPORT STORY VIEW
       * =============================================================== */}
      {reportStoryData && (
        <>
          {/* Discuss with a doctor strip */}
          <section className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
                  {strings.flowContext?.discussWithDoctor ||
                    strings.exploreMore?.discussWithDoctor ||
                    'Discuss your results with a doctor'}
                </h3>
                <p className="text-[11px] text-[#5B7186] mt-0.5">
                  {strings.flowContext?.discussWithDoctorDesc ||
                    strings.exploreMore?.discussWithDoctorDesc ||
                    'Review your laboratory test results with experienced in-clinic doctors in Delhi'}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  navigate(
                    'doctors',
                    { specialties: reportStoryData.specialties },
                    reportStoryData.reportContext
                  )
                }
                className="text-[12px] font-bold text-[#0C6478] hover:underline flex items-center gap-1 shrink-0 pt-0.5 cursor-pointer"
              >
                <span>{strings.flowContext?.seeAllDoctors || strings.exploreMore?.seeAll || 'See all'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none px-5 -mx-5 pb-2">
              {reportStoryData.reportDoctors.map((doc) => (
                <CarouselDoctorCard
                  key={doc.id}
                  doctor={doc}
                  onOpen={(selectedDoc) =>
                    reportStoryData.reportContext
                      ? navigate('doctorProfile', { id: selectedDoc.id }, reportStoryData.reportContext)
                      : handleOpenDoctor(selectedDoc)
                  }
                  strings={strings}
                />
              ))}
            </div>
          </section>

          {/* Related tests browsing (neutral, no medical recommendation) */}
          {reportStoryData.relatedBrowsingTests.length > 0 && (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
                    {strings.exploreMore?.relatedTests || 'Related tests'}
                  </h3>
                  <span className="text-[10px] text-[#5B7186] block">
                    Routine diagnostic panels for general health monitoring
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleNavigateToCareFiltered({ type: 'tests' })}
                  className="text-[12px] font-bold text-[#0C6478] hover:underline flex items-center gap-1"
                >
                  <span>{strings.exploreMore?.seeAll || 'See all'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none px-5 -mx-5 pb-2">
                {reportStoryData.relatedBrowsingTests.map((t) => (
                  <CarouselTestCard
                    key={t.id}
                    test={t}
                    inCart={cartIds.has(t.id)}
                    onOpen={handleOpenTest}
                    onAdd={(item) => handleAddToCart(item, 'test')}
                    strings={strings}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* ===============================================================
       * INTERACTIVE HELP & SUPPORT SHEET MODAL
       * =============================================================== */}
      {isSupportSheetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none">
          <div className="w-full max-w-[360px] bg-white rounded-[28px] p-6 flex flex-col gap-4 shadow-2xl border border-[#0C6478]/10 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
                    {strings.exploreMore?.talkToUs || 'Talk to us'}
                  </h3>
                  <span className="text-[11px] text-[#5B7186]">{brand.name} Delhi Care Desk</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSupportSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center hover:bg-gray-200"
                aria-label={strings.exploreMore?.close || 'Close'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#F4FAFA] rounded-2xl p-3.5 border border-gray-100 flex flex-col gap-2 text-[12px] text-[#213A58]">
              <div className="flex items-center justify-between">
                <span className="text-[#5B7186]">Helpline:</span>
                <span className="font-bold text-[#0C6478]">011-4000-2000</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5B7186]">Delhi care hours:</span>
                <span className="font-medium">6:30 AM – 9:00 PM</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5B7186]">Doorstep slots:</span>
                <span className="font-medium">6:30 AM – 11:00 AM</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <a
                href="tel:01140002000"
                className="h-[46px] rounded-full bg-[#0C6478] text-white font-bold text-[13px] flex items-center justify-center gap-2 shadow-sm hover:bg-[#0C6478]/90 transition-all"
              >
                <Phone className="w-4 h-4" />
                <span>Call 011-4000-2000</span>
              </a>

              <button
                type="button"
                onClick={() => setIsSupportSheetOpen(false)}
                className="h-[42px] rounded-full bg-gray-100 text-[#213A58] font-bold text-[13px] hover:bg-gray-200"
              >
                {strings.exploreMore?.close || 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===============================================================
       * INTERACTIVE PRESCRIPTION UPLOAD MODAL
       * =============================================================== */}
      {isUploadSheetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none">
          <div className="w-full max-w-[360px] bg-white rounded-[28px] p-6 flex flex-col gap-4 shadow-2xl border border-[#0C6478]/10 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center">
                  <FileUp className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
                    {strings.exploreMore?.uploadPrescription || 'Upload Prescription'}
                  </h3>
                  <span className="text-[11px] text-[#5B7186]">PDF or camera photo</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsUploadSheetOpen(false);
                  setUploadSuccess(false);
                }}
                className="w-8 h-8 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center hover:bg-gray-200"
                aria-label={strings.exploreMore?.close || 'Close'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {uploadSuccess ? (
              <div className="bg-[#EAF6F6] p-4 rounded-2xl text-center flex flex-col items-center gap-2 border border-[#0C6478]/15">
                <div className="w-10 h-10 rounded-full bg-[#1E9E6A] text-white flex items-center justify-center">
                  <Check className="w-5 h-5" />
                </div>
                <h4 className="text-[14px] font-bold text-[#213A58]">
                  Prescription received
                </h4>
                <p className="text-[11px] text-[#5B7186]">
                  Our care coordinator will check the required tests and assist with your booking slot.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsUploadSheetOpen(false);
                    setUploadSuccess(false);
                  }}
                  className="mt-2 w-full h-[40px] rounded-full bg-[#0C6478] text-white font-bold text-[12px]"
                >
                  {strings.exploreMore?.close || 'Close'}
                </button>
              </div>
            ) : (
              <>
                <p className="text-[12px] text-[#5B7186] leading-relaxed">
                  Upload your doctor&apos;s prescription slip. We will extract the test list and match it to our partner lab catalogue.
                </p>

                <div
                  onClick={() => setUploadSuccess(true)}
                  role="button"
                  tabIndex={0}
                  className="border-2 border-dashed border-[#0C6478]/30 rounded-2xl p-6 text-center flex flex-col items-center justify-center gap-2 bg-[#F4FAFA] hover:bg-[#EAF6F6] transition-colors cursor-pointer"
                >
                  <FileUp className="w-8 h-8 text-[#0C6478]" />
                  <span className="text-[13px] font-bold text-[#213A58]">
                    Tap to attach file or photo
                  </span>
                  <span className="text-[11px] text-[#5B7186]">
                    Supports JPG, PNG, PDF
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsUploadSheetOpen(false);
                      setUploadSuccess(false);
                    }}
                    className="flex-1 h-[42px] rounded-full bg-gray-100 text-[#213A58] font-bold text-[13px] hover:bg-gray-200"
                  >
                    {strings.exploreMore?.close || 'Close'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ExploreMore;
