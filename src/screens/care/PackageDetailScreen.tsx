import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Award,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  FlaskConical,
  Home,
  Info,
  Layers,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import dataService, { PackageItem, TestItem } from '../../data/dataService';
import { formatPrice, formatUiDate } from '../../utils/formatters';
import { getFaqsByContext } from '../../content/faqs';
import {
  calculateSavings,
  formatFastingLabel,
  formatReportLabel,
  getPackageCoverAsset,
} from '../../utils/careHelpers';
import { useApp } from '../../state/AppContext';
import { SROTAS_CONFIG } from '../../config/features';
import { HowCollectionWorks } from '../../components/showcase';
import ReportStoryRow from '../../components/ReportStoryRow';
import { PackageCatalogueCard } from '../../components/CatalogueCards';
import HomeArtwork from '../home/HomeArtwork';
import {
  Accordion,
  AdvisorBanner,
  Badge,
  Banner,
  BottomActionBar,
  ErrorState,
  Header,
  OfferStrip,
  PriceBlock,
  Rating,
  Skeleton,
} from '../../components/ui';

interface PackageDetailScreenProps {
  packageItem?: PackageItem | null;
  initialSection?: 'includes';
  isLoading?: boolean;
  onBack: () => void;
  onOpenCart: () => void;
  onSelectPackage?: (pkg: PackageItem, section?: 'includes') => void;
  onSelectTest?: (test: TestItem) => void;
}

export const PackageDetailScreen: React.FC<PackageDetailScreenProps> = ({
  packageItem,
  initialSection,
  isLoading = false,
  onBack,
  onOpenCart,
  onSelectPackage,
  onSelectTest,
}) => {
  const {
    cart,
    strings,
    pushNav,
    resetNav,
    setActiveTab,
    setComparePackages,
    collectionMode,
    setCollectionMode,
    language,
    openHelp,
    openShare,
    user,
    familyMembers,
    activePatient,
    verifiedReviews,
    hasVisitedScreen,
    markScreenVisited,
  } = useApp();

  const catStrings = strings.catalogue;
  const reviewStrings = strings.reviews;
  const homeAvailable = packageItem ? !dataService.isPartnerOnly(packageItem) : false;

  const visitKey = `packageDetail:${packageItem?.id || 'missing'}`;
  const [skeletonReady, setSkeletonReady] = useState<boolean>(() =>
    hasVisitedScreen(visitKey)
  );
  const [selectedMembers, setSelectedMembers] = useState<1 | 2 | 4>(1);
  const [expandedIncludes, setExpandedIncludes] = useState<Record<string, boolean>>({});
  const [showAllProfiles, setShowAllProfiles] = useState(false);
  const [showCalculatedInfo, setShowCalculatedInfo] = useState(false);
  const [shareToastVisible, setShareToastVisible] = useState(false);
  const includesSectionRef = useRef<HTMLDivElement | null>(null);

  const eligibility = useMemo(
    () => (packageItem ? dataService.getPackageEligibility(packageItem) : null),
    [packageItem]
  );

  const activeMemberObj = useMemo(() => {
    if (activePatient === user.name) {
      return { name: user.name, dob: user.dob, gender: user.gender, relation: 'Self' };
    }
    const found = familyMembers.find((m) => m.name === activePatient);
    return found || { name: activePatient };
  }, [activePatient, user, familyMembers]);

  const activeMemberFit = useMemo(() => {
    if (!packageItem) return { fits: true };
    return dataService.checkMemberFitsPackage(activeMemberObj, packageItem, language);
  }, [activeMemberObj, packageItem, language]);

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

  // Reset member selector & default first accordion when package changes
  useEffect(() => {
    setSelectedMembers(eligibility?.coupleOnly ? 2 : 1);
    setShowAllProfiles(false);
    if (packageItem?.includes && packageItem.includes.length > 0) {
      setExpandedIncludes({ [packageItem.includes[0].testId]: true });
    } else {
      setExpandedIncludes({});
    }
  }, [packageItem?.id, eligibility?.coupleOnly]);

  // Scroll to "Tests included" when opened via package card checklist/link
  useEffect(() => {
    if (initialSection !== 'includes' || !skeletonReady || isLoading) return;
    const t = window.setTimeout(() => {
      includesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    return () => window.clearTimeout(t);
  }, [initialSection, skeletonReady, isLoading, packageItem?.id]);

  const faqs = useMemo(() => getFaqsByContext('package', 3), []);

  const hasGroupPricing = Boolean(eligibility?.groupPricingEligible);

  const memberPricing = useMemo(() => {
    if (!packageItem) {
      return { total: 0, perPerson: 0, labelEn: '1 member', labelHi: '1 सदस्य' };
    }
    return dataService.getPackageMemberPrice(packageItem, selectedMembers);
  }, [packageItem, selectedMembers]);

  const partnerTestNames = useMemo(() => {
    if (!packageItem?.partnerItemIds?.length) return [];
    return packageItem.partnerItemIds
      .map((id) => dataService.getTestById(id)?.name)
      .filter((n): n is string => Boolean(n));
  }, [packageItem]);

  const similarPackages = useMemo(() => {
    if (!packageItem) return [];
    const currentConcerns = new Set((packageItem.concerns || []).map((c) => c.toLowerCase()));
    const all = dataService.getLivePackages().filter(
      (p) =>
        SROTAS_CONFIG.flags.corporate ||
        (p.fullBodyTier || '').toLowerCase() !== 'corporate'
    );
    return all
      .filter((p) => {
        if (p.id === packageItem.id) return false;
        if (packageItem.gender === 'Female' && p.gender === 'Male') return false;
        if (packageItem.gender === 'Male' && p.gender === 'Female') return false;
        return true;
      })
      .sort((a, b) => {
        const aMatches = (a.concerns || []).some((c) => currentConcerns.has(c.toLowerCase()));
        const bMatches = (b.concerns || []).some((c) => currentConcerns.has(c.toLowerCase()));
        if (aMatches && !bMatches) return -1;
        if (!aMatches && bMatches) return 1;
        return Number(b.popular) - Number(a.popular);
      })
      .slice(0, 6);
  }, [packageItem]);

  const primaryLab = useMemo(() => {
    const labs = dataService.getLabs();
    return labs[0] || { id: 'lab-1', name: 'Srotas Partner Diagnostic Lab', accreditation: '' };
  }, []);

  const verifiedAccreditation = useMemo(
    () => dataService.getVerifiedLabAccreditation(primaryLab.id),
    [primaryLab.id]
  );

  const pkgReviews = useMemo(() => {
    if (!packageItem) return [];
    return (verifiedReviews || []).filter(
      (r) => !r.targetId || r.targetId === packageItem.id
    );
  }, [verifiedReviews, packageItem]);

  const ratingSummary = useMemo(
    () =>
      dataService.getRatingSummary(
        pkgReviews,
        SROTAS_CONFIG.decisions.D14_reviews.minForAverage
      ),
    [pkgReviews]
  );

  // Blueprint §4.12 RV4: Booking count hidden below 50 completed bookings
  const bookingCountBadge = useMemo(
    () => dataService.formatBookingCountBadge(0, language),
    [language]
  );

  const preparationFastingText = useMemo(() => {
    if (!packageItem) return language === 'hi' ? 'उपवास आवश्यक नहीं' : 'No fasting needed';
    const lower = (packageItem.fasting || '').toLowerCase();
    if (!lower || lower === 'none' || lower.startsWith('usually not') || lower.includes('not required')) {
      return language === 'hi'
        ? 'उपवास ज़रूरी नहीं है। सामान्य भोजन व सादा पानी ले सकते हैं।'
        : 'No fasting needed. Normal eating and drinking plain water are fine.';
    }
    return language === 'hi'
      ? `${dataService.getFastingLabel(packageItem.fasting, 'hi')}। सादा पानी पी सकते हैं।`
      : `${packageItem.fasting}. Plain water is allowed and encouraged to keep you hydrated.`;
  }, [packageItem, language]);

  if (isLoading || !skeletonReady) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col font-sans pb-56">
        <Header
          variant="plain"
          title={catStrings.packageDetailsHeader}
          onBack={onBack}
          cartCount={cart.length}
          onCartClick={onOpenCart}
        />
        <Skeleton variant="detail" />
      </div>
    );
  }

  if (!packageItem) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col font-sans pb-44">
        <Header
          variant="plain"
          title={catStrings.packageDetailsHeader}
          onBack={onBack}
          cartCount={cart.length}
          onCartClick={onOpenCart}
        />
        <div className="p-5 flex-1 flex items-center justify-center">
          <ErrorState
            title={language === 'hi' ? 'पैकेज लोड नहीं हो सका' : 'Package Not Available'}
            message={
              language === 'hi'
                ? 'आपके द्वारा खोजा गया हेल्थ पैकेज अभी लोड नहीं हो सका।'
                : 'We could not load this health package right now. Please try again.'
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

  const inCart = cart.some((c) => c.id === packageItem.id);
  const pkgName = dataService.getPackageName(packageItem, language);
  const scaledMrp = (packageItem.mrp || packageItem.price) * selectedMembers;
  const activePrice = memberPricing.total || packageItem.price;
  const savings = calculateSavings(scaledMrp, activePrice);
  const coverAsset = getPackageCoverAsset(packageItem);
  const headlineLabel = dataService.getPackageHeadlineLabel(packageItem, language);
  const subLabel = dataService.getPackageSubLabel(packageItem, language);
  const primaryConcern =
    dataService.getPrimaryConcern(packageItem) || packageItem.carePlan || packageItem.tile;
  const isPartner = !homeAvailable;
  const discountFloor = Math.floor(packageItem.discountPct || 0);
  const coupleInfo = hasGroupPricing
    ? dataService.getPackageMemberPrice(packageItem, 2)
    : null;

  const handleShare = async () => {
    const shareTitle = pkgName;
    const shareText = `${pkgName} — ${headlineLabel} • ${formatPrice(activePrice)}`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url: window.location.href });
        return;
      } catch {
        // Fallback to Share sheet / toast
      }
    }
    openShare({ title: shareTitle, text: shareText });
    setShareToastVisible(true);
    setTimeout(() => setShareToastVisible(false), 2200);
  };

  const handlePrimaryAction = () => {
    if (!activeMemberFit.fits) {
      pushNav({ type: 'selectMembersPage', packageId: packageItem.id });
      return;
    }
    if (isPartner) {
      pushNav({ type: 'callbackPage' });
      return;
    }
    if (inCart) {
      onOpenCart();
      return;
    }
    // Blueprint §4.4 C10 & §5.1: Book Now -> B1 Select Members page
    pushNav({ type: 'selectMembersPage', packageId: packageItem.id });
  };

  const toggleIncludeProfile = (testId: string) => {
    setExpandedIncludes((prev) => ({ ...prev, [testId]: !prev[testId] }));
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col font-sans pb-64 relative select-none">
      {/* 1. HEADER: back, "Package Details", cart with badge, share */}
      <Header
        variant="plain"
        title={catStrings.packageDetailsHeader}
        onBack={onBack}
        cartCount={cart.length}
        onCartClick={onOpenCart}
        onShareClick={handleShare}
      />

      {shareToastVisible && (
        <div className="fixed top-16 left-0 right-0 z-50 flex justify-center px-5 pointer-events-none">
          <div className="bg-[#072F3A] text-white px-4 py-2.5 rounded-full text-[13px] font-bold shadow-xl flex items-center gap-2 border border-white/20">
            <CheckCircle2 className="w-4 h-4 text-[#7EE0C3]" />
            <span>{language === 'hi' ? 'लिंक साझा करने के लिए तैयार' : 'Ready to share package'}</span>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3.5 px-4 pt-3">
        {/* 2. GREEN BANNER: Verified collection & partner lab care */}
        <div className="rounded-[18px] bg-[#D6F3EA] border border-[#1E9E6A]/25 px-3.5 py-2.5 flex items-center gap-2.5 text-[#0B3C49]">
          <ShieldCheck className="w-4.5 h-4.5 text-[#1E9E6A] shrink-0" />
          <span className="text-[12.5px] font-semibold leading-snug">
            {catStrings.safeHygienicBanner}
          </span>
        </div>

        {!activeMemberFit.fits && (
          <Banner
            variant="warning"
            title={
              language === 'hi'
                ? `${activePatient} के लिए उपयुक्त नहीं`
                : `Not suitable for ${activePatient}`
            }
            message={activeMemberFit.reason || ''}
            actionLabel={catStrings.chooseWhoItIsFor || 'Choose who it is for'}
            onAction={() => pushNav({ type: 'selectMembersPage', packageId: packageItem.id })}
          />
        )}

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
                {partnerTestNames.length > 0
                  ? `${catStrings.partnerCentreNote} (${partnerTestNames.join(' • ')})`
                  : catStrings.partnerCentreNote}
              </p>
            </div>
          </div>
        )}

        {/* 3 & 4. NAME + TEST COUNT BADGE + ABOUT THE TEST + 5. THREE-ICON ROW */}
        <div className="bg-white rounded-[22px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1 flex flex-col gap-1.5">
              {primaryConcern && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge
                    label={dataService.getConcernName(primaryConcern, language)}
                    tone="teal"
                  />
                  {isPartner && (
                    <Badge label={catStrings.atPartnerCentre} tone="teal" />
                  )}
                </div>
              )}

              <h2 className="text-[20px] font-extrabold text-[#0B2B33] font-heading leading-snug break-normal [overflow-wrap:break-word]">
                {pkgName}
              </h2>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-baseline gap-1.5 bg-[#EAF7F4] text-[#0F5C6B] px-3 py-1 rounded-full border border-[#DCE8EA]">
                  <FlaskConical className="w-3.5 h-3.5 self-center shrink-0" />
                  <span className="font-extrabold text-[12.5px]">{headlineLabel}</span>
                  <span className="font-semibold text-[11.5px] text-[#5B7480]">{subLabel}</span>
                </span>
              </div>
            </div>

            <HomeArtwork
              assetKey={coverAsset}
              imageSlot={packageItem.imageSlot}
              icon="flask"
              variant="thumb"
              iconSize="md"
              className="w-16 h-16 rounded-2xl shrink-0 border border-[#DCE8EA]"
            />
          </div>

          {/* 4. About the test */}
          <p className="text-[13.5px] text-[#5B7480] leading-relaxed">
            {packageItem.whoFor}
          </p>

          {/* 5. Icons row: fasting hours, who it is for, age range */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#DCE8EA]">
            <div className="rounded-2xl bg-[#F3F9F9] p-2.5 flex flex-col gap-1">
              <div className="w-7 h-7 rounded-xl bg-white text-[#0F5C6B] flex items-center justify-center border border-[#DCE8EA]">
                <Clock className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10.5px] font-bold text-[#5B7480]">
                {strings.filters?.fasting || 'Fasting'}
              </span>
              <span className="text-[12px] font-bold text-[#0B2B33] leading-snug">
                {formatFastingLabel(packageItem.fasting, language)}
              </span>
            </div>

            <div className="rounded-2xl bg-[#F3F9F9] p-2.5 flex flex-col gap-1">
              <div className="w-7 h-7 rounded-xl bg-white text-[#0F5C6B] flex items-center justify-center border border-[#DCE8EA]">
                <UserCheck className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10.5px] font-bold text-[#5B7480]">
                {language === 'hi' ? 'उपयुक्तता' : 'For'}
              </span>
              <span className="text-[12px] font-bold text-[#0B2B33] leading-snug">
                {dataService.getWhoForLabel(packageItem, language)}
              </span>
            </div>

            <div className="rounded-2xl bg-[#F3F9F9] p-2.5 flex flex-col gap-1">
              <div className="w-7 h-7 rounded-xl bg-white text-[#0F5C6B] flex items-center justify-center border border-[#DCE8EA]">
                <Calendar className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10.5px] font-bold text-[#5B7480]">
                {language === 'hi' ? 'आयु वर्ग' : 'Age range'}
              </span>
              <span className="text-[12px] font-bold text-[#0B2B33] leading-snug">
                {dataService.getAgeBandLabel(packageItem.ageBand || 'All ages', language)}
              </span>
            </div>
          </div>

          {eligibility?.isChildUnder12 && (
            <p className="text-[12px] font-medium text-[#5B7480] leading-snug">
              {catStrings.childFastingNote || 'Ask your doctor about fasting for your child.'}
            </p>
          )}
        </div>

        {/* 6. PRICE BLOCK + RATING + 7. MEMBER SELECTOR + 8. BOOKINGS COUNT */}
        <div className="bg-white rounded-[22px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 flex-wrap">
                <PriceBlock
                  price={activePrice}
                  mrp={scaledMrp > activePrice ? scaledMrp : undefined}
                  size="lg"
                />
                {discountFloor > 0 && (
                  <Badge
                    label={catStrings.offLabel.replace('{pct}', String(discountFloor))}
                    tone="mint"
                  />
                )}
              </div>
              {savings > 0 && (
                <span className="text-[12px] font-semibold text-[#1E9E6A]">
                  {(catStrings.saveAmount || 'Save ₹{amount}').replace(
                    '{amount}',
                    savings.toLocaleString('en-IN')
                  )}
                </span>
              )}
            </div>

            {/* Star rating beside price (Blueprint 4.12 RV5: "New" below 5 reviews) */}
            <Rating
              average={ratingSummary.average ?? undefined}
              count={ratingSummary.count}
              minForAverage={SROTAS_CONFIG.decisions.D14_reviews.minForAverage}
              newLabel={catStrings.newRatingBadge}
            />
          </div>

          {/* 8. Bookings count (strictly hidden below 50 per Blueprint 4.12 RV4) */}
          {bookingCountBadge && (
            <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#0F5C6B]">
              <Users className="w-3.5 h-3.5" />
              <span>{bookingCountBadge}</span>
            </div>
          )}

          {eligibility?.coupleOnly && (
            <div className="pt-3 border-t border-[#DCE8EA] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[13px] font-bold text-[#0B3C49]">
                <Users className="w-4 h-4 text-[#0F5C6B]" />
                <span>{catStrings.forTwoPeople || 'For 2 people'}</span>
              </div>
              {memberPricing.perPerson > 0 && (
                <span className="text-[12px] font-semibold text-[#5B7480] tabular-nums">
                  {formatPrice(memberPricing.perPerson)} / {catStrings.perPerson}
                </span>
              )}
            </div>
          )}

          {/* 7. Member selector (1 to 4) ONLY for everyone adult packages with group pricing */}
          {hasGroupPricing && (
            <div className="flex flex-col gap-2.5 pt-3 border-t border-[#DCE8EA]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[12.5px] font-extrabold text-[#0B2B33]">
                  <Users className="w-4 h-4 text-[#0F5C6B]" />
                  <span>{catStrings.memberPricingTitle}</span>
                </div>
                {!isPartner && (
                  <button
                    type="button"
                    onClick={() => pushNav({ type: 'selectMembersPage', packageId: packageItem.id })}
                    className="text-[12px] font-bold text-[#0F5C6B] hover:underline cursor-pointer shrink-0"
                  >
                    {catStrings.selectMembersCta}
                  </button>
                )}
              </div>

              {selectedMembers === 1 && coupleInfo && coupleInfo.perPerson > 0 && (
                <OfferStrip
                  text={catStrings.addMoreMemberDeal
                    .replace('{count}', '1')
                    .replace('{perPerson}', coupleInfo.perPerson.toLocaleString('en-IN'))}
                  actionLabel={catStrings.member2}
                  onAction={() => setSelectedMembers(2)}
                />
              )}

              {(() => {
                const memberOptions = ([1, 2, 4] as const).filter(
                  (m) =>
                    m === 1 ||
                    (m === 2 && packageItem?.pricing?.coupleTotal != null) ||
                    (m === 4 && packageItem?.pricing?.familyTotal4 != null)
                );
                return (
                  <div
                    className={`grid gap-2 ${
                      memberOptions.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
                    }`}
                  >
                    {memberOptions.map((m) => {
                      const info = dataService.getPackageMemberPrice(packageItem, m);
                      const isSelected = selectedMembers === m;
                      const shortLabel =
                        m === 1
                          ? catStrings.member1
                          : m === 2
                          ? catStrings.member2
                          : catStrings.member4;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setSelectedMembers(m)}
                          className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col gap-0.5 ${
                            isSelected
                              ? 'border-2 border-[#0F5C6B] bg-[#EAF7F4] text-[#0B3C49]'
                              : 'border-[#DCE8EA] bg-white text-[#0B2B33] hover:border-[#138A94]'
                          }`}
                        >
                          <span className="text-[12px] font-extrabold leading-tight">
                            {shortLabel}
                          </span>
                          <span className="text-[13px] font-black tabular-nums">
                            {formatPrice(info.total)}
                          </span>
                          {m > 1 && (
                            <span className="text-[10.5px] font-semibold text-[#5B7480] tabular-nums">
                              {formatPrice(info.perPerson)} / {catStrings.perPerson}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          )}

          {/* Compare CTA gated strictly behind SROTAS_CONFIG.flags.compare */}
          {SROTAS_CONFIG.flags.compare && (
            <button
              type="button"
              onClick={() => {
                setComparePackages([packageItem.id]);
                pushNav({ type: 'comparePackages', packageIds: [packageItem.id] });
              }}
              className="w-full min-h-[44px] rounded-[14px] bg-[#EAF7F4] hover:bg-[#D6F3EA] text-[#0F5C6B] font-bold text-[13px] flex items-center justify-center gap-1.5 border border-[#DCE8EA] cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              <span>{strings.compare.compareWithAnother}</span>
            </button>
          )}
        </div>

        {/* 9. ON-TIME COLLECTION & ACCREDITATION BADGE */}
        <div className="bg-white rounded-[22px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-3">
          {homeAvailable && (
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-[14px] font-bold text-[#0B2B33] leading-snug">
                  {catStrings.onTimeCollectionTitle}
                </h3>
                <p className="text-[12px] text-[#5B7480] leading-snug mt-0.5">
                  {catStrings.onTimeCollectionSub}
                </p>
              </div>
            </div>
          )}

          <div
            className={`flex items-start gap-3 ${
              homeAvailable ? 'pt-3 border-t border-[#DCE8EA]' : ''
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-[#D6F3EA] text-[#0B3C49] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-[14px] font-bold text-[#0B2B33] leading-snug">
                {verifiedAccreditation
                  ? `${verifiedAccreditation.accreditation} (${verifiedAccreditation.certId})`
                  : catStrings.partnerLabNotice}
              </h3>
              <p className="text-[12px] text-[#5B7480] leading-snug mt-0.5">
                {verifiedAccreditation
                  ? `${verifiedAccreditation.labName} • Valid until ${formatUiDate(verifiedAccreditation.validUntil)}`
                  : dataService.getCleanLabName(primaryLab.name)}
              </p>
            </div>
          </div>

          {/* Sample Collection Mode Switcher */}
          <div className="pt-3 border-t border-[#DCE8EA] flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#0B2B33]">
                {language === 'hi' ? 'सैंपल कलेक्शन' : 'Sample collection'}
              </span>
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
        </div>

        {/* 10. "Earliest reports by X hours" -> C13 Report times page */}
        <button
          type="button"
          onClick={() => pushNav({ type: 'reportTimesPage' })}
          className="w-full bg-white rounded-[20px] px-4 py-3.5 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex items-center justify-between gap-3 text-left hover:bg-[#EAF7F4]/50 cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-xl bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
              <Clock className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-bold text-[#0B2B33] leading-snug">
                {catStrings.earliestReportsBy.replace(
                  '{hours}',
                  String(packageItem.reportHours || 24)
                )}
              </div>
              <div className="text-[12px] text-[#5B7480] leading-snug">
                {language === 'hi'
                  ? 'प्रत्येक जाँच के अनुसार रिपोर्ट समय देखें'
                  : 'View test-by-test report delivery schedule'}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#0F5C6B] shrink-0" />
        </button>

        {/* 11. "Have concerns? Ask Srotas AI" — STRICTLY behind SROTAS_CONFIG.flags.aiAssistant */}
        {SROTAS_CONFIG.flags.aiAssistant && (
          <div className="bg-white rounded-[20px] p-4 border border-[#DCE8EA] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-[#0F5C6B]" />
              <span className="text-[14px] font-bold text-[#0B2B33]">
                Have concerns? Ask Srotas AI
              </span>
            </div>
          </div>
        )}

        {/* 12. ADVISOR BANNER */}
        <AdvisorBanner
          onCall={() =>
            openHelp({
              context: packageItem
                ? dataService.getPackageName(packageItem, language)
                : 'Package Details',
              preselected: 'call',
            })
          }
          onCallback={() => pushNav({ type: 'callbackPage' })}
        />

        {/* 13. "Tests included: N" ACCORDIONS + REPORT STORY + PREP + COLLECTION */}
        {packageItem.includes && packageItem.includes.length > 0 && (() => {
          const allIncludes = packageItem.includes;
          const visibleIncludes = showAllProfiles ? allIncludes : allIncludes.slice(0, 4);

          return (
            <div
              ref={includesSectionRef}
              className="scroll-mt-20 bg-white rounded-[22px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-3"
            >
              <div className="flex items-center gap-2">
                <h3 className="text-[18px] font-semibold text-[#0B2B33] font-heading">
                  {catStrings.testsIncludedCount.replace('{n}', String(packageItem.testsCount))}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCalculatedInfo((prev) => !prev)}
                  aria-label="About included test values"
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

              <div className="divide-y divide-[#DCE8EA]">
                {visibleIncludes.map((inc) => {
                  const isExpanded = !!expandedIncludes[inc.testId];
                  const linkedTest = dataService.getTestById(inc.testId);
                  const params = linkedTest?.parameters || [];
                  const profileCountText =
                    language === 'hi'
                      ? `${inc.testsCount} जाँच`
                      : `${inc.testsCount} ${inc.testsCount === 1 ? 'test' : 'tests'}`;

                  return (
                    <div key={inc.testId} className="py-2.5">
                      <button
                        type="button"
                        onClick={() => toggleIncludeProfile(inc.testId)}
                        className="w-full flex items-center gap-2.5 text-left py-1 cursor-pointer"
                      >
                        <span className="w-[14px] h-[14px] rounded-full bg-[#D6F3EA] text-[#0F5C6B] flex items-center justify-center shrink-0">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                        <span className="text-[13.5px] font-bold text-[#0B2B33] leading-snug min-w-0 flex-1 truncate">
                          {inc.name}
                        </span>
                        <span className="text-[12px] font-medium text-[#5B7480] shrink-0 tabular-nums">
                          {profileCountText}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-[#0F5C6B] shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#5B7480] shrink-0" />
                        )}
                      </button>

                      {isExpanded && (
                        <div className="mt-2 pl-6 pr-1 flex flex-col gap-2">
                          {params.length > 0 ? (
                            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                              {params.map((p, idx) => (
                                <div
                                  key={`${inc.testId}-param-${idx}`}
                                  className="flex items-center gap-1.5 text-[13px] text-[#0B2B33] min-w-0 leading-snug"
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#5B7480] shrink-0" />
                                  <span className="truncate">{p.name}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-[12px] text-[#5B7480] py-0.5">
                              {linkedTest
                                ? dataService.getCategoryName(linkedTest.category, language)
                                : profileCountText}
                            </p>
                          )}

                          {linkedTest && onSelectTest && (
                            <button
                              type="button"
                              onClick={() => onSelectTest(linkedTest)}
                              className="self-start text-[12.5px] font-bold text-[#0F5C6B] hover:underline flex items-center gap-1 cursor-pointer"
                            >
                              <span>{strings.compare?.viewDetails || 'View test details'}</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {allIncludes.length > 4 && !showAllProfiles && (
                <button
                  type="button"
                  onClick={() => setShowAllProfiles(true)}
                  className="w-full h-10 rounded-[12px] bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#D6F3EA] transition-colors"
                >
                  <span>
                    {(catStrings.showAllProfiles || 'Show all {n} profiles').replace(
                      '{n}',
                      String(allIncludes.length)
                    )}
                  </span>
                  <ChevronDown className="w-4 h-4" />
                </button>
              )}
            </div>
          );
        })()}

        <div className="flex flex-col gap-2">
          <ReportStoryRow />
          <p className="text-[12px] text-[#5B7480] px-1 leading-relaxed">
            {catStrings.reportStoryTeaser}
          </p>
        </div>

        {/* How to prepare */}
        <div className="bg-white rounded-[22px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-3">
          <h3 className="text-[16px] font-extrabold text-[#0B2B33] font-heading">
            {catStrings.howToPrepareTitle}
          </h3>
          <p className="text-[13px] font-semibold text-[#0F5C6B] leading-relaxed">
            {preparationFastingText}
          </p>
          <div className="bg-[#F3F9F9] p-3.5 rounded-2xl border border-[#DCE8EA] space-y-2 text-[12.5px] text-[#0B2B33]">
            <div className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0F5C6B] mt-2 shrink-0" />
              <span>
                {homeAvailable
                  ? strings.details.carryIdHome
                  : strings.details.carryIdLab}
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

        {homeAvailable && <HowCollectionWorks />}

        {/* 14. RECOMMENDED PACKAGES */}
        {similarPackages.length > 0 && (
          <section className="flex flex-col gap-2.5">
            <h3 className="text-[20px] font-semibold text-[#0B2B33] font-heading">
              {language === 'hi' ? 'अन्य उपयुक्त पैकेज' : 'Recommended packages'}
            </h3>
            <div className="-mx-4 px-4 flex items-start gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-1">
              {similarPackages.map((pkg) => (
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

        {/* 15. CUSTOMER REVIEWS CAROUSEL + RV2 SEE ALL (Cold start or real Verified cards) */}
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
                  itemId: packageItem.id,
                  itemType: 'package',
                  itemName: pkgName,
                })
              }
              className="text-[12.5px] font-bold text-[#0F5C6B] inline-flex items-center gap-0.5 cursor-pointer shrink-0"
            >
              <span>{catStrings.reviewsSeeAll}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {pkgReviews.length > 0 ? (
            <div className="-mx-4 px-4 flex items-stretch gap-3 overflow-x-auto no-scrollbar snap-x">
              {pkgReviews.slice(0, 6).map((rev) => (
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
                    <Badge
                      label={
                        rev.isPilotTestimonial
                          ? reviewStrings.pilotBadge
                          : reviewStrings.verifiedBadge
                      }
                      tone="mint"
                    />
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
                  itemId: packageItem.id,
                  itemType: 'package',
                  itemName: pkgName,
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

        {/* 16. "Inside Srotas labs" — ONLY shown when real video/photo assets exist */}
        {dataService.hasLabTourVideo() && (
          <section className="bg-white rounded-[22px] p-4 border border-[#DCE8EA]">
            <h3 className="text-[16px] font-extrabold text-[#0B2B33] font-heading">
              Inside Srotas labs
            </h3>
          </section>
        )}

        {/* Good to know */}
        <div className="bg-white rounded-[22px] p-4 border border-[#DCE8EA] flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0 mt-0.5">
            <Info className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-[14px] font-extrabold text-[#0B2B33]">
              {catStrings.goodToKnowTitle}
            </h3>
            <p className="text-[12.5px] text-[#5B7480] mt-0.5 leading-relaxed">
              {strings.details.oneTestDisclaimer}
            </p>
          </div>
        </div>

        {/* FAQs */}
        {faqs.length > 0 && (
          <div className="flex flex-col gap-2">
            <h3 className="text-[20px] font-semibold text-[#0B2B33] font-heading">
              {strings.details.faqs}
            </h3>
            <Accordion
              items={faqs.map((faq, idx) => ({
                id: `pkg-faq-${idx}`,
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
              onClick={() => openHelp({ context: `Package • ${packageItem.name}` })}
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

      {/* 17. STICKY BOTTOM BAR: price, MRP, "Report in X hrs", Book Now -> B1 */}
      <BottomActionBar
        price={activePrice}
        mrp={scaledMrp > activePrice ? scaledMrp : undefined}
        caption={
          eligibility?.coupleOnly
            ? `${catStrings.forTwoPeople || 'For 2 people'} • ${catStrings.reportInHoursCompact.replace(
                '{hours}',
                String(packageItem.reportHours || 24)
              )}`
            : catStrings.reportInHoursCompact.replace(
                '{hours}',
                String(packageItem.reportHours || 24)
              )
        }
        ctaLabel={
          !activeMemberFit.fits
            ? catStrings.chooseWhoItIsFor || 'Choose who it is for'
            : isPartner
            ? catStrings.requestCallback
            : inCart
            ? strings.details.viewCart
            : strings.home.bookNow
        }
        onCtaClick={handlePrimaryAction}
        withBottomNavOffset
      />
    </div>
  );
};

export default PackageDetailScreen;
