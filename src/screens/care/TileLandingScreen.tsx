import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Building2,
  ChevronRight,
  FilePlus2,
  FlaskConical,
  MapPin,
  Phone,
  PhoneCall,
  Search,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import dataService, { TestItem, ResolvedDestination } from '../../data/dataService';
import { useApp } from '../../state/AppContext';
import { brand } from '../../config/brand';
import SROTAS_CONFIG from '../../config/features';
import { ErrorState, Header, Skeleton } from '../../components/ui';
import {
  AgeDestinationCard,
  AllergyDestinationCard,
  CarePlanDestinationCard,
  ConcernDestinationCard,
  FoodIntoleranceCard,
  LifestyleDestinationCard,
  OrganDestinationCard,
  PackageCatalogueCard,
  ScanDestinationCard,
  SharedLandingBottomSections,
  TestRowCard,
} from '../../components/CatalogueCards';

interface TileLandingScreenProps {
  tileId: 'blood' | 'specialized' | 'fullbody' | 'scans';
  onBack: () => void;
  onOpenCart: () => void;
}

export const TileLandingScreen: React.FC<TileLandingScreenProps> = ({
  tileId,
  onBack,
  onOpenCart,
}) => {
  const {
    language,
    strings,
    cart,
    selectedPincode,
    setIsLocationSheetOpen,
    openHelp,
    openUploadPrescription,
    pushNav,
    resetNav,
    hasVisitedScreen,
    markScreenVisited,
  } = useApp();
  const homeStrings = strings.home;
  const catStrings = strings.catalogue;
  const shouldReduceMotion = useReducedMotion();

  const screenKey = `tileLanding:${tileId}`;
  const [isInitialLoading, setIsInitialLoading] = useState(() => !hasVisitedScreen(screenKey));
  const [searchTermIdx, setSearchTermIdx] = useState(0);
  const [selectedTierSlug, setSelectedTierSlug] = useState<string>('all');
  const [retryTick, setRetryTick] = useState(0);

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

  const tileConfig = useMemo(() => dataService.getTileById(tileId), [tileId]);
  const tileTitle = dataService.getTileName(tileId, language);
  const tileDesc = dataService.getTileDescription(tileId, language);

  // Axis sections
  const concernSection = useMemo(() => dataService.getHomeSectionByAxis('Health Concern'), []);
  const lifestyleSection = useMemo(() => dataService.getHomeSectionByAxis('Lifestyle'), []);
  const maleAgeSection = useMemo(() => dataService.getHomeSectionByAxis('Gender & Age - Male'), []);
  const femaleAgeSection = useMemo(() => dataService.getHomeSectionByAxis('Gender & Age - Female'), []);
  const carePlansSection = useMemo(() => dataService.getHomeSectionByAxis('Care Plans'), []);
  const organSection = useMemo(() => dataService.getHomeSectionByAxis('Organ'), []);
  const fullBodyTiers = useMemo(() => dataService.getFullBodyTierDestinations(), []);
  const scansSection = useMemo(() => dataService.getHomeSectionByAxis('Scans'), []);
  const allergySection = useMemo(() => dataService.getHomeSectionByAxis('Allergy Tests'), []);
  const foodIntoleranceSection = useMemo(
    () => dataService.getHomeSectionByAxis('Food Intolerance'),
    []
  );

  const popularChips = useMemo(() => dataService.getPopularFilterChips(language), [language]);
  const [selectedPkgChip, setSelectedPkgChip] = useState<string>('Popular');
  const activeChipPackages = useMemo(() => {
    const found = popularChips.find((c) => c.id === selectedPkgChip) || popularChips[0];
    return found ? found.items : [];
  }, [popularChips, selectedPkgChip]);

  const popularBloodTests = useMemo(
    () => dataService.getPopularBloodTests().slice(0, 8),
    []
  );
  const fullBodyMaxDiscount = useMemo(() => dataService.getTileMaxDiscount('fullbody'), []);
  const fullBodyPackages = useMemo(
    () =>
      dataService
        .getPackagesByTile('fullbody')
        .filter(
          (p) =>
            SROTAS_CONFIG.flags.corporate ||
            (p.fullBodyTier || '').toLowerCase() !== 'corporate'
        ),
    []
  );

  const filteredTierPackages = useMemo(() => {
    if (selectedTierSlug === 'all') {
      return fullBodyPackages;
    }
    const foundTier = fullBodyTiers.find((d) => d.slug === selectedTierSlug);
    return foundTier ? foundTier.livePackages : fullBodyPackages;
  }, [selectedTierSlug, fullBodyTiers, fullBodyPackages]);

  // Category-grouped tests: Blueprint 4.2 C4 requires >= 2 tests per row (except Allergy & Food Intolerance)
  const categoryTestRows = useMemo(() => {
    if (!tileConfig) return [];
    const cats = tileConfig.categories || [];
    return cats
      .map((cat) => ({
        category: cat,
        tests: dataService.getTestsByCategory(cat),
      }))
      .filter((row) => {
        if (tileId === 'specialized') {
          if (row.category === 'Allergy' || row.category === 'Food Intolerance') {
            return row.tests.length > 0;
          }
          return row.tests.length >= 2;
        }
        return row.tests.length > 0;
      });
  }, [tileConfig, tileId]);

  const openDestination = (axis: string, slug: string) => {
    pushNav({ type: 'destination', axis, slug });
  };

  const openTest = (t: TestItem) => {
    pushNav({ type: 'testDetail', id: t.id });
  };

  const renderConcernsRow = () => {
    if (!concernSection || concernSection.liveDestinations.length === 0) return null;
    const firstEight = concernSection.liveDestinations.slice(0, 8);

    return (
      <section className="flex flex-col gap-3">
        <div className="mx-4 flex items-center justify-between gap-3">
          <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
            {catStrings.browseHealthConcerns}
          </h2>
          <button
            type="button"
            onClick={() => pushNav({ type: 'allConcerns', initialTab: 'concerns' })}
            className="text-[13px] font-semibold text-[#0F5C6B] flex items-center gap-0.5 shrink-0 cursor-pointer"
          >
            <span>{strings.common.seeAll}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-start gap-3 overflow-x-auto px-4 pb-1 no-scrollbar snap-x">
          {firstEight.map((dest) => (
            <ConcernDestinationCard
              key={dest.slug}
              dest={dest}
              layout="carousel"
              onOpen={(d) =>
                d.slug === 'allergy'
                  ? pushNav({ type: 'allergyLanding' })
                  : openDestination(concernSection.axis, d.slug)
              }
            />
          ))}
        </div>
      </section>
    );
  };

  const renderGenderAndAgeRows = () => {
    const sections = [
      { key: 'male', label: catStrings.malePackagesRow, section: maleAgeSection },
      { key: 'female', label: catStrings.femalePackagesRow, section: femaleAgeSection },
    ].filter((s) => s.section && s.section.liveDestinations.length > 0);

    if (sections.length === 0) return null;

    return (
      <section className="flex flex-col gap-3">
        <div className="mx-4">
          <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
            {catStrings.packagesByGenderAge}
          </h2>
        </div>

        {sections.map(({ key, label, section }) => (
          <div key={key} className="flex flex-col gap-2">
            <h3 className="mx-4 text-[13.5px] font-extrabold text-[#0C6478] font-heading">
              {label}
            </h3>
            <div className="flex items-start gap-2.5 overflow-x-auto px-4 pb-1 no-scrollbar snap-x">
              {section!.liveDestinations.map((dest) => (
                <AgeDestinationCard
                  key={dest.slug}
                  dest={dest}
                  variant={key === 'female' ? 'female' : 'male'}
                  onOpen={(d) => openDestination(section!.axis, d.slug)}
                />
              ))}
            </div>
          </div>
        ))}
      </section>
    );
  };

  const renderCarePlansRow = () => {
    if (!carePlansSection || carePlansSection.liveDestinations.length === 0) return null;
    return (
      <section className="mx-4 flex flex-col gap-3">
        <div className="min-w-0">
          <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
            {homeStrings.carePlansTitle}
          </h2>
          <p className="text-[13px] text-[#5B7480] mt-0.5 truncate">{homeStrings.carePlansSub}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {carePlansSection.liveDestinations.map((dest) => (
            <CarePlanDestinationCard
              key={dest.slug}
              dest={dest}
              onOpen={(d) => openDestination(carePlansSection.axis, d.slug)}
            />
          ))}
        </div>
      </section>
    );
  };

  const renderLifestyleRow = () => {
    if (!lifestyleSection || lifestyleSection.liveDestinations.length === 0) return null;
    return (
      <section className="flex flex-col gap-3">
        <div className="mx-4 flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
              {dataService.getHomeSectionTitle(
                lifestyleSection.axis,
                lifestyleSection.title,
                language
              )}
            </h2>
            <p className="text-[13px] text-[#5B7480] mt-0.5 truncate">{homeStrings.lifestyleSub}</p>
          </div>
          <button
            type="button"
            onClick={() => pushNav({ type: 'allConcerns', initialTab: 'lifestyle' })}
            className="text-[13px] font-semibold text-[#0F5C6B] flex items-center gap-0.5 shrink-0 cursor-pointer"
          >
            <span>{strings.common.seeAll}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-start gap-3 overflow-x-auto px-4 pb-1 no-scrollbar snap-x">
          {lifestyleSection.liveDestinations.map((dest) => (
            <LifestyleDestinationCard
              key={dest.slug}
              dest={dest}
              onOpen={(d) => openDestination(lifestyleSection.axis, d.slug)}
            />
          ))}
        </div>
      </section>
    );
  };

  const activeSearchTerm = searchTerms[searchTermIdx] || 'CBC';

  if (!tileConfig) {
    return (
      <div className="min-h-screen bg-[#F4FAFA] flex flex-col font-sans pb-48">
        <Header
          variant="plain"
          title={tileTitle || (language === 'hi' ? 'श्रेणी' : 'Category')}
          onBack={onBack}
          cartCount={cart.length}
          onCartClick={onOpenCart}
        />
        <div className="p-4">
          <ErrorState
            title={language === 'hi' ? 'सेक्शन लोड नहीं हो सका' : 'Section not available'}
            message={
              language === 'hi'
                ? 'हम इस श्रेणी का डेटा लोड नहीं कर सके। कृपया पुनः प्रयास करें या होम पर जाएँ।'
                : 'We could not load this section right now. Please try again or return Home.'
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

  return (
    <div key={retryTick} className="min-h-screen bg-[#F4FAFA] flex flex-col font-sans pb-48 select-none">
      {/* Top Sticky Shell */}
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
              <h1 className="text-[16px] font-extrabold font-heading text-white leading-tight break-normal [overflow-wrap:break-word]">
                {tileTitle}
              </h1>
              <button
                type="button"
                onClick={() => setIsLocationSheetOpen(true)}
                className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#CCF4EF] cursor-pointer text-left"
              >
                <MapPin className="w-3 h-3 text-[#80EE98] shrink-0" />
                <span className="leading-snug">
                  {(homeStrings.locationLabel || 'Delhi • {pincode}').replace(
                    '{pincode}',
                    selectedPincode || '110016'
                  )}
                </span>
              </button>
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

      {/* Main Content */}
      <div className="flex flex-col gap-6 pt-4">
        {isInitialLoading ? (
          <div className="px-4">
            <Skeleton variant="hub" />
          </div>
        ) : (
          <>
            {tileDesc && (
              <div className="mx-4 rounded-[20px] bg-white p-3.5 border border-[#0C6478]/12 shadow-2xs">
                <p className="text-[13px] text-[#5B7186] leading-relaxed">{tileDesc}</p>
              </div>
            )}

            {/* ==================== 1. BLOOD TESTS LANDING (C3) ==================== */}
            {tileId === 'blood' && (
              <>
                {renderConcernsRow()}

                <section className="mx-4">
                  <div
                    className="rounded-[22px] p-4 text-white shadow-sm flex flex-col gap-3"
                    style={{
                      background:
                        'linear-gradient(140deg, #163B55 0%, #0C6478 65%, #15919B 100%)',
                    }}
                  >
                    <div>
                      <h2 className="text-[15.5px] font-extrabold font-heading leading-snug">
                        {homeStrings.advisorBannerTitle}
                      </h2>
                      <p className="text-[12px] text-white/85 mt-1 leading-snug">
                        {homeStrings.advisorBannerSub}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          openHelp({ context: homeStrings.advisorBannerTitle, preselected: 'call' })
                        }
                        className="h-11 rounded-xl bg-white text-[#0C6478] font-extrabold text-[12.5px] flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Phone className="w-4 h-4" />
                        <span>{homeStrings.callNow}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => pushNav({ type: 'callbackPage' })}
                        className="h-11 rounded-xl bg-[#1E9E6A] text-white font-extrabold text-[12.5px] flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <PhoneCall className="w-4 h-4" />
                        <span>{homeStrings.requestCall || homeStrings.callToBookCallbackBtn}</span>
                      </button>
                    </div>
                  </div>
                </section>

                {popularChips.length > 0 && (
                  <section className="flex flex-col gap-3">
                    <div className="mx-4 flex items-center justify-between gap-3">
                      <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                        {catStrings.fullBodyPackagesRow}
                      </h2>
                      <button
                        type="button"
                        onClick={() => pushNav({ type: 'tileLanding', tileId: 'fullbody' })}
                        className="text-[13px] font-semibold text-[#0F5C6B] flex items-center gap-0.5 shrink-0 cursor-pointer"
                      >
                        <span>{strings.common.seeAll}</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex gap-2 overflow-x-auto px-4 no-scrollbar">
                      {popularChips.map((chip) => (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => setSelectedPkgChip(chip.id)}
                          className={`h-9 px-4 rounded-full text-[12.5px] font-bold whitespace-nowrap transition-colors shrink-0 cursor-pointer border ${
                            chip.id === selectedPkgChip
                              ? 'bg-[#0C6478] text-white border-[#0C6478]'
                              : 'bg-white text-[#213A58] border-[#0C6478]/15'
                          }`}
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>

                    {fullBodyMaxDiscount > 0 && (
                      <div className="mx-4 px-3.5 py-2 rounded-xl bg-[#E4F7EE] border border-[#1E9E6A]/20 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[#1E9E6A] shrink-0" />
                        <span className="text-[12px] font-extrabold text-[#167950]">
                          {catStrings.upToOffBanner.replace('{pct}', String(fullBodyMaxDiscount))}
                        </span>
                      </div>
                    )}

                    <div className="flex items-start gap-3 overflow-x-auto px-4 pb-1 no-scrollbar snap-x">
                      {activeChipPackages.slice(0, 10).map((pkg) => (
                        <PackageCatalogueCard
                          key={pkg.id}
                          pkg={pkg}
                          layout="carousel"
                          onOpen={(p, section) =>
                            pushNav({ type: 'packageDetail', id: p.id, initialSection: section })
                          }
                        />
                      ))}
                    </div>
                  </section>
                )}

                {popularBloodTests.length > 0 && (
                  <section className="mx-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                        {catStrings.popularBloodTests}
                      </h2>
                      <button
                        type="button"
                        onClick={() => pushNav({ type: 'allTests', tileId: 'blood' })}
                        className="text-[13px] font-semibold text-[#0F5C6B] flex items-center gap-0.5 shrink-0 cursor-pointer"
                      >
                        <span>{catStrings.seeAllTests}</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex flex-col gap-2.5">
                      {popularBloodTests.map((t) => (
                        <TestRowCard key={t.id} test={t} layout="list" onOpen={openTest} />
                      ))}
                    </div>
                  </section>
                )}

                {renderGenderAndAgeRows()}
                {renderLifestyleRow()}

                <section className="mx-4">
                  <button
                    type="button"
                    onClick={() => openUploadPrescription()}
                    className="w-full rounded-[22px] p-4 bg-gradient-to-r from-[#E2F4F6] to-white border border-[#0C6478]/15 shadow-2xs flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-2xl bg-[#0C6478] text-white flex items-center justify-center shrink-0">
                        <FilePlus2 className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-[14px] font-extrabold text-[#213A58] font-heading">
                          {homeStrings.rxCardTitle}
                        </h3>
                        <p className="text-[12px] text-[#5B7186] mt-0.5 leading-snug">
                          {homeStrings.rxCardSub}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[#0C6478] shrink-0" />
                  </button>
                </section>

                {renderCarePlansRow()}
                <SharedLandingBottomSections showFreeCollection />
              </>
            )}

            {/* ==================== 2. SPECIALIZED TESTS LANDING (C4) ==================== */}
            {tileId === 'specialized' && (
              <>
                <div className="mx-4 flex justify-end -mb-3">
                  <button
                    type="button"
                    onClick={() => pushNav({ type: 'allTests', tileId: 'specialized' })}
                    className="text-[12.5px] font-extrabold text-[#0C6478] flex items-center gap-0.5 cursor-pointer"
                  >
                    <span>{catStrings.seeAllTests}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {categoryTestRows.map((row) => {
                  if (
                    row.category === 'Allergy' &&
                    allergySection &&
                    allergySection.liveDestinations.length > 0
                  ) {
                    return (
                      <section key={row.category} className="flex flex-col gap-3">
                        <div className="mx-4 flex items-center justify-between gap-3">
                          <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                            {dataService.getHomeSectionTitle(
                              allergySection.axis,
                              allergySection.title,
                              language
                            )}
                          </h2>
                          <button
                            type="button"
                            onClick={() => pushNav({ type: 'allergyLanding' })}
                            className="text-[13px] font-semibold text-[#0F5C6B] flex items-center gap-0.5 shrink-0 cursor-pointer"
                          >
                            <span>{catStrings.exploreAllergyCare}</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-start gap-3 overflow-x-auto px-4 pb-1 no-scrollbar snap-x">
                          {allergySection.liveDestinations.map((dest: ResolvedDestination) => (
                            <AllergyDestinationCard
                              key={dest.slug}
                              dest={dest}
                              layout="carousel"
                              onOpen={(d) => {
                                if (d.opens === 'destinationPage' || d.liveTestIds.length > 1) {
                                  openDestination(d.axis, d.slug);
                                } else if (d.liveTestIds[0]) {
                                  pushNav({ type: 'testDetail', id: d.liveTestIds[0] });
                                }
                              }}
                            />
                          ))}
                        </div>
                      </section>
                    );
                  }

                  if (
                    row.category === 'Food Intolerance' &&
                    foodIntoleranceSection &&
                    foodIntoleranceSection.liveDestinations.length > 0
                  ) {
                    return (
                      <section key={row.category} className="mx-4 flex flex-col gap-2.5">
                        <div className="min-w-0">
                          <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                            {dataService.getHomeSectionTitle(
                              foodIntoleranceSection.axis,
                              foodIntoleranceSection.title,
                              language
                            )}
                          </h2>
                          {dataService.getHomeSectionSubtitle(
                            foodIntoleranceSection.axis,
                            language
                          ) && (
                            <p className="text-[13px] text-[#5B7480] mt-0.5 truncate">
                              {dataService.getHomeSectionSubtitle(
                                foodIntoleranceSection.axis,
                                language
                              )}
                            </p>
                          )}
                        </div>

                        {foodIntoleranceSection.liveDestinations.map((dest) => (
                          <FoodIntoleranceCard
                            key={dest.slug}
                            dest={dest}
                            onOpenTest={openTest}
                          />
                        ))}
                      </section>
                    );
                  }

                  return (
                    <section key={row.category} className="flex flex-col gap-2.5">
                      <div className="mx-4 flex items-center justify-between gap-3">
                        <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                          {dataService.getCategoryName(row.category, language)}
                        </h2>
                      </div>

                      <div className="flex items-start gap-3 overflow-x-auto px-4 pb-1 no-scrollbar snap-x">
                        {row.tests.map((test) => (
                          <TestRowCard
                            key={test.id}
                            test={test}
                            layout="carousel"
                            onOpen={openTest}
                          />
                        ))}
                      </div>
                    </section>
                  );
                })}

                {organSection && organSection.liveDestinations.length > 0 && (
                  <section className="flex flex-col gap-3">
                    <div className="mx-4 flex items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                          {catStrings.organCardsTitle}
                        </h2>
                        <p className="text-[13px] text-[#5B7480] mt-0.5 truncate">{homeStrings.organsSub}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => pushNav({ type: 'allConcerns', initialTab: 'organs' })}
                        className="text-[13px] font-semibold text-[#0F5C6B] flex items-center gap-0.5 shrink-0 cursor-pointer"
                      >
                        <span>{strings.common.seeAll}</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-start gap-3 overflow-x-auto px-4 pb-1 no-scrollbar snap-x">
                      {organSection.liveDestinations.map((dest) => (
                        <OrganDestinationCard
                          key={dest.slug}
                          dest={dest}
                          onOpen={(d) => openDestination(organSection.axis, d.slug)}
                        />
                      ))}
                    </div>
                  </section>
                )}

                <SharedLandingBottomSections showFreeCollection />
              </>
            )}

            {/* ==================== 3. FULL BODY CHECKUP LANDING (C5) ==================== */}
            {tileId === 'fullbody' && (
              <>
                {fullBodyMaxDiscount > 0 && (
                  <div className="mx-4 px-3.5 py-2.5 rounded-2xl bg-[#E4F7EE] border border-[#1E9E6A]/20 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#1E9E6A] shrink-0" />
                    <span className="text-[12.5px] font-extrabold text-[#167950]">
                      {catStrings.upToOffBanner.replace('{pct}', String(fullBodyMaxDiscount))}
                    </span>
                  </div>
                )}

                {fullBodyTiers.length > 0 && (
                  <section className="flex flex-col gap-3">
                    <div className="mx-4">
                      <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                        {catStrings.fullBodyTiersTitle}
                      </h2>
                    </div>

                    <div className="flex gap-2 overflow-x-auto px-4 no-scrollbar">
                      <button
                        type="button"
                        onClick={() => setSelectedTierSlug('all')}
                        className={`h-9 px-4 rounded-full text-[12.5px] font-bold whitespace-nowrap transition-colors shrink-0 cursor-pointer border ${
                          selectedTierSlug === 'all'
                            ? 'bg-[#0C6478] text-white border-[#0C6478]'
                            : 'bg-white text-[#213A58] border-[#0C6478]/15'
                        }`}
                      >
                        {catStrings.allChip}
                      </button>

                      {fullBodyTiers.map((dest) => (
                        <button
                          key={dest.slug}
                          type="button"
                          onClick={() => setSelectedTierSlug(dest.slug)}
                          className={`h-9 px-4 rounded-full text-[12.5px] font-bold whitespace-nowrap transition-colors shrink-0 cursor-pointer border ${
                            selectedTierSlug === dest.slug
                              ? 'bg-[#0C6478] text-white border-[#0C6478]'
                              : 'bg-white text-[#213A58] border-[#0C6478]/15'
                          }`}
                        >
                          {dataService.getDestinationTitle(
                            'Full Body Tiers',
                            dest.title,
                            language
                          )}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-start gap-3 overflow-x-auto px-4 pb-1 no-scrollbar snap-x">
                      {filteredTierPackages.map((pkg) => (
                        <PackageCatalogueCard
                          key={pkg.id}
                          pkg={pkg}
                          layout="carousel"
                          onOpen={(p, section) =>
                            pushNav({ type: 'packageDetail', id: p.id, initialSection: section })
                          }
                        />
                      ))}
                    </div>
                  </section>
                )}

                {/* Make Your Own Package (H2) CTA */}
                <section className="mx-4">
                  <button
                    type="button"
                    onClick={() => pushNav({ type: 'makeYourOwnPackage' })}
                    className="w-full rounded-[22px] p-4 bg-white border border-[#0C6478]/20 shadow-[0_4px_16px_rgba(12,100,120,0.06)] flex items-center justify-between gap-3 text-left cursor-pointer active:scale-[0.99] transition-transform"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-11 h-11 rounded-2xl bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                        <FlaskConical className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-[14.5px] font-extrabold text-[#213A58] font-heading leading-snug">
                          {catStrings.makeOwnPkgBannerTitle || 'Build your own custom package'}
                        </h3>
                        <p className="text-[12px] text-[#5B7186] mt-0.5 leading-snug">
                          {catStrings.makeOwnPkgBannerSub ||
                            'Pick 3 or more home-collection tests in one simple booking.'}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[#0C6478] shrink-0" />
                  </button>
                </section>

                {renderGenderAndAgeRows()}
                {renderCarePlansRow()}
                <SharedLandingBottomSections showFreeCollection />
              </>
            )}

            {/* ==================== 4. SCANS & IMAGING LANDING (C6) ==================== */}
            {tileId === 'scans' && (
              <>
                <div className="mx-4 rounded-[20px] bg-white border border-[#DCE8EA] shadow-[var(--shadow-e1)] p-4 flex flex-col gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                      <Building2 className="w-4.5 h-4.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[14px] font-bold text-[#0B2B33] leading-snug">
                        {catStrings.partnerCentreTitle}
                      </div>
                      <p className="text-[12.5px] text-[#5B7480] leading-snug mt-0.5">
                        {catStrings.partnerCentreNote}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => pushNav({ type: 'callbackPage' })}
                    className="h-10 px-4 rounded-[12px] bg-[#0F5C6B] text-white text-[12.5px] font-bold self-start inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>{catStrings.requestCallback}</span>
                  </button>
                </div>

                {scansSection && scansSection.liveDestinations.length > 0 && (
                  <section className="flex flex-col gap-3">
                    <div className="mx-4 min-w-0">
                      <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                        {dataService.getHomeSectionTitle(
                          scansSection.axis,
                          scansSection.title,
                          language
                        )}
                      </h2>
                      <p className="text-[13px] text-[#5B7480] mt-0.5 truncate">{catStrings.scansBannerSub}</p>
                    </div>

                    <div className="flex items-start gap-3 overflow-x-auto px-4 pb-1 no-scrollbar snap-x">
                      {scansSection.liveDestinations.map((dest) => (
                        <ScanDestinationCard
                          key={dest.slug}
                          dest={dest}
                          onOpen={(d) => openDestination(scansSection.axis, d.slug)}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {categoryTestRows.map((row) => (
                  <section key={row.category} className="flex flex-col gap-2.5">
                    <div className="mx-4 flex items-center justify-between gap-3">
                      <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                        {dataService.getCategoryName(row.category, language)}
                      </h2>
                    </div>

                    <div className="flex items-start gap-3 overflow-x-auto px-4 pb-1 no-scrollbar snap-x">
                      {row.tests.map((test) => (
                        <TestRowCard
                          key={test.id}
                          test={test}
                          layout="carousel"
                          onOpen={openTest}
                        />
                      ))}
                    </div>
                  </section>
                ))}
              </>
            )}

            {/* Footer */}
            <footer className="mx-4 pt-3 pb-2 text-center flex flex-col gap-1.5">
              <div className="text-[14px] font-black text-[#213A58] font-heading">
                {language === 'hi' ? brand.nameHi : brand.name}
              </div>
              <p className="text-[11.5px] text-[#5B7186]">
                {language === 'hi' ? brand.descriptorHi : brand.descriptor}
              </p>
              <p className="text-[11px] text-[#5B7480] leading-relaxed px-2">
                {homeStrings.footerDisclaimer}
              </p>
            </footer>
          </>
        )}
      </div>
    </div>
  );
};

export default TileLandingScreen;
