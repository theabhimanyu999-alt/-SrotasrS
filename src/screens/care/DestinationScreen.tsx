import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpDown,
  Building2,
  Info,
  MapPin,
  Search,
  ShoppingBag,
} from 'lucide-react';
import dataService, { PackageItem, TestItem } from '../../data/dataService';
import { useApp } from '../../state/AppContext';
import HomeArtwork, { getDestinationVisual } from '../home/HomeArtwork';
import { GroupedTestList, PackageCatalogueCard } from '../../components/CatalogueCards';
import { ErrorState, Header, Skeleton } from '../../components/ui';
import SROTAS_CONFIG from '../../config/features';

interface DestinationScreenProps {
  axis: string;
  slug: string;
  onBack: () => void;
  onOpenCart: () => void;
}

type DestinationFilterMode = 'all' | 'packages' | 'tests' | 'no_fasting';
type DestinationSortMode = 'popular' | 'priceLowHigh' | 'priceHighLow' | 'reportFastest';

export const DestinationScreen: React.FC<DestinationScreenProps> = ({
  axis,
  slug,
  onBack,
  onOpenCart,
}) => {
  const {
    language,
    strings,
    cart,
    selectedPincode,
    setIsLocationSheetOpen,
    pushNav,
    resetNav,
    careListState,
    updateCareListState,
    hasVisitedScreen,
    markScreenVisited,
  } = useApp();

  const homeStrings = strings.home;
  const catStrings = strings.catalogue;
  const shouldReduceMotion = useReducedMotion();

  const screenKey = `destination:${axis}:${slug}`;
  const [isInitialLoading, setIsInitialLoading] = useState(() => !hasVisitedScreen(screenKey));
  const [filterMode, setFilterMode] = useState<DestinationFilterMode>('all');
  const [sortMode, setSortMode] = useState<DestinationSortMode>(
    careListState.destinationSortOption || 'popular'
  );
  const [searchTermIdx, setSearchTermIdx] = useState(0);

  useEffect(() => {
    const visited = hasVisitedScreen(screenKey);
    setIsInitialLoading(!visited);
    if (!visited) {
      const t = window.setTimeout(() => {
        setIsInitialLoading(false);
        markScreenVisited(screenKey);
      }, 200);
      return () => window.clearTimeout(t);
    }
  }, [screenKey, hasVisitedScreen, markScreenVisited]);

  useEffect(() => {
    if (careListState.destinationSortOption) {
      setSortMode(careListState.destinationSortOption);
    }
  }, [careListState.destinationSortOption]);

  const searchTerms = useMemo(
    () => dataService.getSearchPlaceholders(language),
    [language]
  );

  useEffect(() => {
    setSearchTermIdx(0);
    if (searchTerms.length <= 1) return;
    const timer = window.setInterval(() => {
      setSearchTermIdx((prev) => (prev + 1) % searchTerms.length);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [searchTerms.length]);

  const destination = useMemo(() => dataService.getDestination(axis, slug), [axis, slug]);

  const visual = useMemo(
    () =>
      destination
        ? getDestinationVisual(axis, destination.title, destination.slug)
        : {
            icon: 'flask' as const,
            gradient: 'linear-gradient(145deg, #0C6478 0%, #213A58 100%)',
          },
    [axis, destination]
  );

  const visibleDestinationPackages = useMemo(() => {
    if (!destination) return [];
    return destination.livePackages.filter(
      (p) =>
        SROTAS_CONFIG.flags.corporate ||
        (p.fullBodyTier || '').toLowerCase() !== 'corporate'
    );
  }, [destination]);

  const hasPartnerItems = useMemo(() => {
    if (!destination) return false;
    return (
      visibleDestinationPackages.some((p) => dataService.isPartnerOnly(p)) ||
      destination.liveTests.some((t) => dataService.isPartnerOnly(t))
    );
  }, [destination, visibleDestinationPackages]);

  const hasHomeItems = useMemo(() => {
    if (!destination) return false;
    return (
      visibleDestinationPackages.some((p) => !dataService.isPartnerOnly(p)) ||
      destination.liveTests.some((t) => !dataService.isPartnerOnly(t))
    );
  }, [destination, visibleDestinationPackages]);

  const sortPackages = (items: PackageItem[]) => {
    const arr = [...items];
    if (sortMode === 'priceLowHigh') return arr.sort((a, b) => a.price - b.price);
    if (sortMode === 'priceHighLow') return arr.sort((a, b) => b.price - a.price);
    if (sortMode === 'reportFastest') return arr.sort((a, b) => a.reportHours - b.reportHours);
    return arr.sort((a, b) => Number(b.popular) - Number(a.popular));
  };

  const sortTests = (items: TestItem[]) => {
    const arr = [...items];
    if (sortMode === 'priceLowHigh') return arr.sort((a, b) => a.price - b.price);
    if (sortMode === 'priceHighLow') return arr.sort((a, b) => b.price - a.price);
    if (sortMode === 'reportFastest') return arr.sort((a, b) => a.reportHours - b.reportHours);
    return arr.sort((a, b) => Number(b.popular) - Number(a.popular));
  };

  const isNoFasting = (fasting: string) => {
    const f = (fasting || '').toLowerCase();
    return f === 'none' || f.includes('not required') || f === 'no';
  };

  const filteredPackages = useMemo(() => {
    if (!destination || filterMode === 'tests') return [];
    const list = visibleDestinationPackages.filter((pkg) => {
      if (filterMode === 'no_fasting' && !isNoFasting(pkg.fasting)) return false;
      return true;
    });
    return sortPackages(list);
  }, [destination, visibleDestinationPackages, filterMode, sortMode]);

  const filteredTests = useMemo(() => {
    if (!destination || filterMode === 'packages') return [];
    const list = destination.liveTests.filter((test) => {
      if (filterMode === 'no_fasting' && !isNoFasting(test.fasting)) return false;
      return true;
    });
    return sortTests(list);
  }, [destination, filterMode, sortMode]);

  const applySortMode = (mode: DestinationSortMode) => {
    setSortMode(mode);
    updateCareListState({ destinationSortOption: mode });
  };

  if (!destination) {
    return (
      <div className="min-h-screen bg-[#F4FAFA] flex flex-col font-sans pb-48">
        <Header
          variant="plain"
          title={language === 'hi' ? 'विवरण' : 'Category'}
          onBack={onBack}
          cartCount={cart.length}
          onCartClick={onOpenCart}
        />
        <div className="p-4">
          <ErrorState
            title={language === 'hi' ? 'पेज उपलब्ध नहीं है' : 'Category not found'}
            message={
              language === 'hi'
                ? 'हम यह सेक्शन अभी लोड नहीं कर सके। कृपया पुनः प्रयास करें या होम पर जाएँ।'
                : 'We could not load this section right now. Please try again or return Home.'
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

  const localizedTitle = dataService.getDestinationTitle(axis, destination.title, language);
  const localizedAxis = dataService.getHomeSectionTitle(axis, axis, language);
  const totalDestinationOptions = visibleDestinationPackages.length + destination.liveTests.length;
  const visibleTotal = filteredPackages.length + filteredTests.length;

  const filterChips: Array<{ id: DestinationFilterMode; label: string }> = [
    { id: 'all', label: catStrings.allChip },
    ...(visibleDestinationPackages.length > 0
      ? [{ id: 'packages' as const, label: strings.common.packages }]
      : []),
    ...(destination.liveTests.length > 0
      ? [{ id: 'tests' as const, label: strings.common.tests }]
      : []),
    { id: 'no_fasting', label: catStrings.noFastingChip },
  ];

  const activeSearchTerm = searchTerms[searchTermIdx] || 'CBC';

  return (
    <div className="min-h-screen bg-[#F4FAFA] flex flex-col font-sans pb-48 select-none">
      {/* Unified Dark-Teal Sticky Header with Rotating Search */}
      <header
        className="sticky top-0 z-30 w-full px-4 pt-3 pb-3.5 text-white shadow-md"
        style={{
          background: 'linear-gradient(155deg, #213A58 0%, #0C6478 58%, #0F7E8D 100%)',
        }}
      >
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={onBack}
              aria-label={strings.details?.back || 'Back'}
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </button>
            <div className="min-w-0 flex-1">
              <span className="text-[11px] font-bold text-[#9FE9E2] block leading-tight">
                {localizedAxis}
              </span>
              <h1 className="text-[16px] font-extrabold font-heading text-white leading-tight break-normal [overflow-wrap:break-word]">
                {localizedTitle}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label="View Cart"
            className="relative w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4.5 h-4.5 text-white" />
            {cart.length > 0 && (
              <motion.span
                key={cart.length}
                initial={shouldReduceMotion ? false : { scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF8FA3] text-white text-[10px] font-black flex items-center justify-center tabular-nums"
              >
                {cart.length}
              </motion.span>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => pushNav({ type: 'searchPage' })}
          className="w-full min-h-[44px] py-2 rounded-2xl bg-white px-3.5 flex items-center gap-2.5 text-left shadow-sm cursor-pointer active:scale-[0.99] transition-transform"
        >
          <Search className="w-4 h-4 text-[#0C6478] shrink-0" />
          <span className="text-[13.5px] font-medium text-[#5B7186] leading-snug">
            {homeStrings.searchPlaceholderPrefix}{' '}
            <span className="font-bold text-[#213A58]">"{activeSearchTerm}"</span>
          </span>
        </button>
      </header>

      {isInitialLoading ? (
        <div className="px-4 pt-4">
          <Skeleton variant="hub" />
        </div>
      ) : (
        <>
          {/* Destination Hero Banner — clean teal gradient, icon, readable white options */}
          <div
            className="mx-4 mt-4 rounded-[24px] overflow-hidden relative min-h-[148px] p-4 text-white shadow-sm flex flex-col justify-between"
            style={{
              background: 'linear-gradient(135deg, #0C6478 0%, #15919B 56%, #22A8AA 100%)',
            }}
          >
            <div
              className="absolute -top-8 -right-8 w-36 h-36 rounded-full opacity-20 pointer-events-none"
              style={{ background: 'radial-gradient(circle, #80EE98, transparent 70%)' }}
            />
            <div className="relative z-10 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-white/20 border border-white/25 text-white text-[11px] font-bold whitespace-nowrap shrink-0">
                  {totalDestinationOptions === 1
                    ? catStrings.resultsCountSingular || (language === 'hi' ? '1 विकल्प' : '1 option')
                    : catStrings.resultsCount.replace('{n}', String(totalDestinationOptions))}
                </span>
                <button
                  type="button"
                  onClick={() => setIsLocationSheetOpen(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 border border-white/25 text-[11px] font-bold text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MapPin className="w-3 h-3 text-[#80EE98] shrink-0" />
                  <span>{selectedPincode || '110016'}</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="text-[19px] font-extrabold font-heading leading-tight text-white">
                    {localizedTitle}
                  </h2>
                  <p className="text-[12.5px] text-white/95 mt-1 leading-snug">
                    {axis === 'Allergy Tests' && slug === 'veg_non_veg' && language === 'hi'
                      ? catStrings.vegNonVegNote
                      : destination.intro}
                  </p>
                </div>

                <HomeArtwork
                  imageSlot={destination.imageSlot}
                  assetKey={visual.assetKey}
                  icon={visual.icon}
                  alt=""
                  variant="tile"
                  iconSize="lg"
                  gradient="rgba(255,255,255,0.14)"
                  className="w-16 h-16 rounded-2xl border border-white/25 shrink-0"
                />
              </div>
            </div>
          </div>

          {axis === 'Health Concern' && slug === 'allergy' && (
            <div className="mx-4 mt-3 p-3.5 rounded-2xl bg-[#EAF6F6] border border-[#0C6478]/15 flex items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <Info className="w-4 h-4 text-[#0C6478] shrink-0 mt-0.5" />
                <p className="text-[12px] text-[#213A58] leading-snug">
                  {catStrings.allergyLandingIntro}
                </p>
              </div>
              <button
                type="button"
                onClick={() => pushNav({ type: 'allergyLanding' })}
                className="h-9 px-3 rounded-xl bg-[#0C6478] text-white text-[11.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                {catStrings.exploreAllergyCare}
              </button>
            </div>
          )}

          {hasPartnerItems && !hasHomeItems && (
            <div className="mx-4 mt-3 p-3.5 rounded-[18px] bg-white border border-[#DCE8EA] flex items-start gap-2.5 text-[12.5px] text-[#0B3C49]">
              <Building2 className="w-4 h-4 text-[#0F5C6B] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="font-semibold text-[#0B2B33] leading-snug">
                  {catStrings.partnerCentreTitle}
                </div>
                <p className="text-[#5B7480] leading-snug mt-0.5">
                  {catStrings.partnerCentreNote}
                </p>
              </div>
            </div>
          )}

          {/* Filter Chips Row */}
          <div className="mx-4 mt-4 flex items-center gap-2">
            <div className="flex-1 min-w-0 flex gap-2 overflow-x-auto no-scrollbar py-0.5">
              {filterChips.map((chip) => {
                const isActive = filterMode === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setFilterMode(chip.id)}
                    className={`h-9 px-3.5 rounded-full text-[12px] font-bold whitespace-nowrap transition-colors border shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#0C6478] text-white border-[#0C6478]'
                        : 'bg-white text-[#213A58] border-[#0C6478]/15'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() =>
                pushNav({
                  type: 'sortPage',
                  segment: filterMode === 'tests' ? 'tests' : 'packages',
                  target: 'destination',
                })
              }
              className={`h-9 px-3 rounded-full text-[12px] font-bold whitespace-nowrap border flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                sortMode !== 'popular'
                  ? 'bg-[#EAF6F6] text-[#0C6478] border-[#0C6478]/35'
                  : 'bg-white text-[#0C6478] border-[#0C6478]/20'
              }`}
            >
              <ArrowUpDown className="w-3.5 h-3.5 shrink-0" />
              <span>{strings.common?.sortBy || (language === 'hi' ? 'क्रमबद्ध' : 'Sort')}</span>
            </button>
          </div>

          {/* Results List */}
          <div className="mx-4 mt-4 flex flex-col gap-6">
            {visibleTotal === 0 ? (
              <div className="bg-white rounded-[22px] p-6 border border-[#0C6478]/12 text-center flex flex-col items-center gap-3">
                <p className="text-[13.5px] font-bold text-[#213A58]">
                  {catStrings.noItemsInDestination}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFilterMode('all');
                    applySortMode('popular');
                  }}
                  className="h-10 px-5 rounded-full bg-[#0C6478] text-white text-[12.5px] font-bold cursor-pointer"
                >
                  {catStrings.resetFilters}
                </button>
              </div>
            ) : (
              <>
                {filteredPackages.length > 0 && (
                  <section className="flex flex-col gap-3">
                    <h3 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                      {catStrings.packagesSectionHeading}
                    </h3>
                    <div className="flex flex-col gap-3">
                      {filteredPackages.map((pkg) => (
                        <PackageCatalogueCard
                          key={pkg.id}
                          pkg={pkg}
                          layout="list"
                          onOpen={(p, section) =>
                            pushNav({ type: 'packageDetail', id: p.id, initialSection: section })
                          }
                        />
                      ))}
                    </div>
                  </section>
                )}

                {filteredTests.length > 0 && (
                  <section className="flex flex-col gap-3">
                    <h3 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                      {catStrings.testsSectionHeading}
                    </h3>
                    <GroupedTestList
                      tests={filteredTests}
                      preserveOrder={sortMode !== 'popular'}
                      onOpen={(t) => pushNav({ type: 'testDetail', id: t.id })}
                    />
                  </section>
                )}

                {axis === 'Allergy Tests' && (
                  <div className="p-3.5 rounded-2xl bg-white border border-[#0C6478]/12 flex items-start gap-2.5 text-[12.5px] text-[#213A58]">
                    <Info className="w-4 h-4 text-[#0C6478] shrink-0 mt-0.5" />
                    <p className="leading-relaxed">{catStrings.allergySensitisationNote}</p>
                  </div>
                )}

                <p className="text-[11.5px] text-[#5B7480] text-center px-2 pt-1">
                  {catStrings.medicalNote}
                </p>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default DestinationScreen;
