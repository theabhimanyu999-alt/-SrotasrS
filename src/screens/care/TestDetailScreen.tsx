import React, { useState, useMemo, useEffect } from 'react';
import {
  Award,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Droplet,
  Home,
  Info,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import dataService, { TestItem, PackageItem } from '../../data/dataService';
import { formatPrice, formatUiDate } from '../../utils/formatters';
import { getFaqsByContext } from '../../content/faqs';
import {
  getCategoryVisual,
  formatReportLabel,
  formatFastingLabel,
  calculateSavings,
} from '../../utils/careHelpers';
import { useApp } from '../../state/AppContext';
import { SROTAS_CONFIG } from '../../config/features';
import { HowCollectionWorks } from '../../components/showcase';
import ReportStoryRow from '../../components/ReportStoryRow';
import { PackageCatalogueCard } from '../../components/CatalogueCards';
import HomeArtwork, {
  getAllergyCardVisual,
  getTestCategoryIcon,
} from '../home/HomeArtwork';
import {
  Accordion,
  AdvisorBanner,
  Badge,
  BottomActionBar,
  ErrorState,
  Header,
  PriceBlock,
  Rating,
  Skeleton,
} from '../../components/ui';

interface TestDetailScreenProps {
  testItem?: TestItem | null;
  isLoading?: boolean;
  onBack: () => void;
  onOpenCart?: () => void;
  onSelectRelatedTest?: (test: TestItem) => void;
  onSelectPackage?: (pkg: PackageItem, section?: 'includes') => void;
}

export const TestDetailScreen: React.FC<TestDetailScreenProps> = ({
  testItem,
  isLoading = false,
  onBack,
  onOpenCart,
  onSelectPackage,
}) => {
  const {
    addToCart,
    cart,
    removeFromCart,
    strings,
    pushNav,
    resetNav,
    setActiveTab,
    collectionMode,
    setCollectionMode,
    language,
    openHelp,
    openShare,
    activePatient,
    verifiedReviews,
    hasVisitedScreen,
    markScreenVisited,
  } = useApp();

  const catStrings = strings.catalogue;
  const reviewStrings = strings.reviews;
  const isAllergyTest = testItem?.category === 'Allergy';
  const isFoodIntoleranceTest = testItem?.category === 'Food Intolerance';

  const visitKey = `testDetail:${testItem?.id || 'missing'}`;
  const [skeletonReady, setSkeletonReady] = useState<boolean>(() =>
    hasVisitedScreen(visitKey)
  );
  const [shareToastVisible, setShareToastVisible] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [showCalculatedInfo, setShowCalculatedInfo] = useState(false);

  useEffect(() => {
    if (hasVisitedScreen(visitKey)) {
      setSkeletonReady(true);
      return;
    }
    setSkeletonReady(false);
    const t = setTimeout(() => {
      markScreenVisited(visitKey);
      setSkeletonReady(true);
    }, 180);
    return () => clearTimeout(t);
  }, [visitKey, hasVisitedScreen, markScreenVisited]);

  const groupedParameterEntries = useMemo(() => {
    const params = testItem?.parameters || [];
    const hasGroups = params.some((p) => Boolean(p.group));
    if (!hasGroups) return [];
    const map = new Map<string, typeof params>();
    for (const p of params) {
      const g = p.group || 'Other';
      const arr = map.get(g) || [];
      arr.push(p);
      map.set(g, arr);
    }
    return Array.from(map.entries());
  }, [testItem?.parameters]);

  useEffect(() => {
    if (groupedParameterEntries.length > 0) {
      setOpenGroups({ [groupedParameterEntries[0][0]]: true });
    } else {
      setOpenGroups({});
    }
  }, [testItem?.id, groupedParameterEntries]);

  const homeAvailable = testItem ? !dataService.isPartnerOnly(testItem) : false;
  const faqs = useMemo(() => getFaqsByContext('test', 3), []);

  const primaryLab = useMemo(() => {
    const labs = dataService.getLabs();
    return labs[0] || { id: 'lab-1', name: 'Srotas Partner Diagnostic Lab', accreditation: '' };
  }, []);

  const verifiedAccreditation = useMemo(
    () => dataService.getVerifiedLabAccreditation(primaryLab.id),
    [primaryLab.id]
  );

  const includingPackages = useMemo(() => {
    if (!testItem) return [];
    const ids = testItem.inPackageIds || [];
    if (ids.length > 0) {
      return ids
        .map((id) => dataService.getPackageById(id))
        .filter((p): p is PackageItem => Boolean(p));
    }
    return dataService
      .getLivePackages()
      .filter((pkg) => pkg.testIds?.includes(testItem.id))
      .slice(0, 6);
  }, [testItem]);

  const testReviews = useMemo(() => {
    if (!testItem) return [];
    return (verifiedReviews || []).filter(
      (r) => !r.targetId || r.targetId === testItem.id
    );
  }, [verifiedReviews, testItem]);

  const ratingSummary = useMemo(
    () =>
      dataService.getRatingSummary(
        testReviews,
        SROTAS_CONFIG.decisions.D14_reviews.minForAverage
      ),
    [testReviews]
  );

  const bookingCountBadge = useMemo(
    () => dataService.formatBookingCountBadge(0, language),
    [language]
  );

  const headerTitle = isAllergyTest
    ? catStrings.allergenPanelHeader
    : catStrings.testDetailsHeader;

  if (isLoading || !skeletonReady) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col font-sans pb-56">
        <Header
          variant="plain"
          title={headerTitle}
          onBack={onBack}
          cartCount={cart.length}
          onCartClick={onOpenCart}
        />
        <Skeleton variant="detail" />
      </div>
    );
  }

  if (!testItem) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col font-sans pb-44">
        <Header
          variant="plain"
          title={headerTitle}
          onBack={onBack}
          cartCount={cart.length}
          onCartClick={onOpenCart}
        />
        <div className="p-5 flex-1 flex items-center justify-center">
          <ErrorState
            title={language === 'hi' ? 'जाँच लोड नहीं हो सकी' : 'Test Not Available'}
            message={
              language === 'hi'
                ? 'आपके द्वारा खोजी जा रही जाँच अभी लोड नहीं हो सकी।'
                : 'We could not load this test right now. Please try again.'
            }
            retryLabel={language === 'hi' ? 'पुनः प्रयास करें' : 'Try again'}
            onRetry={onBack}
            goHomeLabel={language === 'hi' ? 'होम पर जाएँ' : 'Go Home'}
            onGoHome={resetNav}
          />
        </div>
      </div>
    );
  }

  const inCart = cart.some((c) => c.id === testItem.id);
  const { tint: categoryTint } = getCategoryVisual(testItem.category);
  const testName = dataService.getTestName(testItem, language);
  const catName = dataService.getCategoryName(testItem.category, language);

  const countLabel = isAllergyTest
    ? testItem.testsCount === 1
      ? strings.details.allergenTestedSingle
      : strings.details.allergensTestedCount.replace('{n}', String(testItem.testsCount))
    : isFoodIntoleranceTest
    ? strings.details.foodsTestedCount.replace('{n}', String(testItem.testsCount))
    : dataService.getTestCountLabel(testItem, language);

  const allergyHeroVisual = testItem.imageSlot
    ? getAllergyCardVisual(testItem.id, testItem.imageSlot)
    : null;
  const heroThumbIcon = isFoodIntoleranceTest
    ? 'wheat'
    : allergyHeroVisual
    ? allergyHeroVisual.icon
    : getTestCategoryIcon(testItem.category, testItem.imageSlot);
  const heroThumbTone = isFoodIntoleranceTest
    ? 'teal'
    : allergyHeroVisual
    ? allergyHeroVisual.thumbTone
    : 'teal';

  const reviewNoteText = dataService.getTestReviewNote(testItem, language);
  const parameters = testItem.parameters || [];
  const hasRealDiscount = testItem.mrp > testItem.price && testItem.discountPct > 0;
  const savings = calculateSavings(testItem.mrp, testItem.price);
  const isPartner = !homeAvailable;

  const parametersHeading = isAllergyTest
    ? `${catStrings.allergensAccordionTitle} (${parameters.length})`
    : isFoodIntoleranceTest
    ? `${catStrings.foodsAccordionTitle} (${parameters.length})`
    : `${catStrings.parametersListTitle} (${parameters.length})`;

  const whatItMeasuresText =
    testItem.cardDescription?.trim() ||
    (language === 'hi'
      ? `यह टेस्ट ${catName} समूह की जाँच का हिस्सा है।`
      : `This test is part of the ${testItem.category} group of diagnostic tests.`);

  const fastingPlainWords =
    testItem.instructions?.trim() ||
    (() => {
      const lower = (testItem.fasting || '').toLowerCase();
      if (!lower || lower === 'none' || lower.startsWith('usually not') || lower.includes('not required')) {
        return language === 'hi'
          ? 'खाली पेट रहना ज़रूरी नहीं है। सामान्य भोजन व सादा पानी ले सकते हैं।'
          : 'No fasting needed. Normal eating and drinking plain water are fine.';
      }
      return language === 'hi'
        ? `${dataService.getFastingLabel(testItem.fasting, 'hi')}। सादा पानी पी सकते हैं।`
        : `${testItem.fasting}. Plain water is allowed and encouraged to keep you hydrated.`;
    })();

  const handleShare = async () => {
    const shareText = `${testName} — ${formatPrice(testItem.price)}`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: testName, text: shareText, url: window.location.href });
        return;
      } catch {
        // Fallback to ShareSheet
      }
    }
    openShare({ title: testName, text: shareText });
    setShareToastVisible(true);
    setTimeout(() => setShareToastVisible(false), 2200);
  };

  const handleBottomCta = () => {
    if (isPartner) {
      pushNav({ type: 'callbackPage' });
      return;
    }
    if (inCart) {
      if (onOpenCart) onOpenCart();
      else pushNav({ type: 'cartPage' });
      return;
    }
    addToCart({
      id: testItem.id,
      type: 'test',
      name: testItem.name,
      price: testItem.price,
      reportHours: testItem.reportHours,
      fasting: testItem.fasting,
      patientName: activePatient,
      homeCollection: true,
      mrp: testItem.mrp,
    });
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col font-sans pb-64 relative select-none">
      {/* 1. HEADER: back, title, cart, share */}
      <Header
        variant="plain"
        title={headerTitle}
        onBack={onBack}
        cartCount={cart.length}
        onCartClick={onOpenCart}
        onShareClick={handleShare}
      />

      {shareToastVisible && (
        <div className="fixed top-16 left-0 right-0 z-50 flex justify-center px-5 pointer-events-none">
          <div className="bg-[#072F3A] text-white px-4 py-2.5 rounded-full text-[13px] font-bold shadow-xl flex items-center gap-2 border border-white/20">
            <CheckCircle2 className="w-4 h-4 text-[#7EE0C3]" />
            <span>{language === 'hi' ? 'लिंक साझा करने के लिए तैयार' : 'Ready to share test'}</span>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3.5 px-4 pt-3">
        {/* Green safety banner */}
        <div className="rounded-[18px] bg-[#D6F3EA] border border-[#1E9E6A]/25 px-3.5 py-2.5 flex items-center gap-2.5 text-[#0B3C49]">
          <ShieldCheck className="w-4.5 h-4.5 text-[#1E9E6A] shrink-0" />
          <span className="text-[12.5px] font-semibold leading-snug">
            {catStrings.safeHygienicBanner}
          </span>
        </div>

        {isPartner && (
          <div className="bg-white rounded-[18px] px-4 py-3 border border-[#DCE8EA] flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
              <Building2 className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-bold text-[#0B3C49] leading-snug">
                {catStrings.atPartnerCentre}
              </div>
              <p className="text-[12px] text-[#5B7480] leading-snug mt-0.5">
                {catStrings.partnerCentreNote}
              </p>
            </div>
          </div>
        )}

        {/* 2. TITLE & HERO CARD */}
        <div className="bg-white rounded-[22px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1 flex flex-col gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11.5px] font-bold text-[#0B2B33] border border-black/5"
                  style={{ backgroundColor: `${categoryTint}40` }}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: categoryTint }}
                  />
                  <span>{catName}</span>
                </span>
                {countLabel && <Badge label={countLabel} tone="teal" />}
                {isPartner && <Badge label={catStrings.atPartnerCentre} tone="teal" />}
              </div>

              <h2 className="text-[20px] font-extrabold text-[#0B2B33] font-heading leading-snug break-normal [overflow-wrap:break-word]">
                {testName}
              </h2>

              {testItem.alsoKnownAs && testItem.alsoKnownAs.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11.5px] font-bold text-[#5B7480]">
                    {strings.details.alsoCalled}:
                  </span>
                  {testItem.alsoKnownAs.slice(0, 4).map((alias, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-0.5 rounded-full bg-[#F3F9F9] border border-[#DCE8EA] text-[#0B2B33] text-[11.5px] font-medium"
                    >
                      {alias}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <HomeArtwork
              imageSlot={testItem.imageSlot}
              icon={heroThumbIcon}
              thumbTone={heroThumbTone}
              alt={testName}
              variant="thumb"
              iconSize="md"
              className="w-16 h-16 rounded-2xl shrink-0 border border-[#DCE8EA]"
            />
          </div>

          {/* 3. THREE ICON FACTS */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#DCE8EA]">
            <div className="rounded-2xl bg-[#F3F9F9] p-2.5 flex flex-col gap-1">
              <div className="w-7 h-7 rounded-xl bg-white text-[#0F5C6B] flex items-center justify-center border border-[#DCE8EA]">
                <Droplet className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10.5px] font-bold text-[#5B7480]">
                {strings.filters?.sampleType || 'Sample'}
              </span>
              <span className="text-[12px] font-bold text-[#0B2B33] leading-snug break-normal [overflow-wrap:break-word]">
                {dataService.getSampleLabel(testItem.sample, language)}
              </span>
            </div>

            <div className="rounded-2xl bg-[#F3F9F9] p-2.5 flex flex-col gap-1">
              <div className="w-7 h-7 rounded-xl bg-white text-[#0F5C6B] flex items-center justify-center border border-[#DCE8EA]">
                <Clock className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10.5px] font-bold text-[#5B7480]">
                {strings.filters?.fasting || 'Fasting'}
              </span>
              <span className="text-[12px] font-bold text-[#0B2B33] leading-snug break-normal [overflow-wrap:break-word]">
                {formatFastingLabel(testItem.fasting, language)}
              </span>
            </div>

            <div className="rounded-2xl bg-[#F3F9F9] p-2.5 flex flex-col gap-1">
              <div className="w-7 h-7 rounded-xl bg-white text-[#0F5C6B] flex items-center justify-center border border-[#DCE8EA]">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10.5px] font-bold text-[#5B7480]">
                {strings.filters?.reportTime || 'Report time'}
              </span>
              <span className="text-[12px] font-bold text-[#0B2B33] leading-snug">
                {formatReportLabel(testItem.reportHours, language)}
              </span>
            </div>
          </div>
        </div>

        {/* 4. PRICE CARD + RATING */}
        <div className="bg-white rounded-[22px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <PriceBlock
                price={testItem.price}
                mrp={hasRealDiscount ? testItem.mrp : undefined}
                size="lg"
              />
              {hasRealDiscount && (
                <Badge
                  label={catStrings.offLabel.replace('{pct}', String(Math.floor(testItem.discountPct)))}
                  tone="mint"
                />
              )}
            </div>

            <Rating
              average={ratingSummary.average ?? undefined}
              count={ratingSummary.count}
              minForAverage={SROTAS_CONFIG.decisions.D14_reviews.minForAverage}
              newLabel={catStrings.newRatingBadge}
            />
          </div>

          {savings > 0 && (
            <span className="text-[12px] font-semibold text-[#1E9E6A]">
              {(catStrings.saveAmount || 'Save ₹{amount}').replace(
                '{amount}',
                savings.toLocaleString('en-IN')
              )}
            </span>
          )}

          {bookingCountBadge && (
            <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#0F5C6B]">
              <Users className="w-3.5 h-3.5" />
              <span>{bookingCountBadge}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#DCE8EA]">
            <span className="text-[12px] text-[#5B7480]">
              {strings.care.labPartnerPrices}
            </span>
            {inCart && !isPartner && (
              <button
                type="button"
                onClick={() => removeFromCart(testItem.id)}
                className="text-[12px] font-bold text-[#D64545] hover:underline cursor-pointer shrink-0"
              >
                {language === 'hi' ? 'कार्ट से हटाएं' : 'Remove from cart'}
              </button>
            )}
          </div>
        </div>

        {/* Report Story Teaser */}
        <div className="flex flex-col gap-2">
          <ReportStoryRow />
          <p className="text-[12px] text-[#5B7480] px-1 leading-relaxed">
            {catStrings.reportStoryTeaser}
          </p>
        </div>

        {/* Sample collection selector */}
        <div className="bg-white rounded-[22px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-extrabold text-[#0B2B33] font-heading">
              {language === 'hi' ? 'सैंपल कलेक्शन' : 'Sample collection'}
            </h3>
            {homeAvailable && (
              <span className="text-[11.5px] font-medium text-[#5B7480]">
                {language === 'hi' ? 'सुविधा चुनें' : 'Select mode'}
              </span>
            )}
          </div>

          {homeAvailable ? (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setCollectionMode('home')}
                className={`py-2.5 px-3 rounded-2xl flex items-center justify-center gap-2 text-[13px] transition-all cursor-pointer ${
                  collectionMode === 'home'
                    ? 'border-2 border-[#0F5C6B] bg-[#EAF7F4] text-[#0B3C49] font-bold'
                    : 'border border-[#DCE8EA] bg-white text-[#5B7480] font-medium'
                }`}
              >
                <Home className="w-4 h-4 shrink-0" />
                <span>{language === 'hi' ? 'घर से कलेक्शन' : 'Home collection'}</span>
              </button>
              <button
                type="button"
                onClick={() => setCollectionMode('lab')}
                className={`py-2.5 px-3 rounded-2xl flex items-center justify-center gap-2 text-[13px] transition-all cursor-pointer ${
                  collectionMode === 'lab'
                    ? 'border-2 border-[#0F5C6B] bg-[#EAF7F4] text-[#0B3C49] font-bold'
                    : 'border border-[#DCE8EA] bg-white text-[#5B7480] font-medium'
                }`}
              >
                <Building2 className="w-4 h-4 shrink-0" />
                <span>{language === 'hi' ? 'लैब विज़िट' : 'Lab visit'}</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[13px] font-bold text-[#0F5C6B]">
              <Building2 className="w-4 h-4 shrink-0" />
              <span>{catStrings.atPartnerCentre}</span>
            </div>
          )}
        </div>

        {/* 5. WHAT IT CHECKS + CLINICAL NOTE */}
        <div className="bg-white rounded-[22px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-2.5">
          <h3 className="text-[16px] font-extrabold text-[#0B2B33] font-heading">
            {strings.details.whatItMeasures}
          </h3>
          <p className="text-[13.5px] text-[#5B7480] leading-relaxed">
            {whatItMeasuresText}
          </p>

          {reviewNoteText && (
            <div className="mt-1 p-3 rounded-2xl bg-[#F3F9F9] border border-[#DCE8EA] flex items-start gap-2.5">
              <Info className="w-4 h-4 text-[#0F5C6B] shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <span className="text-[11px] font-extrabold text-[#0F5C6B] uppercase tracking-wide block">
                  {catStrings.clinicalNoteLabel}
                </span>
                <p className="text-[12.5px] text-[#0B2B33] leading-relaxed mt-0.5">
                  {reviewNoteText}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 6. PARAMETERS / ALLERGENS ACCORDION (C11 & C12) */}
        {parameters.length > 0 && (
          <div className="bg-white rounded-[22px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <h3 className="text-[18px] font-semibold text-[#0B2B33] font-heading">
                {parametersHeading}
              </h3>
              <button
                type="button"
                onClick={() => setShowCalculatedInfo((prev) => !prev)}
                aria-label="About parameter values"
                aria-expanded={showCalculatedInfo}
                className="w-5 h-5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] border border-[#DCE8EA] text-[11px] font-bold flex items-center justify-center shrink-0 cursor-pointer"
              >
                i
              </button>
            </div>

            {showCalculatedInfo && (
              <p className="text-[12px] text-[#5B7480] leading-relaxed bg-[#F3F9F9] rounded-xl px-3 py-2">
                {catStrings.calculatedInfoNote}
              </p>
            )}

            {groupedParameterEntries.length > 0 ? (
              <div className="divide-y divide-[#DCE8EA]">
                {groupedParameterEntries.map(([groupName, items]) => {
                  const isGroupOpen = Boolean(openGroups[groupName]);
                  const localizedGroup = dataService.getParameterGroupName(groupName, language);
                  return (
                    <div key={groupName} className="py-2.5 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenGroups((prev) => ({
                            ...prev,
                            [groupName]: !prev[groupName],
                          }))
                        }
                        className="w-full flex items-center justify-between gap-2 py-1 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <span className="text-[14px] font-bold text-[#0B2B33] leading-snug">
                            {localizedGroup}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[11px] font-extrabold tabular-nums shrink-0">
                            {items.length}
                          </span>
                        </div>
                        {isGroupOpen ? (
                          <ChevronUp className="w-4 h-4 text-[#0F5C6B] shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#5B7480] shrink-0" />
                        )}
                      </button>

                      {isGroupOpen && (
                        <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5">
                          {items.map((param, idx) => (
                            <div
                              key={`${groupName}-${idx}`}
                              className="flex items-center gap-1.5 text-[13px] text-[#0B2B33] min-w-0 leading-snug"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-[#5B7480] shrink-0" />
                              <span className="truncate">{param.name}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                {parameters.map((param, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1.5 text-[13px] text-[#0B2B33] min-w-0 leading-snug"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#5B7480] shrink-0" />
                    <span className="truncate">{param.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 7. HOW TO PREPARE */}
        <div className="bg-white rounded-[22px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-3">
          <h3 className="text-[16px] font-extrabold text-[#0B2B33] font-heading">
            {strings.details.howToPrepare}
          </h3>
          <p className="text-[13px] font-semibold text-[#0F5C6B] leading-relaxed">
            {fastingPlainWords}
          </p>
          <div className="bg-[#F3F9F9] p-3.5 rounded-2xl border border-[#DCE8EA] space-y-2 text-[12.5px] text-[#0B2B33]">
            <div className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0F5C6B] mt-2 shrink-0" />
              <span>
                {homeAvailable ? strings.details.carryIdHome : strings.details.carryIdLab}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0F5C6B] mt-2 shrink-0" />
              <span>{strings.details.medicineTip}</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0F5C6B] mt-2 shrink-0" />
              <span>{strings.details.looseSleeveTip}</span>
            </div>
          </div>
        </div>

        {/* 8. ALSO INCLUDED IN THESE PACKAGES */}
        {includingPackages.length > 0 && (
          <section className="flex flex-col gap-2.5">
            <h3 className="text-[20px] font-semibold text-[#0B2B33] font-heading">
              {catStrings.alsoIncludedInPackages}
            </h3>
            <div className="-mx-4 px-4 flex items-start gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-1">
              {includingPackages.map((pkg) => (
                <PackageCatalogueCard
                  key={pkg.id}
                  pkg={pkg}
                  layout="carousel"
                  onOpen={(selected, section) =>
                    onSelectPackage && onSelectPackage(selected, section)
                  }
                />
              ))}
            </div>
          </section>
        )}

        {/* 9. HOW COLLECTION WORKS */}
        {homeAvailable && <HowCollectionWorks />}

        {/* 10. PARTNER LAB */}
        <div className="bg-white rounded-[22px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#D6F3EA] text-[#0B3C49] flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-[14px] font-extrabold text-[#0B2B33] leading-snug">
              {catStrings.labPartnerHeading}
            </h3>
            <div className="text-[13px] font-bold text-[#0F5C6B] leading-snug mt-0.5">
              {dataService.getCleanLabName(primaryLab.name)}
            </div>
            <p className="text-[12px] text-[#5B7480] leading-snug mt-0.5">
              {verifiedAccreditation
                ? `${verifiedAccreditation.accreditation} (${verifiedAccreditation.certId}) • Valid until ${formatUiDate(verifiedAccreditation.validUntil)}`
                : catStrings.partnerLabNotice}
            </p>
          </div>
        </div>

        {/* CUSTOMER REVIEWS CAROUSEL + RV2 SEE ALL */}
        <section className="bg-white rounded-[22px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h3 className="text-[20px] font-semibold text-[#0B2B33] font-heading">
                {catStrings.customerReviewsTitle}
              </h3>
              <Rating
                average={ratingSummary.average ?? undefined}
                count={ratingSummary.count}
                minForAverage={SROTAS_CONFIG.decisions.D14_reviews.minForAverage}
                newLabel={catStrings.newRatingBadge}
              />
            </div>
            <button
              type="button"
              onClick={() =>
                pushNav({
                  type: 'verifiedReviewsPage',
                  itemId: testItem.id,
                  itemType: 'test',
                  itemName: testName,
                })
              }
              className="text-[12.5px] font-bold text-[#0F5C6B] inline-flex items-center gap-0.5 cursor-pointer shrink-0"
            >
              <span>{catStrings.reviewsSeeAll}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {testReviews.length > 0 ? (
            <div className="-mx-4 px-4 flex items-stretch gap-3 overflow-x-auto no-scrollbar snap-x">
              {testReviews.slice(0, 6).map((rev) => (
                <div
                  key={rev.id}
                  className="snap-start shrink-0 w-[260px] rounded-[18px] bg-[#F3F9F9] border border-[#DCE8EA] p-3.5 flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating
                              ? 'text-[#F4A62A] fill-[#F4A62A]'
                              : 'text-[#DCE8EA]'
                          }`}
                        />
                      ))}
                    </div>
                    <Badge label={reviewStrings.verifiedBadge} tone="mint" />
                  </div>
                  <p className="text-[13px] text-[#0B2B33] leading-relaxed">
                    {rev.text}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-[#5B7480] pt-1 border-t border-[#DCE8EA]/60">
                    <span className="font-bold text-[#0B2B33]">
                      {rev.customerName} · {reviewStrings.verifiedCustomer}
                    </span>
                    <span>{formatUiDate(rev.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <button
              type="button"
              onClick={() =>
                pushNav({
                  type: 'verifiedReviewsPage',
                  itemId: testItem.id,
                  itemType: 'test',
                  itemName: testName,
                })
              }
              className="rounded-[16px] bg-[#F3F9F9] border border-[#DCE8EA] p-3.5 text-left flex items-start gap-3 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                <Star className="w-4.5 h-4.5 text-[#F4A62A] fill-[#F4A62A]" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-bold text-[#0B2B33] leading-snug">
                  {catStrings.reviewsColdStartTitle}
                </div>
                <p className="text-[12px] text-[#5B7480] leading-snug mt-0.5">
                  {catStrings.reviewsColdStartSub}
                </p>
              </div>
            </button>
          )}
        </section>

        {/* 11. GOOD TO KNOW (C11 & C12 allergen/food intolerance guidance) */}
        <div className="bg-white rounded-[22px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0 mt-0.5">
            <Info className="w-4 h-4" />
          </div>
          <div className="flex flex-col gap-1.5 min-w-0 flex-1">
            <h3 className="text-[14px] font-extrabold text-[#0B2B33]">
              {catStrings.goodToKnowTitle}
            </h3>
            {isAllergyTest ? (
              <>
                <p className="text-[13px] text-[#0B2B33] font-medium leading-relaxed">
                  {catStrings.antihistamineCaution}
                </p>
                <p className="text-[12.5px] text-[#5B7480] leading-relaxed">
                  {strings.details.allergySensitisationNote}
                </p>
              </>
            ) : isFoodIntoleranceTest ? (
              <p className="text-[13px] text-[#0B2B33] font-medium leading-relaxed">
                {strings.details.foodIntoleranceGoodToKnow}
              </p>
            ) : (
              <p className="text-[13px] text-[#5B7480] leading-relaxed">
                {strings.details.oneTestDisclaimer}
              </p>
            )}
          </div>
        </div>

        <AdvisorBanner
          onCall={() =>
            openHelp({
              context: testItem ? dataService.getTestName(testItem, language) : 'Test Details',
              preselected: 'call',
            })
          }
          onCallback={() => pushNav({ type: 'callbackPage' })}
        />

        {/* 12. FAQS */}
        {faqs.length > 0 && (
          <div className="flex flex-col gap-2">
            <h3 className="text-[20px] font-semibold text-[#0B2B33] font-heading">
              {strings.details.faqs}
            </h3>
            <Accordion
              items={faqs.map((faq, idx) => ({
                id: `test-faq-${idx}`,
                title: language === 'hi' ? faq.qHi : faq.qEn,
                content: (
                  <p className="text-[13px] text-[#5B7480] leading-relaxed">
                    {language === 'hi' ? faq.aHi : faq.aEn}
                  </p>
                ),
              }))}
            />
            <button
              type="button"
              onClick={() => openHelp({ context: `Test • ${testItem.name}` })}
              className="self-start text-[12.5px] font-bold text-[#0F5C6B] hover:underline py-1 cursor-pointer"
            >
              {language === 'hi' ? 'क्या चुनने में सहायता चाहिए?' : 'Need help choosing?'}
            </button>
          </div>
        )}

        <p className="px-1 text-[12px] text-[#5B7480] leading-relaxed">
          {catStrings.medicalNote}
        </p>
      </div>

      {/* 13. STICKY BOTTOM ACTION BAR */}
      <BottomActionBar
        price={testItem.price}
        mrp={hasRealDiscount ? testItem.mrp : undefined}
        caption={
          isPartner
            ? catStrings.atPartnerCentre
            : catStrings.reportInHoursCompact.replace(
                '{hours}',
                String(testItem.reportHours || 24)
              )
        }
        ctaLabel={
          isPartner
            ? catStrings.requestCallback
            : inCart
            ? strings.details.viewCart
            : strings.common.addToCart
        }
        onCtaClick={handleBottomCta}
        withBottomNavOffset
      />
    </div>
  );
};

export default TestDetailScreen;
