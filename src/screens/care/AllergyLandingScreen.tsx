import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  FlaskConical,
  Home,
  Info,
  MapPin,
  Search,
  ShoppingBag,
  Clock,
} from 'lucide-react';
import dataService, { PackageItem, ResolvedDestination } from '../../data/dataService';
import { useApp } from '../../state/AppContext';
import HomeArtwork from '../home/HomeArtwork';
import {
  AllergyDestinationCard,
  PackageCatalogueCard,
  SharedLandingBottomSections,
} from '../../components/CatalogueCards';
import { ErrorState, Header, Skeleton } from '../../components/ui';

interface AllergyLandingScreenProps {
  onBack: () => void;
  onOpenCart: () => void;
}

export const AllergyLandingScreen: React.FC<AllergyLandingScreenProps> = ({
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
    hasVisitedScreen,
    markScreenVisited,
  } = useApp();

  const homeStrings = strings.home;
  const catStrings = strings.catalogue;
  const shouldReduceMotion = useReducedMotion();
  const screenKey = 'allergyLanding';
  const [isInitialLoading, setIsInitialLoading] = useState(() => !hasVisitedScreen(screenKey));
  const [searchTermIdx, setSearchTermIdx] = useState(0);
  const [bannerImageLoaded, setBannerImageLoaded] = useState(false);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    if (!isInitialLoading) return;
    const t = window.setTimeout(() => {
      setIsInitialLoading(false);
      markScreenVisited(screenKey);
    }, 200);
    return () => window.clearTimeout(t);
  }, [isInitialLoading, markScreenVisited]);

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

  const allergySection = useMemo(
    () => dataService.getHomeSectionByAxis('Allergy Tests'),
    []
  );

  const allergyPackages: PackageItem[] = useMemo(
    () => dataService.getAllergyPackages(),
    []
  );

  const handleOpenAllergyCard = (dest: ResolvedDestination) => {
    if (dest.opens === 'destinationPage' || dest.liveTestIds.length > 1) {
      pushNav({ type: 'destination', axis: dest.axis, slug: dest.slug });
      return;
    }
    const targetTestId = dest.liveTestIds[0];
    if (targetTestId) {
      pushNav({ type: 'testDetail', id: targetTestId });
    }
  };

  const activeSearchTerm = searchTerms[searchTermIdx] || 'CBC';

  const steps = [
    { icon: Home, text: catStrings.allergyStep1 },
    { icon: FlaskConical, text: catStrings.allergyStep2 },
    { icon: Clock, text: catStrings.allergyStep3 },
  ];

  if (
    !isInitialLoading &&
    (!allergySection || allergySection.liveDestinations.length === 0) &&
    allergyPackages.length === 0
  ) {
    return (
      <div className="min-h-screen bg-[#F4FAFA] flex flex-col font-sans pb-48">
        <Header
          variant="plain"
          title={catStrings.allergyLandingTitle}
          onBack={onBack}
          cartCount={cart.length}
          onCartClick={onOpenCart}
        />
        <div className="p-4">
          <ErrorState
            title={language === 'hi' ? 'एलर्जी पेज लोड नहीं हो सका' : 'Allergy care unavailable'}
            message={
              language === 'hi'
                ? 'हम इस समय एलर्जी पैनल लोड नहीं कर सके। कृपया पुनः प्रयास करें या होम पर जाएँ।'
                : 'We could not load allergy panels right now. Please try again or return Home.'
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
      {/* Unified Dark-Teal Sticky Header */}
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
                {catStrings.allergyLandingTitle}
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

      <div className="flex flex-col gap-6 pt-4">
        {isInitialLoading ? (
          <div className="px-4">
            <Skeleton variant="hub" />
          </div>
        ) : (
          <>
            {/* Hero Banner */}
            <section className="mx-4 rounded-[24px] overflow-hidden relative min-h-[146px] p-4 text-white shadow-sm flex flex-col justify-end">
              <HomeArtwork
                imageSlot="allergy_landing_hero.jpg"
                icon="allergy"
                variant="card"
                iconSize="lg"
                gradient="linear-gradient(135deg, #0C6478 0%, #15919B 56%, #22A8AA 100%)"
                onImageStatusChange={setBannerImageLoaded}
                className="absolute inset-0 w-full h-full"
              />
              {bannerImageLoaded && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(100deg, rgba(12,78,94,0.78) 0%, rgba(12,100,120,0.45) 65%, rgba(12,100,120,0.12) 100%)',
                  }}
                />
              )}
              <div className="relative z-10 max-w-[260px]">
                <h2 className="text-[18px] font-extrabold font-heading leading-tight drop-shadow-xs">
                  {catStrings.allergyLandingTitle}
                </h2>
                <p className="text-[12.5px] text-white/95 mt-1.5 leading-snug">
                  {catStrings.allergyLandingIntro}
                </p>
              </div>
            </section>

            {allergySection && allergySection.liveDestinations.length > 0 && (
              <section className="mx-4 grid grid-cols-2 gap-3">
                {allergySection.liveDestinations.map((dest) => (
                  <AllergyDestinationCard
                    key={dest.slug}
                    dest={dest}
                    layout="grid"
                    onOpen={handleOpenAllergyCard}
                  />
                ))}
              </section>
            )}

            {allergyPackages.length > 0 && (
              <section className="flex flex-col gap-3">
                <div className="mx-4">
                  <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                    {catStrings.allergyPackagesTitle}
                  </h2>
                </div>

                <div className="flex items-start gap-3 overflow-x-auto px-4 pb-1 no-scrollbar snap-x">
                  {allergyPackages.map((pkg) => (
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

            <section className="mx-4 bg-white rounded-[22px] p-4 border border-[#0C6478]/12 shadow-[0_2px_12px_rgba(12,100,120,0.05)] flex flex-col gap-3.5">
              <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                {catStrings.howAllergyWorksTitle}
              </h2>

              <div className="flex flex-col gap-3">
                {steps.map((step, idx) => {
                  const IconComp = step.icon;
                  return (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#EAF6F6] text-[#0C6478] font-extrabold text-[13px] flex items-center justify-center shrink-0">
                        <IconComp className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0 pt-1">
                        <p className="text-[13px] font-semibold text-[#213A58] leading-snug">
                          {idx + 1}. {step.text}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-3 rounded-2xl bg-[#F4FAFA] border border-[#0C6478]/12 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-[#0C6478] shrink-0 mt-0.5" />
                <p className="text-[12.5px] text-[#213A58] leading-relaxed">
                  {catStrings.allergySensitisationNote}
                </p>
              </div>
            </section>

            <SharedLandingBottomSections showFreeCollection />
            <p className="mx-4 text-center text-[11.5px] text-[#5B7480] leading-snug">
              {catStrings.medicalNote}
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default AllergyLandingScreen;
