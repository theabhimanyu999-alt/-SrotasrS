import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  X,
  Check,
  Clock,
  Droplet,
  ChevronDown,
  ChevronUp,
  Plus,
  ShoppingBag,
  SlidersHorizontal,
  Layers,
  Sparkles,
  ArrowRight,
  ChevronRight,
  Info,
} from 'lucide-react';
import dataService, { PackageItem, TestItem } from '../../data/dataService';
import { formatPrice } from '../../utils/formatters';
import {
  calculateSavings,
  getAreasCovered,
  formatFastingLabel,
  formatReportLabel,
  getPackageCoverAsset,
} from '../../utils/careHelpers';
import AuroraGraphic from '../../components/AuroraGraphic';
import { useApp } from '../../state/AppContext';
import { JaaliPattern } from '../../components/texture';
import ExploreMore from '../../components/ExploreMore';
import CollectionTicks from '../../components/CollectionTicks';
import { isHomeAvailable } from '../../utils/collectionHelper';
import { ErrorState, Header } from '../../components/ui';

interface PackageCompareScreenProps {
  packageIds?: string[];
  onBack: () => void;
  onOpenCart: () => void;
  onSelectPackage: (pkg: PackageItem) => void;
}

export const PackageCompareScreen: React.FC<PackageCompareScreenProps> = ({
  packageIds,
  onBack,
  onOpenCart,
  onSelectPackage,
}) => {
  const {
    comparedPackageIds,
    toggleComparePackage,
    clearComparePackages,
    addToCart,
    cart,
    language,
    strings,
    activePatient,
    setActiveTab,
    pushNav,
    resetNav,
    updateCareListState,
    navigate,
    openHelp,
  } = useApp();
  const [retryTick, setRetryTick] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [showOnlyDifferences, setShowOnlyDifferences] = useState(false);
  const [expandedBlocks, setExpandedBlocks] = useState<{
    common: boolean;
    [pkgId: string]: boolean;
  }>({ common: false });

  // Extract sample types from package v2 fields
  const getPackageSample = (pkg: PackageItem): string => {
    if (pkg.sampleTypes && pkg.sampleTypes.length > 0) {
      return pkg.sampleTypes.map((s) => dataService.getSampleLabel(s, language)).join(', ');
    }
    const samples = new Set<string>();
    (pkg.testIds || []).forEach((id) => {
      const t = dataService.getTestById(id);
      if (t?.sample) samples.add(dataService.getSampleLabel(t.sample, language));
    });
    return samples.size > 0
      ? Array.from(samples).join(', ')
      : (language === 'hi' ? 'रक्त' : 'Blood');
  };

  // Brief initial loading moment (honest 300ms transition)
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  // Determine active packages from props or context
  const effectiveIds = useMemo(() => {
    if (packageIds && packageIds.length > 0) return packageIds.slice(0, 3);
    return comparedPackageIds.slice(0, 3);
  }, [packageIds, comparedPackageIds]);

  const packages = useMemo(() => {
    return effectiveIds
      .map((id) => dataService.getPackageById(id))
      .filter(Boolean) as PackageItem[];
  }, [effectiveIds]);

  // Expandable tests blocks data
  const { commonTests, exclusiveTestsMap } = useMemo(() => {
    if (packages.length < 2) {
      return { commonTests: [], exclusiveTestsMap: {} };
    }

    // Common tests in all selected packages
    const allIds = packages.map((p) => p.testIds || []);
    const commonIds = allIds[0].filter((id) =>
      allIds.slice(1).every((ids) => ids.includes(id))
    );
    const common = commonIds
      .map((id) => dataService.getTestById(id))
      .filter(Boolean) as TestItem[];

    // Exclusive tests only in package X
    const exclusiveMap: Record<string, TestItem[]> = {};
    packages.forEach((pkg) => {
      const otherPackageIds = packages
        .filter((p) => p.id !== pkg.id)
        .flatMap((p) => p.testIds || []);
      const uniqueIds = (pkg.testIds || []).filter((id) => !otherPackageIds.includes(id));
      exclusiveMap[pkg.id] = uniqueIds
        .map((id) => dataService.getTestById(id))
        .filter(Boolean) as TestItem[];
    });

    return { commonTests: common, exclusiveTestsMap: exclusiveMap };
  }, [packages]);

  // Helper values for highlights & differences
  const bestValues = useMemo(() => {
    if (packages.length < 2) return { lowestPriceId: '', mostTestsId: '', fastestReportId: '', maxSavingsId: '' };

    let lowestPrice = Infinity;
    let lowestPriceId = '';

    let mostTests = -1;
    let mostTestsId = '';

    let fastestReport = Infinity;
    let fastestReportId = '';

    let maxSavings = -1;
    let maxSavingsId = '';

    packages.forEach((p) => {
      if (p.price < lowestPrice) {
        lowestPrice = p.price;
        lowestPriceId = p.id;
      }
      if (p.testsCount > mostTests) {
        mostTests = p.testsCount;
        mostTestsId = p.id;
      }
      if (p.reportHours < fastestReport) {
        fastestReport = p.reportHours;
        fastestReportId = p.id;
      }
      const sav = calculateSavings(p.mrp, p.price);
      if (sav > maxSavings) {
        maxSavings = sav;
        maxSavingsId = p.id;
      }
    });

    return { lowestPriceId, mostTestsId, fastestReportId, maxSavingsId };
  }, [packages]);

  // Differences check per row
  const differences = useMemo(() => {
    if (packages.length < 2) return {};
    const p0 = packages[0];
    return {
      price: packages.some((p) => p.price !== p0.price),
      savings: packages.some(
        (p) =>
          calculateSavings(p.mrp, p.price) !==
          calculateSavings(p0.mrp, p0.price)
      ),
      testsCount: packages.some((p) => p.testsCount !== p0.testsCount),
      reportHours: packages.some((p) => p.reportHours !== p0.reportHours),
      gender: packages.some((p) => (p.gender || 'All') !== (p0.gender || 'All')),
      ageGroup: packages.some((p) => (p.ageBand || 'All ages') !== (p0.ageBand || 'All ages')),
      suits: packages.some((p) => p.whoFor !== p0.whoFor),
      fasting: packages.some((p) => p.fasting !== p0.fasting),
      sample: packages.some((p) => getPackageSample(p) !== getPackageSample(p0)),
    };
  }, [packages]);

  // Plain-language helper logic strictly based on data
  const getWhichOneFitsText = (pkg: PackageItem) => {
    const isLowestPrice = pkg.id === bestValues.lowestPriceId;
    const isMostTests = pkg.id === bestValues.mostTestsId;
    const isFastestReport = pkg.id === bestValues.fastestReportId;
    const areas = getAreasCovered(pkg);
    const topAreaNames = areas.slice(0, 3).map((a) => a.category).join(', ');

    if (pkg.gender === 'Female') {
      return `Targeted profile tailored for women's health, covering ${pkg.testsCount} tests across ${topAreaNames}.`;
    }
    if (pkg.gender === 'Male') {
      return `Formulated specifically for men's wellness, covering ${pkg.testsCount} tests including ${topAreaNames}.`;
    }
    if (pkg.carePlan === 'Elderly Care' || pkg.ageBand === '60+ yrs') {
      return `Designed for senior health needs with ${pkg.testsCount} key parameters.`;
    }
    if (pkg.carePlan === 'Kids Care') {
      return `Pediatric-friendly checkup covering ${pkg.testsCount} child wellness parameters.`;
    }
    if (isMostTests) {
      return `Comprehensive checkup with highest parameter coverage (${pkg.testsCount} tests including ${topAreaNames}).`;
    }
    if (isLowestPrice) {
      return `Accessible option for essential wellness monitoring, covering ${pkg.testsCount} key markers.`;
    }
    if (isFastestReport) {
      return `Fast reporting option delivering ${pkg.testsCount} test results in ${formatReportLabel(pkg.reportHours, 'en')}.`;
    }
    return `Balanced routine evaluation covering ${pkg.testsCount} clinical parameters across ${topAreaNames}.`;
  };

  const toggleExpand = (key: string) => {
    setExpandedBlocks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // =========================================================================
  // LOADING SKELETON
  // =========================================================================
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F4FAFA] flex flex-col font-sans pb-48">
        {/* Top Header */}
        <div className="sticky top-0 z-30 bg-[#0C6478] text-white px-4 py-3 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="p-1 rounded-full hover:bg-white/10 active:scale-95"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="h-5 w-32 bg-white/20 rounded-md srotas-skeleton-shimmer" />
          </div>
        </div>

        <div className="p-4 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="h-32 bg-white rounded-2xl srotas-skeleton-shimmer p-3 border border-gray-100" />
            <div className="h-32 bg-white rounded-2xl srotas-skeleton-shimmer p-3 border border-gray-100" />
          </div>
          <div className="h-44 bg-white rounded-2xl srotas-skeleton-shimmer p-4 border border-gray-100" />
          <div className="h-44 bg-white rounded-2xl srotas-skeleton-shimmer p-4 border border-gray-100" />
        </div>
      </div>
    );
  }

  if (packageIds && packageIds.length > 0 && packages.length === 0) {
    return (
      <div className="min-h-screen bg-[#F4FAFA] flex flex-col font-sans pb-48">
        <Header
          variant="plain"
          title={strings.compare.title}
          onBack={onBack}
          cartCount={cart.length}
          onCartClick={onOpenCart}
        />
        <div className="p-4">
          <ErrorState
            title={language === 'hi' ? 'तुलना लोड नहीं हो सकी' : 'Comparison unavailable'}
            message={
              language === 'hi'
                ? 'हम इस समय पैकेज तुलना लोड नहीं कर सके। कृपया पुनः प्रयास करें या होम पर जाएँ।'
                : 'We could not load these packages for comparison. Please try again or return Home.'
            }
            retryLabel={language === 'hi' ? 'पुनः प्रयास करें' : 'Try again'}
            onRetry={() => setRetryTick((prev) => prev + 1)}
            goHomeLabel={language === 'hi' ? 'होम पर जाएँ' : 'Go Home'}
            onGoHome={resetNav}
          />
        </div>
      </div>
    );
  }

  // =========================================================================
  // EMPTY STATE (< 2 PACKAGES SELECTED)
  // =========================================================================
  if (packages.length < 2) {
    return (
      <div key={retryTick} className="min-h-screen bg-[#F4FAFA] flex flex-col font-sans pb-48">
        {/* Top bar */}
        <div className="sticky top-0 z-30 bg-[#0C6478] text-white px-4 py-3 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              className="p-1.5 rounded-full hover:bg-white/10 active:scale-95 transition-all"
              aria-label={strings.details.back}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-[16px] font-extrabold tracking-tight font-heading">
              {strings.compare.title}
            </h1>
          </div>
        </div>

        {/* Empty state container */}
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-full max-w-[340px] bg-white rounded-[28px] p-6 border border-[#0C6478]/15 shadow-[0_8px_30px_rgba(12,100,120,0.06)] flex flex-col items-center gap-4 relative overflow-hidden">
            <JaaliPattern opacity={0.06} />

            <div className="w-20 h-20 rounded-3xl bg-[#EAF6F6] flex items-center justify-center text-[#0C6478] shadow-inner relative z-1">
              <Layers className="w-10 h-10 stroke-[1.75]" />
            </div>

            <div className="relative z-1 flex flex-col gap-1.5">
              <h2 className="text-[17px] font-extrabold text-[#213A58] font-heading">
                {strings.compare.emptyTitle}
              </h2>
              <p className="text-[13px] text-[#5B7186] leading-relaxed">
                {strings.compare.emptySubtitle}
              </p>
            </div>

            {packages.length === 1 && (
              <div className="w-full relative z-1 p-3 rounded-2xl bg-[#EAF6F6]/60 border border-[#0C6478]/15 flex items-center gap-3 text-left">
                <AuroraGraphic
                  name={getPackageCoverAsset(packages[0])}
                  width={36}
                  height={36}
                  aspect="w-9 h-9"
                  className="!rounded-xl shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-bold text-[#0C6478] uppercase block">
                    1 selected
                  </span>
                  <p className="text-[13px] font-bold text-[#213A58] truncate">
                    {packages[0].name}
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                updateCareListState({ activeSegment: 'packages' });
                pushNav({ type: 'tileLanding', tileId: 'blood' });
              }}
              className="w-full h-[48px] rounded-full bg-[#0C6478] text-white text-[14px] font-extrabold hover:bg-[#0C6478]/90 transition-all shadow-md active:scale-[0.98] relative z-1 flex items-center justify-center gap-2"
            >
              <span>{strings.compare.choosePackages}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MAIN COMPARE VIEW (2 OR 3 PACKAGES)
  // =========================================================================
  const numCols = packages.length; // 2 or 3

  return (
    <div className="min-h-screen bg-[#F4FAFA] flex flex-col font-sans pb-48">
      {/* 1. TOP BAR */}
      <header className="sticky top-0 z-40 bg-[#0C6478] text-white px-4 py-2.5 shadow-md flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="p-1.5 rounded-full hover:bg-white/10 active:scale-95 transition-all shrink-0"
            aria-label={strings.details.back}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-[16px] font-extrabold tracking-tight font-heading truncate">
              {strings.compare.title}
            </h1>
            <span className="text-[11px] text-white/80 block truncate">
              {packages.length} {strings.common.packages.toLowerCase()}
            </span>
          </div>
        </div>

        {/* Show Only Differences Toggle */}
        <button
          type="button"
          onClick={() => setShowOnlyDifferences((prev) => !prev)}
          className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 transition-all border shrink-0 ${
            showOnlyDifferences
              ? 'bg-[#80EE98] text-[#0C6478] border-[#80EE98] shadow-xs'
              : 'bg-white/15 text-white border-white/20 hover:bg-white/25'
          }`}
          title={showOnlyDifferences ? strings.compare.showAll : strings.compare.showDifferencesOnly}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">
            {showOnlyDifferences ? strings.compare.showAll : strings.compare.showDifferencesOnly}
          </span>
          <span className="sm:hidden">
            {showOnlyDifferences ? 'All' : 'Differences'}
          </span>
        </button>
      </header>

      {/* 2. STICKY HEADER ROW (PACKAGE TILES, PRICE, ADD, REMOVE) */}
      <div className="sticky top-[49px] z-30 bg-white/95 backdrop-blur-md border-b border-[#0C6478]/15 shadow-xs px-3 py-2.5">
        <div
          className={`grid gap-2 ${
            numCols === 2 ? 'grid-cols-2' : 'grid-cols-3'
          }`}
        >
          {packages.map((pkg) => {
            const inCart = cart.some((c) => c.id === pkg.id);
            return (
              <div
                key={pkg.id}
                className="relative bg-[#EAF6F6]/60 rounded-2xl p-2.5 border border-[#0C6478]/15 flex flex-col justify-between shadow-2xs min-w-0"
              >
                {/* Remove (X) button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleComparePackage(pkg.id);
                  }}
                  className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-white text-gray-500 hover:text-red-500 hover:bg-gray-50 border border-gray-200 flex items-center justify-center shadow-xs transition-all z-10"
                  aria-label={language === 'hi' ? `${dataService.getPackageName(pkg, language)} को तुलना से हटाएं` : `Remove ${pkg.name} from comparison`}
                >
                  <X className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>

                {/* Package Cover Thumbnail & Title (max 2 lines) */}
                <div
                  onClick={() => onSelectPackage(pkg)}
                  role="button"
                  tabIndex={0}
                  className="cursor-pointer group select-none"
                >
                  <h3 className="text-[13px] font-extrabold text-[#213A58] font-heading leading-tight line-clamp-2 min-h-[32px] group-hover:text-[#0C6478] transition-colors">
                    {dataService.getPackageName(pkg, language)}
                  </h3>
                  <div className="mt-1 mb-1">
                    <CollectionTicks homeAvailable={isHomeAvailable(pkg)} />
                  </div>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-[16px] font-black text-[#0C6478] font-heading tabular-nums">
                      {formatPrice(pkg.price)}
                    </span>
                  </div>
                </div>

                {/* Quick Add Button */}
                {(() => {
                  const isPartner = dataService.isPartnerOnly(pkg);
                  return (
                    <button
                      type="button"
                      onClick={() => {
                        if (isPartner) {
                          openHelp({ context: pkg.name, preselected: 'callback' });
                          return;
                        }
                        if (inCart) {
                          onOpenCart();
                          return;
                        }
                        const elig = dataService.getPackageEligibility(pkg);
                        if (elig.coupleOnly || elig.forGender !== 'All' || elig.isChildPackage || elig.isSeniorPackage) {
                          pushNav({ type: 'selectMembersPage', packageId: pkg.id });
                          return;
                        }
                        addToCart({
                          id: pkg.id,
                          type: 'package',
                          name: pkg.name,
                          price: pkg.price,
                          reportHours: pkg.reportHours,
                          fasting: pkg.fasting,
                          patientName: activePatient,
                          homeCollection: true,
                          mrp: pkg.mrp,
                        });
                      }}
                      className={`mt-2 w-full h-8 rounded-full text-[11px] font-extrabold flex items-center justify-center gap-1 transition-all shadow-2xs active:scale-[0.98] cursor-pointer ${
                        isPartner
                          ? 'bg-white text-[#0C6478] border border-[#0C6478]/30'
                          : inCart
                          ? 'bg-[#1E9E6A] text-white hover:bg-[#1E9E6A]/90'
                          : 'bg-[#0C6478] hover:bg-[#0C6478]/90 text-white'
                      }`}
                    >
                      {isPartner ? (
                        <span className="truncate">{strings.catalogue.atPartnerCentre}</span>
                      ) : inCart ? (
                        <>
                          <Check className="w-3 h-3 stroke-[3]" />
                          <span>{strings.compare.added}</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3 h-3 stroke-[3]" />
                          <span>{strings.compare.addToCart}</span>
                        </>
                      )}
                    </button>
                  );
                })()}
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. COMPARISON BODY */}
      <div className="p-3 flex flex-col gap-4">
        {/* ================= SECTION 1: SUMMARY ================= */}
        <section className="bg-white rounded-[24px] p-4 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-3">
          <div className="flex items-center gap-2 pb-1 border-b border-gray-100">
            <span className="w-2 h-2 rounded-full bg-[#0C6478]" />
            <h2 className="text-[14px] font-extrabold text-[#213A58] font-heading uppercase tracking-wide">
              {strings.compare.summarySection}
            </h2>
          </div>

          {/* Row: Price */}
          {(!showOnlyDifferences || differences.price) && (
            <div
              className={`p-2.5 rounded-xl border flex flex-col gap-1 transition-colors ${
                differences.price ? 'bg-[#EAF6F6]/40 border-[#0C6478]/15' : 'bg-gray-50/60 border-gray-100'
              }`}
            >
              <span className="text-[11px] font-bold text-[#5B7186] uppercase tracking-wider">
                {strings.compare.price || 'Price'}
              </span>
              <div
                className={`grid gap-2 ${
                  numCols === 2 ? 'grid-cols-2' : 'grid-cols-3'
                }`}
              >
                {packages.map((pkg) => {
                  const isLowest = pkg.id === bestValues.lowestPriceId;
                  return (
                    <div key={pkg.id} className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[15px] font-black text-[#0C6478] tabular-nums font-heading">
                        {formatPrice(pkg.price)}
                      </span>
                      {isLowest && (
                        <span
                          className="w-4 h-4 rounded-full bg-[#1E9E6A]/15 text-[#1E9E6A] flex items-center justify-center shrink-0"
                          title="Lowest price"
                        >
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Row: You Save */}
          {(!showOnlyDifferences || differences.savings) && (
            <div
              className={`p-2.5 rounded-xl border flex flex-col gap-1 transition-colors ${
                differences.savings ? 'bg-[#EAF6F6]/40 border-[#0C6478]/15' : 'bg-gray-50/60 border-gray-100'
              }`}
            >
              <span className="text-[11px] font-bold text-[#5B7186] uppercase tracking-wider">
                Savings vs individual tests
              </span>
              <div
                className={`grid gap-2 ${
                  numCols === 2 ? 'grid-cols-2' : 'grid-cols-3'
                }`}
              >
                {packages.map((pkg) => {
                  const sav = calculateSavings(pkg.mrp, pkg.price);
                  const isMax = pkg.id === bestValues.maxSavingsId && sav > 0;
                  return (
                    <div key={pkg.id} className="flex items-center gap-1 min-w-0">
                      {sav > 0 ? (
                        <>
                          <span className="text-[12px] font-extrabold text-[#1E9E6A] tabular-nums truncate">
                            Save ₹{sav}
                          </span>
                          {isMax && (
                            <span
                              className="w-4 h-4 rounded-full bg-[#1E9E6A]/15 text-[#1E9E6A] flex items-center justify-center shrink-0"
                              title="Maximum savings"
                            >
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-[12px] text-gray-400 font-medium">
                          No bundled discount
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Row: Number of tests */}
          {(!showOnlyDifferences || differences.testsCount) && (
            <div
              className={`p-2.5 rounded-xl border flex flex-col gap-1 transition-colors ${
                differences.testsCount ? 'bg-[#EAF6F6]/40 border-[#0C6478]/15' : 'bg-gray-50/60 border-gray-100'
              }`}
            >
              <span className="text-[11px] font-bold text-[#5B7186] uppercase tracking-wider">
                {strings.compare.testsCount}
              </span>
              <div
                className={`grid gap-2 ${
                  numCols === 2 ? 'grid-cols-2' : 'grid-cols-3'
                }`}
              >
                {packages.map((pkg) => {
                  const isMost = pkg.id === bestValues.mostTestsId;
                  return (
                    <div key={pkg.id} className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[13px] font-extrabold text-[#213A58] tabular-nums">
                        {dataService.getPackageHeadlineLabel(pkg, language)}
                      </span>
                      {isMost && (
                        <span
                          className="w-4 h-4 rounded-full bg-[#1E9E6A]/15 text-[#1E9E6A] flex items-center justify-center shrink-0"
                          title="Most parameters"
                        >
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Row: Report Time */}
          {(!showOnlyDifferences || differences.reportHours) && (
            <div
              className={`p-2.5 rounded-xl border flex flex-col gap-1 transition-colors ${
                differences.reportHours ? 'bg-[#EAF6F6]/40 border-[#0C6478]/15' : 'bg-gray-50/60 border-gray-100'
              }`}
            >
              <span className="text-[11px] font-bold text-[#5B7186] uppercase tracking-wider">
                {strings.compare.reportTime}
              </span>
              <div
                className={`grid gap-2 ${
                  numCols === 2 ? 'grid-cols-2' : 'grid-cols-3'
                }`}
              >
                {packages.map((pkg) => {
                  const isFastest = pkg.id === bestValues.fastestReportId;
                  return (
                    <div key={pkg.id} className="flex items-center gap-1.5 min-w-0">
                      <Clock className="w-3.5 h-3.5 text-[#0C6478] shrink-0" />
                      <span className="text-[13px] font-medium text-[#213A58] truncate">
                        {formatReportLabel(pkg.reportHours, language)}
                      </span>
                      {isFastest && (
                        <span
                          className="w-4 h-4 rounded-full bg-[#1E9E6A]/15 text-[#1E9E6A] flex items-center justify-center shrink-0"
                          title="Fastest report"
                        >
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* ================= SECTION 2: WHO IT IS FOR ================= */}
        <section className="bg-white rounded-[24px] p-4 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-3">
          <div className="flex items-center gap-2 pb-1 border-b border-gray-100">
            <span className="w-2 h-2 rounded-full bg-[#0C6478]" />
            <h2 className="text-[14px] font-extrabold text-[#213A58] font-heading uppercase tracking-wide">
              {strings.compare.whoItIsFor}
            </h2>
          </div>

          {/* Suits text */}
          {(!showOnlyDifferences || differences.suits) && (
            <div
              className={`p-2.5 rounded-xl border flex flex-col gap-1 transition-colors ${
                differences.suits ? 'bg-[#EAF6F6]/40 border-[#0C6478]/15' : 'bg-gray-50/60 border-gray-100'
              }`}
            >
              <span className="text-[11px] font-bold text-[#5B7186] uppercase tracking-wider">
                Suitability guidance
              </span>
              <div
                className={`grid gap-2 ${
                  numCols === 2 ? 'grid-cols-2' : 'grid-cols-3'
                }`}
              >
                {packages.map((pkg) => (
                  <p
                    key={pkg.id}
                    className="text-[12px] text-[#213A58] leading-relaxed line-clamp-3"
                  >
                    {pkg.whoFor}
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Gender chips */}
          {(!showOnlyDifferences || differences.gender) && (
            <div
              className={`p-2.5 rounded-xl border flex flex-col gap-1 transition-colors ${
                differences.gender ? 'bg-[#EAF6F6]/40 border-[#0C6478]/15' : 'bg-gray-50/60 border-gray-100'
              }`}
            >
              <span className="text-[11px] font-bold text-[#5B7186] uppercase tracking-wider">
                Gender suitability
              </span>
              <div
                className={`grid gap-2 ${
                  numCols === 2 ? 'grid-cols-2' : 'grid-cols-3'
                }`}
              >
                {packages.map((pkg) => {
                  const elig = dataService.getPackageEligibility(pkg);
                  const label = dataService.getWhoForLabel(pkg, language);

                  const colorClass =
                    elig.forGender === 'Female'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : elig.forGender === 'Male'
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : 'bg-[#EAF6F6] text-[#0C6478] border-[#0C6478]/15';

                  return (
                    <div key={pkg.id}>
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${colorClass}`}
                      >
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Age group chips */}
          {(!showOnlyDifferences || differences.ageGroup) && (
            <div
              className={`p-2.5 rounded-xl border flex flex-col gap-1 transition-colors ${
                differences.ageGroup ? 'bg-[#EAF6F6]/40 border-[#0C6478]/15' : 'bg-gray-50/60 border-gray-100'
              }`}
            >
              <span className="text-[11px] font-bold text-[#5B7186] uppercase tracking-wider">
                Age group
              </span>
              <div
                className={`grid gap-2 ${
                  numCols === 2 ? 'grid-cols-2' : 'grid-cols-3'
                }`}
              >
                {packages.map((pkg) => {
                  const label = dataService.getAgeBandLabel(pkg.ageBand || 'All ages', language);

                  return (
                    <div key={pkg.id}>
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gray-100 text-[#213A58] border border-gray-200">
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* ================= SECTION 3: PREPARATION ================= */}
        <section className="bg-white rounded-[24px] p-4 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-3">
          <div className="flex items-center gap-2 pb-1 border-b border-gray-100">
            <span className="w-2 h-2 rounded-full bg-[#0C6478]" />
            <h2 className="text-[14px] font-extrabold text-[#213A58] font-heading uppercase tracking-wide">
              {strings.compare.preparation}
            </h2>
          </div>

          {/* Fasting Requirement */}
          {(!showOnlyDifferences || differences.fasting) && (
            <div
              className={`p-2.5 rounded-xl border flex flex-col gap-1 transition-colors ${
                differences.fasting ? 'bg-[#EAF6F6]/40 border-[#0C6478]/15' : 'bg-gray-50/60 border-gray-100'
              }`}
            >
              <span className="text-[11px] font-bold text-[#5B7186] uppercase tracking-wider">
                {strings.compare.fasting}
              </span>
              <div
                className={`grid gap-2 ${
                  numCols === 2 ? 'grid-cols-2' : 'grid-cols-3'
                }`}
              >
                {packages.map((pkg) => (
                  <div key={pkg.id} className="flex items-start gap-1.5 min-w-0">
                    <Clock className="w-3.5 h-3.5 text-[#0C6478] shrink-0 mt-0.5" />
                    <span className="text-[12px] font-semibold text-[#213A58] leading-tight">
                      {formatFastingLabel(pkg.fasting, language)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sample Type */}
          {(!showOnlyDifferences || differences.sample) && (
            <div
              className={`p-2.5 rounded-xl border flex flex-col gap-1 transition-colors ${
                differences.sample ? 'bg-[#EAF6F6]/40 border-[#0C6478]/15' : 'bg-gray-50/60 border-gray-100'
              }`}
            >
              <span className="text-[11px] font-bold text-[#5B7186] uppercase tracking-wider">
                {strings.compare.sample}
              </span>
              <div
                className={`grid gap-2 ${
                  numCols === 2 ? 'grid-cols-2' : 'grid-cols-3'
                }`}
              >
                {packages.map((pkg) => (
                  <div key={pkg.id} className="flex items-start gap-1.5 min-w-0">
                    <Droplet className="w-3.5 h-3.5 text-[#0C6478] shrink-0 mt-0.5" />
                    <span className="text-[12px] font-medium text-[#213A58] leading-tight">
                      {getPackageSample(pkg)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sample collection row */}
          <div className="p-2.5 rounded-xl border flex flex-col gap-1 bg-gray-50/60 border-gray-100">
            <span className="text-[11px] font-bold text-[#5B7186] uppercase tracking-wider">
              Sample collection
            </span>
            <div
              className={`grid gap-2 ${
                numCols === 2 ? 'grid-cols-2' : 'grid-cols-3'
              }`}
            >
              {packages.map((pkg) => (
                <div key={pkg.id} className="min-w-0">
                  <CollectionTicks homeAvailable={isHomeAvailable(pkg)} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= SECTION 4: HEALTH AREAS COVERED ================= */}
        <section className="bg-white rounded-[24px] p-4 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-3">
          <div className="flex items-center gap-2 pb-1 border-b border-gray-100">
            <span className="w-2 h-2 rounded-full bg-[#0C6478]" />
            <h2 className="text-[14px] font-extrabold text-[#213A58] font-heading uppercase tracking-wide">
              {strings.compare.healthAreas}
            </h2>
          </div>

          <div
            className={`grid gap-2.5 ${
              numCols === 2 ? 'grid-cols-2' : 'grid-cols-3'
            }`}
          >
            {packages.map((pkg) => {
              const areas = getAreasCovered(pkg);
              return (
                <div
                  key={pkg.id}
                  className="p-2.5 rounded-xl bg-gray-50/80 border border-gray-100 flex flex-col gap-2"
                >
                  <span className="text-[11px] font-bold text-[#0C6478] uppercase">
                    {areas.length} areas
                  </span>
                  <div className="flex flex-col gap-1.5">
                    {areas.map((area) => (
                      <button
                        key={area.category}
                        type="button"
                        onClick={() => navigate('tests', { category: area.category })}
                        className="w-full flex items-center justify-between gap-1 text-[11px] font-semibold text-[#213A58] hover:text-[#0C6478] text-left py-0.5 cursor-pointer group"
                      >
                        <span className="flex items-center gap-1.5 min-w-0">
                          <AuroraGraphic
                            name={area.asset}
                            width={16}
                            height={16}
                            aspect="w-4 h-4"
                            className="!rounded-md shrink-0 shadow-2xs"
                          />
                          <span className="truncate">{dataService.getCategoryName(area.category, language)}</span>
                        </span>
                        <ChevronRight className="w-3 h-3 text-[#0C6478]/50 group-hover:text-[#0C6478] shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================= SECTION 5: TESTS INCLUDED (EXPANDABLE BLOCKS) ================= */}
        <section className="bg-white rounded-[24px] p-4 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-3">
          <div className="flex items-center gap-2 pb-1 border-b border-gray-100">
            <span className="w-2 h-2 rounded-full bg-[#0C6478]" />
            <h2 className="text-[14px] font-extrabold text-[#213A58] font-heading uppercase tracking-wide">
              {strings.compare.testsIncluded}
            </h2>
          </div>

          {/* Block 1: In all selected packages */}
          <div className="rounded-2xl border border-[#0C6478]/15 bg-[#EAF6F6]/40 overflow-hidden transition-all">
            <button
              type="button"
              onClick={() => toggleExpand('common')}
              className="w-full px-3.5 py-3 flex items-center justify-between text-left hover:bg-[#EAF6F6]/70 transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-extrabold text-[#0C6478]">
                  {strings.compare.inAllSelected}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#0C6478] text-white text-[11px] font-black">
                  {commonTests.length}
                </span>
              </div>
              {expandedBlocks.common ? (
                <ChevronUp className="w-4 h-4 text-[#0C6478]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#0C6478]" />
              )}
            </button>

            <AnimatePresence>
              {expandedBlocks.common && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="px-3.5 pb-3 pt-1 border-t border-[#0C6478]/10"
                >
                  {commonTests.length === 0 ? (
                    <p className="text-[12px] text-[#5B7186] italic py-1">
                      No common tests shared across all chosen packages.
                    </p>
                  ) : (
                    <ul className="divide-y divide-gray-100/80">
                      {commonTests.map((t) => (
                        <li key={t.id}>
                          <button
                            type="button"
                            onClick={() => navigate('testDetail', { id: t.id })}
                            className="w-full py-2 flex items-center justify-between gap-2 text-[12px] text-left hover:text-[#0C6478] cursor-pointer group"
                          >
                            <span className="font-semibold text-[#213A58] group-hover:text-[#0C6478]">
                              {dataService.getTestName(t, language)}
                            </span>
                            <span className="flex items-center gap-1 text-[11px] text-[#5B7186] shrink-0">
                              <span>{dataService.getCategoryName(t.category, language)}</span>
                              <ChevronRight className="w-3.5 h-3.5 text-[#0C6478]/60 group-hover:text-[#0C6478]" />
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Blocks 2..N: Only in <Package Name> */}
          {packages.map((pkg) => {
            const exclusive = exclusiveTestsMap[pkg.id] || [];
            const isExpanded = !!expandedBlocks[pkg.id];
            return (
              <div
                key={pkg.id}
                className="rounded-2xl border border-gray-200 bg-gray-50/70 overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => toggleExpand(pkg.id)}
                  className="w-full px-3.5 py-3 flex items-center justify-between text-left hover:bg-gray-100/60 transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0 pr-2">
                    <span className="text-[13px] font-extrabold text-[#213A58] truncate">
                      {strings.compare.onlyInPackage.replace('{name}', dataService.getPackageName(pkg, language))}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-black shrink-0 ${
                        exclusive.length > 0
                          ? 'bg-[#1E9E6A] text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {exclusive.length}
                    </span>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-gray-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-500 shrink-0" />
                  )}
                </button>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="px-3.5 pb-3 pt-1 border-t border-gray-200/80"
                    >
                      {exclusive.length === 0 ? (
                        <p className="text-[12px] text-[#5B7186] italic py-1">
                          {strings.compare.noneExclusive}
                        </p>
                      ) : (
                        <ul className="divide-y divide-gray-200/50">
                          {exclusive.map((t) => (
                            <li key={t.id}>
                              <button
                                type="button"
                                onClick={() => navigate('testDetail', { id: t.id })}
                                className="w-full py-2 flex items-center justify-between gap-2 text-[12px] text-left hover:text-[#0C6478] cursor-pointer group"
                              >
                                <span className="font-semibold text-[#213A58] group-hover:text-[#0C6478]">
                                  {dataService.getTestName(t, language)}
                                </span>
                                <span className="flex items-center gap-1 text-[11px] text-[#5B7186] shrink-0">
                                  <span>{dataService.getCategoryName(t.category, language)}</span>
                                  <ChevronRight className="w-3.5 h-3.5 text-[#0C6478]/60 group-hover:text-[#0C6478]" />
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </section>

        {/* ================= SECTION 6: "WHICH ONE FITS?" ================= */}
        <section className="bg-white rounded-[24px] p-4 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-3">
          <div className="flex items-center gap-2 pb-1 border-b border-gray-100">
            <Sparkles className="w-4 h-4 text-[#0C6478]" />
            <h2 className="text-[14px] font-extrabold text-[#213A58] font-heading">
              {strings.compare.whichOneFits}
            </h2>
          </div>

          <div
            className={`grid gap-2.5 ${
              numCols === 2 ? 'grid-cols-2' : 'grid-cols-3'
            }`}
          >
            {packages.map((pkg) => {
              const summary = getWhichOneFitsText(pkg);
              return (
                <div
                  key={pkg.id}
                  className="p-3 rounded-2xl bg-[#F4FAFA] border border-[#0C6478]/12 flex flex-col gap-1.5"
                >
                  <span className="text-[12px] font-extrabold text-[#0C6478] truncate font-heading">
                    {dataService.getPackageName(pkg, language)}
                  </span>
                  <p className="text-[12px] text-[#213A58] leading-relaxed">
                    {summary}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================= EXPLORE MORE (F4 CONTEXT MATRIX) ================= */}
        <div className="pt-2 pb-6">
          <ExploreMore
            context={{
              type: 'comparePackages',
              packageIds: packages.map((p) => p.id),
            }}
            onSelectPackage={onSelectPackage}
            onOpenCart={onOpenCart}
          />
        </div>
      </div>

      {/* 4. FOOTER: ADD BUTTONS, VIEW DETAILS, FREE COLLECTION NOTE */}
      <footer className="fixed bottom-[calc(56px+max(0.5rem,env(safe-area-inset-bottom,0px)))] left-0 right-0 z-35 flex justify-center bg-white/95 backdrop-blur-md border-t border-[#0C6478]/15 p-3 shadow-lg">
        <div className="w-full max-w-[430px] flex flex-col gap-2">
          {/* Action buttons per column */}
          <div
            className={`grid gap-2 ${
              numCols === 2 ? 'grid-cols-2' : 'grid-cols-3'
            }`}
          >
            {packages.map((pkg) => {
              const inCart = cart.some((c) => c.id === pkg.id);
              const isPartner = dataService.isPartnerOnly(pkg);
              return (
                <div key={pkg.id} className="flex flex-col gap-1 items-center">
                  <button
                    type="button"
                    onClick={() => {
                      if (isPartner) {
                        openHelp({ context: pkg.name, preselected: 'callback' });
                        return;
                      }
                      if (inCart) {
                        onOpenCart();
                      } else {
                        const elig = dataService.getPackageEligibility(pkg);
                        if (
                          elig.coupleOnly ||
                          elig.forGender !== 'All' ||
                          elig.isChildPackage ||
                          elig.isSeniorPackage
                        ) {
                          pushNav({ type: 'selectMembersPage', packageId: pkg.id });
                          return;
                        }
                        addToCart({
                          id: pkg.id,
                          type: 'package',
                          name: pkg.name,
                          price: pkg.price,
                          reportHours: pkg.reportHours,
                          fasting: pkg.fasting,
                          patientName: activePatient,
                          homeCollection: true,
                          mrp: pkg.mrp,
                        });
                      }
                    }}
                    className={`w-full h-10 px-2 rounded-full text-[12px] font-extrabold flex items-center justify-center gap-1 transition-all shadow-xs active:scale-[0.98] cursor-pointer ${
                      isPartner
                        ? 'bg-[#EAF6F6] text-[#0C6478] border border-[#0C6478]/30'
                        : inCart
                        ? 'bg-[#1E9E6A] text-white hover:bg-[#1E9E6A]/90'
                        : 'bg-[#0C6478] hover:bg-[#0C6478]/90 text-white'
                    }`}
                  >
                    {isPartner ? (
                      <span className="truncate">{strings.catalogue.requestCallback}</span>
                    ) : inCart ? (
                      <>
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span className="truncate">{strings.details.viewCart}</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5 stroke-[3]" />
                        <span className="truncate">{strings.common.add} {formatPrice(pkg.price)}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectPackage(pkg)}
                    className="text-[11px] font-bold text-[#0C6478] hover:underline cursor-pointer"
                  >
                    {strings.compare.viewDetails}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Honest Note */}
          <p className="text-center text-[11px] text-[#5B7186] font-medium pt-0.5">
            {strings.compare.pricesIncludeFreeHome}
          </p>
        </div>
      </footer>
    </div>
  );
};

export default PackageCompareScreen;
