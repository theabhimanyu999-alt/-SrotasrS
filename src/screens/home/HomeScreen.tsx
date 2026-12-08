import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Bell,
  Building2,
  Camera,
  ChevronRight,
  Clock,
  FilePlus2,
  FileText,
  FlaskConical,
  MapPin,
  Microscope,
  Mic,
  Phone,
  PhoneCall,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  TestTube2,
  UserCheck,
  Wallet,
} from 'lucide-react';
import dataService, { PackageItem, TestItem, DoctorItem, ResolvedDestination } from '../../data/dataService';
import Logo from '../../components/Logo';
import { useApp } from '../../state/AppContext';
import { formatPrice } from '../../utils/formatters';
import { brand } from '../../config/brand';
import { SHOW_SEEDED_NEXT_STEP_ON_HOME } from '../../config/prototype';
import {
  resolveRxTrackingStage,
  getRxStageLabel,
} from '../../utils/prescriptionHelper';
import { resolveOrderView } from '../journeys/orderHelpers';
import HomeArtwork, { HomeVisualIconName } from './HomeArtwork';
import {
  AgeDestinationCard,
  AllergyDestinationCard,
  CarePlanDestinationCard,
  ConcernDestinationCard,
  FoodIntoleranceCard,
  LifestyleDestinationCard,
  OrganDestinationCard,
  PackageCatalogueCard,
  SeasonPackageCard,
} from '../../components/CatalogueCards';
import { cleanHomeLabel } from './HomeModals';
import { srotasServices } from '../../services';
import {
  getAppointmentTimestampMs,
  shouldShowStillComingPrompt,
} from '../../services/BookingService';
import { splitVisitDateAndTime } from '../../data/doctorsDiscovery';
import { StillComingCard, VisitPass } from '../../components/doctors';

export interface HomeScreenProps {
  onNavigateToCare: (filter?: {
    type: 'tests' | 'packages' | 'doctors';
    categoryOrConcern?: string;
    packageId?: string;
    forTarget?: 'Everyone' | 'Women' | 'Men' | 'Kids' | 'Seniors';
  }) => void;
  onNavigateToJourneys: () => void;
  onNavigateToRecords: () => void;
  onOpenTestDetail?: (test: TestItem) => void;
  onOpenPackageDetail?: (pkg: PackageItem, section?: 'includes') => void;
  onOpenNotifications?: () => void;
}

const SECTION_REVEAL = {
  initial: { opacity: 0, y: 12 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-24px' },
  transition: { duration: 0.32, ease: [0.16, 1, 0.3, 1] as const },
};

const CARD_TAP = {
  scale: 0.98,
  transition: { duration: 0.12 },
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigateToCare,
  onNavigateToJourneys,
  onNavigateToRecords,
  onOpenTestDetail,
  onOpenPackageDetail,
  onOpenNotifications,
}) => {
  const {
    language,
    strings,
    user,
    cart,
    orders,
    appointments,
    pushNav,
    openCart,
    openUploadPrescription,
    prescriptionRequests,
    openHelp,
    openShare,
    openReportStory,
    selectedPincode,
    setIsLocationSheetOpen,
    appNotifications,
    walletBalance,
    recentlyViewed,
    hasAnimatedWalletOnLaunch,
    markWalletAnimated,
    hasHomeLoadedOnce,
    markHomeLoaded,
    hasUserCreatedOrder,
  } = useApp();
  const shouldReduceMotion = useReducedMotion();
  const homeStrings = strings.home;
  const catStrings = strings.catalogue;

  const [isSkeletonLoading, setIsSkeletonLoading] = useState<boolean>(
    () => !hasHomeLoadedOnce && !shouldReduceMotion
  );
  const [isScrolled, setIsScrolled] = useState(false);
  const [displayWallet, setDisplayWallet] = useState<number>(() =>
    hasAnimatedWalletOnLaunch || shouldReduceMotion ? walletBalance : 0
  );

  // Skeleton shimmer brief reveal on first launch only (320ms, never on return)
  useEffect(() => {
    if (hasHomeLoadedOnce || shouldReduceMotion) {
      setIsSkeletonLoading(false);
      if (!hasHomeLoadedOnce) markHomeLoaded();
      return;
    }
    const timer = setTimeout(() => {
      setIsSkeletonLoading(false);
      markHomeLoaded();
    }, 320);
    return () => clearTimeout(timer);
  }, [hasHomeLoadedOnce, markHomeLoaded, shouldReduceMotion]);

  // Wallet count-up on first launch only
  useEffect(() => {
    if (hasAnimatedWalletOnLaunch || shouldReduceMotion) {
      setDisplayWallet(walletBalance);
      return;
    }
    let frameId = 0;
    const duration = 850;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayWallet(Math.round(walletBalance * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        markWalletAnimated();
      }
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [walletBalance, hasAnimatedWalletOnLaunch, markWalletAnimated, shouldReduceMotion]);

  // Sticky header compression on scroll
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      setIsScrolled(y > 56);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Search rotating term from catalogue searchPlaceholders every 2.5s
  const searchTerms = useMemo(() => dataService.getSearchPlaceholders(language), [language]);
  const [searchTermIdx, setSearchTermIdx] = useState(0);
  useEffect(() => {
    setSearchTermIdx(0);
    if (searchTerms.length <= 1) return;
    const timer = setInterval(() => {
      setSearchTermIdx((prev) => (prev + 1) % searchTerms.length);
    }, 2500);
    return () => clearInterval(timer);
  }, [searchTerms.length]);

  // Real data collections
  const allPackages = useMemo(() => dataService.getPackages(), []);
  const allTests = useMemo(() => dataService.getTests(), []);
  const allDoctors = useMemo(() => dataService.getDoctors(), []);
  const concernSection = useMemo(() => dataService.getHomeSectionByAxis('Health Concern'), []);
  const carePlansSection = useMemo(() => dataService.getHomeSectionByAxis('Care Plans'), []);
  const organSection = useMemo(() => dataService.getHomeSectionByAxis('Organ'), []);
  const foodIntoleranceSection = useMemo(
    () => dataService.getHomeSectionByAxis('Food Intolerance'),
    []
  );
  const lifestyleSection = useMemo(() => dataService.getHomeSectionByAxis('Lifestyle'), []);
  const allergySection = useMemo(
    () => dataService.getHomeSectionByAxis('Allergy Tests'),
    []
  );
  const maleAgeSection = useMemo(() => dataService.getHomeSectionByAxis('Gender & Age - Male'), []);
  const femaleAgeSection = useMemo(() => dataService.getHomeSectionByAxis('Gender & Age - Female'), []);
  const activeSeasons = useMemo(() => dataService.getCurrentSeasonalDestinations(), []);
  const hasUnreadNotifications = appNotifications.some((n) => !n.read);

  const activeOrder = orders.find((o) => {
    const view = resolveOrderView(o, strings, language);
    return !view.isCompleted && !view.isCancelled;
  });
  const activeOrderView = activeOrder ? resolveOrderView(activeOrder, strings, language) : null;

  // Max real discount from meta.promo.maxRealPackageDiscountPct rounded down (81)
  const maxGeneralDiscountPct = useMemo(() => dataService.getMaxPromoDiscountPct(), []);

  // Hero carousel (snap scroll + auto-play 4s)
  const heroSlides = useMemo(() => (homeStrings.heroSlides || []) as Array<{
    title: string;
    desc?: string;
    chip?: string;
    badgeTemplate?: string;
    action: string;
    asset: string;
    tab?: 'tests' | 'packages' | 'doctors';
    actionType?: 'reportStory' | 'records' | 'uploadRx';
  }>, [homeStrings.heroSlides]);
  const [activeHeroSlide, setActiveHeroSlide] = useState(0);
  const heroRef = useRef<HTMLDivElement | null>(null);

  const scrollToHero = useCallback((idx: number) => {
    setActiveHeroSlide(idx);
    const el = heroRef.current;
    if (el) {
      el.scrollTo({ left: idx * el.clientWidth, behavior: shouldReduceMotion ? 'auto' : 'smooth' });
    }
  }, [shouldReduceMotion]);

  useEffect(() => {
    if (shouldReduceMotion || heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveHeroSlide((prev) => {
        const next = (prev + 1) % heroSlides.length;
        const el = heroRef.current;
        if (el) {
          el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
        }
        return next;
      });
    }, 4000);
    return () => clearInterval(timer);
  }, [heroSlides.length, shouldReduceMotion]);

  // Promo carousel (snap scroll + auto-play 4.5s)
  const promoSlides = useMemo(() => (homeStrings.promoSlides || []) as Array<{
    badge: string;
    title: string;
    desc: string;
    cta: string;
    asset: string;
    targetTab: 'tests' | 'packages' | 'doctors';
    concern?: string;
  }>, [homeStrings.promoSlides]);
  const [activePromoSlide, setActivePromoSlide] = useState(0);
  const promoRef = useRef<HTMLDivElement | null>(null);

  const scrollToPromo = useCallback((idx: number) => {
    setActivePromoSlide(idx);
    const el = promoRef.current;
    if (el) {
      el.scrollTo({ left: idx * el.clientWidth, behavior: shouldReduceMotion ? 'auto' : 'smooth' });
    }
  }, [shouldReduceMotion]);

  useEffect(() => {
    if (shouldReduceMotion || promoSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActivePromoSlide((prev) => {
        const next = (prev + 1) % promoSlides.length;
        const el = promoRef.current;
        if (el) {
          el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
        }
        return next;
      });
    }, 4500);
    return () => clearInterval(timer);
  }, [promoSlides.length, shouldReduceMotion]);

  // Section 6: Popular Packages filter chips from srotas_catalogue.json
  const packageFilterChips = useMemo(
    () => dataService.getPopularFilterChips(language),
    [language]
  );

  const [selectedPkgFilter, setSelectedPkgFilter] = useState<string>('Popular');

  const activePackageList = useMemo(() => {
    const found = packageFilterChips.find((c) => c.id === selectedPkgFilter) || packageFilterChips[0];
    return found ? found.items : [];
  }, [packageFilterChips, selectedPkgFilter]);

  const openPackage = useCallback(
    (pkg: PackageItem, section?: 'includes') => {
      if (onOpenPackageDetail) {
        onOpenPackageDetail(pkg, section);
      } else {
        pushNav({ type: 'packageDetail', id: pkg.id, initialSection: section });
      }
    },
    [onOpenPackageDetail, pushNav]
  );

  const openTest = useCallback(
    (test: TestItem) => {
      if (onOpenTestDetail) {
        onOpenTestDetail(test);
      } else {
        pushNav({ type: 'testDetail', id: test.id });
      }
    },
    [onOpenTestDetail, pushNav]
  );

  const firstName = (user.name || '').split(' ')[0] || user.name;
  const greetingLine = (homeStrings.greeting || 'Hi, {name}').replace('{name}', firstName);
  const locationChipLabel = (homeStrings.locationLabel || 'Delhi • {pincode}').replace(
    '{pincode}',
    selectedPincode || '110016'
  );

  // Section 21: Last viewed resolved items
  const lastViewedResolved = useMemo(() => {
    return recentlyViewed
      .map((entry) => {
        if (entry.type === 'package') {
          const pkg = allPackages.find((p) => p.id === entry.id);
          return pkg ? { kind: 'package' as const, item: pkg } : null;
        }
        const test = allTests.find((t) => t.id === entry.id);
        return test ? { kind: 'test' as const, item: test } : null;
      })
      .filter((x): x is { kind: 'package'; item: PackageItem } | { kind: 'test'; item: TestItem } => Boolean(x));
  }, [recentlyViewed, allPackages, allTests]);

  const trustIcons = [Building2, FileText, ShieldCheck];

  return (
    <div className="flex flex-col pb-36 bg-[#F4FAFA] min-h-screen select-none font-sans">
      {/* ================= 1 & 2. STICKY DARK-TEAL HEADER + SEARCH ================= */}
      <header
        className="sticky top-0 z-30 w-full px-4 pt-3 pb-3.5 text-white shadow-[0_6px_22px_rgba(12,100,120,0.22)] transition-all duration-200"
        style={{
          background: 'linear-gradient(155deg, #213A58 0%, #0C6478 58%, #0F7E8D 100%)',
        }}
      >
        {/* Top Row (collapses cleanly when scrolled > 56px) */}
        <div
          className={`overflow-hidden transition-all duration-200 ${
            isScrolled ? 'max-h-0 opacity-0 mb-0 pointer-events-none' : 'max-h-20 opacity-100 mb-3'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            {/* Greeting + Single Location Chip */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <Logo variant="mark" size={22} className="shrink-0" />
                <h1 className="text-[16px] font-extrabold font-heading text-white leading-tight break-normal [overflow-wrap:break-word]">
                  {greetingLine}
                </h1>
              </div>

              <button
                type="button"
                onClick={() => setIsLocationSheetOpen(true)}
                className="mt-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/14 hover:bg-white/22 text-[11.5px] font-bold text-[#CCF4EF] transition-colors cursor-pointer max-w-full"
              >
                <MapPin className="w-3 h-3 text-[#80EE98] shrink-0" />
                <span className="leading-snug">{locationChipLabel}</span>
              </button>
            </div>

            {/* Wallet Chip + Bell + Cart */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => pushNav({ type: 'walletPage' })}
                aria-label={homeStrings.walletLabel}
                className="h-9 px-2.5 rounded-full bg-white/16 hover:bg-white/24 border border-white/20 flex items-center gap-1.5 text-[12px] font-extrabold text-white transition-colors cursor-pointer"
              >
                <Wallet className="w-3.5 h-3.5 text-[#80EE98] shrink-0" />
                <span className="tabular-nums">{formatPrice(displayWallet)}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenNotifications?.()}
                aria-label="Notifications"
                className="relative w-10 h-10 rounded-full bg-white/12 hover:bg-white/22 flex items-center justify-center transition-colors cursor-pointer"
              >
                <Bell className="w-4.5 h-4.5 text-white" strokeWidth={1.9} />
                {hasUnreadNotifications && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#FF8FA3] ring-2 ring-[#0C6478]" />
                )}
              </button>

              <button
                type="button"
                onClick={openCart}
                aria-label="View Cart"
                className="relative w-10 h-10 rounded-full bg-white/12 hover:bg-white/22 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4.5 h-4.5 text-white" strokeWidth={1.9} />
                {cart.length > 0 && (
                  <motion.span
                    key={cart.length}
                    initial={shouldReduceMotion ? false : { scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                    className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF8FA3] text-white text-[10px] font-black flex items-center justify-center shadow-xs tabular-nums"
                  >
                    {cart.length}
                  </motion.span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Section 2: Rotating Search Bar inside header */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => pushNav({ type: 'searchPage' })}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              pushNav({ type: 'searchPage' });
            }
          }}
          className="w-full h-11 rounded-2xl bg-white px-3.5 flex items-center justify-between gap-2 shadow-sm cursor-pointer active:scale-[0.99] transition-transform"
        >
          <div className="flex items-center gap-2.5 flex-1 min-w-0 h-full overflow-hidden">
            <Search className="w-4 h-4 text-[#0C6478] shrink-0" />
            <div className="flex-1 min-w-0 h-full flex items-center overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.span
                  key={searchTerms[searchTermIdx]}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.24 }}
                  className="text-[13.5px] font-medium text-[#5B7186] whitespace-nowrap leading-snug"
                >
                  {homeStrings.searchPlaceholderPrefix}{' '}
                  <span className="font-bold text-[#213A58]">"{searchTerms[searchTermIdx]}"</span>
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openUploadPrescription({ initialStep: 'scanner' });
              }}
              aria-label={strings.rxFlow.s0.scanCamera}
              className="w-9 h-9 rounded-xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Camera className="w-4 h-4" />
            </button>
            <span
              onClick={(e) => {
                e.stopPropagation();
                pushNav({ type: 'searchPage' });
              }}
              className="w-9 h-9 rounded-xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0"
            >
              <Mic className="w-4 h-4" />
            </span>
          </div>
        </div>
      </header>

      {/* ================= SKELETON SHIMMER STATE OR LIVE SECTIONS ================= */}
      {isSkeletonLoading ? (
        <div className="flex flex-col gap-5">
          {/* Reserved height Hero + Overlapping Tiles skeleton */}
          <div>
            <div className={`h-[210px] w-full bg-[#D8ECEF] ${shouldReduceMotion ? '' : 'srotas-skeleton-shimmer'}`} />
            <div className="-mt-6 relative z-10 mx-3.5 grid grid-cols-3 gap-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className={`h-[104px] rounded-2xl bg-white border border-[#0C6478]/10 p-2.5 flex flex-col justify-between ${shouldReduceMotion ? '' : 'srotas-skeleton-shimmer'}`}
                >
                  <div className="w-10 h-10 rounded-xl bg-[#E4F2F4] mx-auto" />
                  <div className="h-3 w-16 rounded-full bg-[#E4F2F4] mx-auto" />
                </div>
              ))}
            </div>
          </div>
          {/* Two action cards skeleton */}
          <div className="mx-4 grid grid-cols-2 gap-3">
            <div className={`h-[132px] rounded-[22px] bg-white border border-[#0C6478]/10 ${shouldReduceMotion ? '' : 'srotas-skeleton-shimmer'}`} />
            <div className={`h-[132px] rounded-[22px] bg-white border border-[#0C6478]/10 ${shouldReduceMotion ? '' : 'srotas-skeleton-shimmer'}`} />
          </div>
          {/* Popular packages skeleton */}
          <div className="flex flex-col gap-3 px-4">
            <div className={`h-5 w-40 rounded-full bg-[#D8ECEF] ${shouldReduceMotion ? '' : 'srotas-skeleton-shimmer'}`} />
            <div className="flex gap-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className={`h-8 w-20 rounded-full bg-[#E4F2F4] ${shouldReduceMotion ? '' : 'srotas-skeleton-shimmer'}`} />
              ))}
            </div>
            <div className={`h-8 rounded-xl bg-[#DDF5EA] ${shouldReduceMotion ? '' : 'srotas-skeleton-shimmer'}`} />
            <div className="flex gap-3 overflow-hidden">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className={`shrink-0 w-[264px] h-[220px] rounded-[22px] bg-white border border-[#0C6478]/10 ${shouldReduceMotion ? '' : 'srotas-skeleton-shimmer'}`}
                />
              ))}
            </div>
          </div>
          {/* Advisor + Organs skeleton */}
          <div className={`mx-4 h-[126px] rounded-[22px] bg-[#D8ECEF] ${shouldReduceMotion ? '' : 'srotas-skeleton-shimmer'}`} />
          <div className={`mx-4 h-[140px] rounded-[22px] bg-white border border-[#0C6478]/10 ${shouldReduceMotion ? '' : 'srotas-skeleton-shimmer'}`} />
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* ================= 3. FULL-BLEED HERO CAROUSEL + 3 INTENT TILES ================= */}
          <section>
            <div className="relative">
              <div
                ref={heroRef}
                onScroll={() => {
                  const el = heroRef.current;
                  if (el && el.clientWidth > 0) {
                    const idx = Math.round(el.scrollLeft / el.clientWidth);
                    if (idx !== activeHeroSlide && idx >= 0 && idx < heroSlides.length) {
                      setActiveHeroSlide(idx);
                    }
                  }
                }}
                className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
              >
                {heroSlides.map((slide, idx) => (
                  <div
                    key={idx}
                    className="w-full shrink-0 snap-start relative h-[210px] overflow-hidden"
                    style={{
                      background:
                        idx % 2 === 0
                          ? 'linear-gradient(135deg, #0C6478 0%, #15919B 56%, #22A8AA 100%)'
                          : 'linear-gradient(135deg, #0E7083 0%, #15919B 56%, #2CB598 100%)',
                    }}
                  >
                    <div
                      className="absolute -top-10 -right-10 w-44 h-44 rounded-full opacity-20 pointer-events-none"
                      style={{ background: 'radial-gradient(circle, #80EE98, transparent 70%)' }}
                    />
                    <div className="relative z-10 h-full px-5 pt-4 pb-11 flex items-center justify-between gap-3 text-white">
                      <div className="flex-1 min-w-0 h-full flex flex-col justify-between">
                        <div className="flex flex-col gap-1">
                          {slide.chip && (
                            <span className="self-start px-2.5 py-0.5 rounded-full bg-white/18 text-[#D6F3EA] text-[10.5px] font-bold leading-tight">
                              {slide.chip}
                            </span>
                          )}
                          {slide.badgeTemplate && maxGeneralDiscountPct > 0 && (
                            <span className="self-start px-2.5 py-0.5 rounded-full bg-[#D6F3EA] text-[#167950] text-[10.5px] font-bold leading-tight">
                              {slide.badgeTemplate.replace('{pct}', String(maxGeneralDiscountPct))}
                            </span>
                          )}
                          <h2 className="text-[18px] font-extrabold font-heading leading-tight drop-shadow-xs">
                            {slide.title}
                          </h2>
                          {slide.desc && (
                            <p className="text-[12px] text-white/92 leading-snug line-clamp-2">
                              {slide.desc}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (slide.actionType === 'reportStory') {
                              openReportStory();
                            } else if (slide.actionType === 'records') {
                              onNavigateToRecords();
                            } else if (slide.actionType === 'uploadRx') {
                              openUploadPrescription();
                            } else if (slide.tab) {
                              onNavigateToCare({ type: slide.tab });
                            }
                          }}
                          className="self-start h-9 px-4 rounded-full bg-white text-[#0C6478] text-[12.5px] font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer active:scale-95 transition-transform whitespace-nowrap"
                        >
                          <span>{slide.action}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <HomeArtwork
                        imageSlot={`hero_${idx + 1}.jpg`}
                        assetKey={slide.asset}
                        icon={
                          idx === 0
                            ? 'home'
                            : idx === 1
                            ? 'shield'
                            : idx === 2
                            ? 'report'
                            : idx === 3
                            ? 'doctor'
                            : 'shield'
                        }
                        alt=""
                        variant="tile"
                        iconSize="lg"
                        gradient="rgba(255,255,255,0.14)"
                        className="w-20 h-20 rounded-[24px] border border-white/25 shrink-0"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Dots centered above overlapping intent tiles */}
              <div className="absolute bottom-8 left-0 right-0 flex items-center justify-center gap-1.5 z-10">
                {heroSlides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => scrollToHero(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      activeHeroSlide === idx ? 'w-5 bg-[#80EE98]' : 'w-1.5 bg-white/50'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* 3 Overlapping Intent Tiles */}
            <div className="-mt-6 relative z-10 mx-3.5 grid grid-cols-3 gap-2">
              {/* Tile 1: Blood Tests */}
              <motion.button
                type="button"
                whileTap={shouldReduceMotion ? undefined : CARD_TAP}
                onClick={() => pushNav({ type: 'tileLanding', tileId: 'blood' })}
                className="relative overflow-hidden bg-white rounded-2xl p-2.5 pt-3.5 border border-[#0C6478]/14 shadow-[0_6px_18px_rgba(12,100,120,0.1)] flex flex-col items-center justify-between text-center min-h-[104px] cursor-pointer"
              >
                <HomeArtwork
                  imageSlot="tile_blood.png"
                  icon="flask"
                  variant="thumb"
                  iconSize="sm"
                  className="w-11 h-11 rounded-2xl mb-1.5 shrink-0"
                />
                <span className="text-[12px] font-extrabold text-[#213A58] leading-tight font-heading">
                  {dataService.getTileName('blood', language)}
                </span>
              </motion.button>

              {/* Tile 2: Specialized Tests */}
              <motion.button
                type="button"
                whileTap={shouldReduceMotion ? undefined : CARD_TAP}
                onClick={() => pushNav({ type: 'tileLanding', tileId: 'specialized' })}
                className="relative overflow-hidden bg-white rounded-2xl p-2.5 pt-3.5 border border-[#0C6478]/14 shadow-[0_6px_18px_rgba(12,100,120,0.1)] flex flex-col items-center justify-between text-center min-h-[104px] cursor-pointer"
              >
                <HomeArtwork
                  imageSlot="tile_specialized.png"
                  icon="dna"
                  variant="thumb"
                  thumbTone="blue"
                  iconSize="sm"
                  className="w-11 h-11 rounded-2xl mb-1.5 shrink-0"
                />
                <span className="text-[12px] font-extrabold text-[#213A58] leading-tight font-heading">
                  {dataService.getTileName('specialized', language)}
                </span>
              </motion.button>

              {/* Tile 3: Full Body Checkup (real max discount ribbon) */}
              <motion.button
                type="button"
                whileTap={shouldReduceMotion ? undefined : CARD_TAP}
                onClick={() => pushNav({ type: 'tileLanding', tileId: 'fullbody' })}
                className="relative overflow-hidden bg-white rounded-2xl p-2.5 pt-3.5 border border-[#0C6478]/14 shadow-[0_6px_18px_rgba(12,100,120,0.1)] flex flex-col items-center justify-between text-center min-h-[104px] cursor-pointer"
              >
                {maxGeneralDiscountPct > 0 && (
                  <span className="absolute top-0 inset-x-0 py-0.5 bg-[#1E9E6A] text-white text-[9px] font-black tracking-wide uppercase">
                    {homeStrings.intentTiles.upToOff.replace('{pct}', String(maxGeneralDiscountPct))}
                  </span>
                )}
                <HomeArtwork
                  imageSlot="tile_fullbody.png"
                  icon="shield"
                  variant="thumb"
                  thumbTone="green"
                  iconSize="sm"
                  className="w-11 h-11 rounded-2xl mt-2 mb-1 shrink-0"
                />
                <span className="text-[12px] font-extrabold text-[#213A58] leading-tight font-heading">
                  {dataService.getTileName('fullbody', language)}
                </span>
              </motion.button>
            </div>
          </section>

          {/* ================= 3. TWO ACTION CARDS SIDE BY SIDE + 4. SLIM SCANS ROW ================= */}
          <motion.section {...(shouldReduceMotion ? {} : SECTION_REVEAL)} className="mx-3.5 flex flex-col gap-2.5">
            <div className="grid grid-cols-2 gap-3">
              {/* Book via Doctor Prescription */}
              <motion.button
                type="button"
                whileTap={shouldReduceMotion ? undefined : CARD_TAP}
                onClick={() => openUploadPrescription()}
                className="relative overflow-hidden rounded-[22px] p-3.5 border border-[#0C6478]/15 bg-gradient-to-br from-[#E2F4F6] to-[#FFFFFF] shadow-[0_4px_14px_rgba(12,100,120,0.07)] flex flex-col justify-between text-left min-h-[136px] cursor-pointer"
              >
                <div className="flex items-start justify-between gap-1.5">
                  <div className="w-10 h-10 rounded-xl bg-[#0C6478] text-white flex items-center justify-center shrink-0">
                    <FilePlus2 className="w-5 h-5" />
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-[#E8503A] text-white text-[10px] font-extrabold uppercase tracking-wide">
                    {homeStrings.rxCardBadge}
                  </span>
                </div>
                <div className="mt-2.5">
                  <h3 className="text-[13.5px] font-extrabold text-[#213A58] leading-tight font-heading">
                    {homeStrings.rxCardTitle}
                  </h3>
                  <p className="text-[11px] text-[#5B7186] mt-1 leading-snug">
                    {homeStrings.rxCardSub}
                  </p>
                </div>
              </motion.button>

              {/* Book Lab Tests @ Home -> H3 Home Collection Landing */}
              <motion.div
                role="button"
                tabIndex={0}
                whileTap={shouldReduceMotion ? undefined : CARD_TAP}
                onClick={() => pushNav({ type: 'homeCollectionLanding' })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    pushNav({ type: 'homeCollectionLanding' });
                  }
                }}
                className="relative overflow-hidden rounded-[22px] border border-[#0C6478]/15 bg-white shadow-[0_4px_14px_rgba(12,100,120,0.07)] flex flex-col justify-between text-left min-h-[136px] cursor-pointer"
              >
                <div className="p-3.5 pb-2 flex flex-col gap-2">
                  <HomeArtwork
                    assetKey="step-collector"
                    icon="home"
                    variant="thumb"
                    iconSize="sm"
                    className="w-10 h-10 rounded-xl shrink-0"
                  />
                  <h3 className="text-[13.5px] font-extrabold text-[#213A58] leading-tight font-heading">
                    {homeStrings.homeLabCardTitle}
                  </h3>
                </div>
                <div className="px-3 py-1.5 bg-[#EAF7F4] border-t border-[#DCE8EA] text-[11px] font-semibold text-[#0F5C6B]">
                  {homeStrings.homeLabCardStrip || 'Sample collected at home'}
                </div>
              </motion.div>
            </div>

            {/* 4. Slim One-Line Scans & Imaging Entry Row */}
            <motion.button
              type="button"
              whileTap={shouldReduceMotion ? undefined : CARD_TAP}
              onClick={() => pushNav({ type: 'tileLanding', tileId: 'scans' })}
              className="w-full h-12 bg-white rounded-2xl px-3.5 border border-[#0C6478]/14 shadow-[0_2px_10px_rgba(12,100,120,0.05)] flex items-center justify-between gap-2 text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <HomeArtwork
                  imageSlot="tile_scans.png"
                  icon="scan"
                  variant="thumb"
                  thumbTone="amber"
                  iconSize="sm"
                  className="w-8 h-8 rounded-lg shrink-0"
                />
                <span className="text-[13px] font-extrabold text-[#213A58] font-heading leading-snug">
                  {dataService.getTileName('scans', language)}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F3F9F9] border border-[#DCE8EA] text-[#0B3C49] text-[10.5px] font-semibold whitespace-nowrap">
                  <Building2 className="w-2.5 h-2.5 shrink-0 text-[#0F5C6B]" />
                  <span>{catStrings.atPartnerCentre}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-[#0C6478] shrink-0" />
              </div>
            </motion.button>
          </motion.section>

          {/* ================= 5. NEXT STEP TRACKER + FASTING GUIDE (HIDDEN UNLESS USER CREATED ORDER) ================= */}
          {(SHOW_SEEDED_NEXT_STEP_ON_HOME || hasUserCreatedOrder) && activeOrder && activeOrderView && (() => {
            const linkedRx = activeOrder.prescriptionId
              ? prescriptionRequests.find((r) => r.id === activeOrder.prescriptionId)
              : undefined;
            const rxStage = linkedRx ? resolveRxTrackingStage(linkedRx, activeOrder) : null;
            const rxStageText = rxStage ? getRxStageLabel(rxStage, language) : null;

            return (
            <motion.section {...(shouldReduceMotion ? {} : SECTION_REVEAL)} className="mx-3.5 flex flex-col gap-3">
              {/* Next step card */}
              <motion.div
                whileTap={shouldReduceMotion ? undefined : CARD_TAP}
                onClick={() => {
                  if (rxStage === 'report_ready') {
                    openReportStory();
                  } else if (linkedRx) {
                    pushNav({ type: 'prescriptionStatus', recordId: linkedRx.id });
                  } else {
                    onNavigateToJourneys();
                  }
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (rxStage === 'report_ready') {
                      openReportStory();
                    } else if (linkedRx) {
                      pushNav({ type: 'prescriptionStatus', recordId: linkedRx.id });
                    } else {
                      onNavigateToJourneys();
                    }
                  }
                }}
                className="bg-white rounded-[22px] p-4 border border-[#0C6478]/15 shadow-sm flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <HomeArtwork
                    assetKey="scene-sample-transit"
                    icon="transit"
                    variant="tile"
                    iconSize="sm"
                    className="w-12 h-12 rounded-2xl shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-[#1E9E6A]/12 text-[#1E9E6A]">
                        {rxStageText || homeStrings.nextStepTitle}
                      </span>
                      <span className="text-[11.5px] text-[#5B7186] font-mono">
                        {linkedRx ? linkedRx.id : activeOrder.id}
                      </span>
                    </div>
                    <h3 className="text-[13.5px] font-extrabold text-[#213A58] font-heading mt-0.5 leading-snug">
                      {activeOrderView.isLab
                        ? activeOrderView.headline
                        : homeStrings.collectorArrivesSlot.replace(
                            '{slot}',
                            activeOrder.slot || '07:00-08:00'
                          )}
                    </h3>
                    <p className="text-[12px] text-[#5B7186] leading-snug">
                      {activeOrderView.isLab
                        ? `${activeOrderView.centreName} • ${activeOrder.patient}`
                        : `${cleanHomeLabel(activeOrder.collector?.name || 'Imran')} • ${activeOrder.patient}`}
                    </p>
                  </div>
                </div>
                <span className="flex items-center gap-0.5 text-[12.5px] font-extrabold text-[#0C6478] shrink-0">
                  {homeStrings.track}
                  <ChevronRight className="w-4 h-4" />
                </span>
              </motion.div>

              {/* Fasting Guide Card */}
              <div className="bg-[#EAF6F6] rounded-[22px] p-4 border border-[#0C6478]/15 flex items-start gap-3">
                <HomeArtwork
                  assetKey="scene-fasting"
                  icon="fasting"
                  variant="tile"
                  iconSize="sm"
                  className="w-12 h-12 rounded-2xl shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[13.5px] font-extrabold text-[#0C6478] font-heading">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>{homeStrings.fastingTitle}</span>
                  </div>
                  <p className="text-[12.5px] text-[#213A58] mt-1 leading-snug">
                    {homeStrings.fastingDetail}
                  </p>
                </div>
              </div>
            </motion.section>
            );
          })()}

          {/* ================= UPCOMING CLINIC VISIT WITHIN 48H ================= */}
          {(() => {
            void appointments;
            const nowMs = Date.now();
            const upcoming48h = srotasServices.repositories.appointments
              .getAll()
              .filter((r) => {
                if (
                  r.lifecycleState === 'completed' ||
                  r.lifecycleState === 'cancelled' ||
                  r.lifecycleState === 'no_show'
                ) {
                  return false;
                }
                const ts = getAppointmentTimestampMs(r);
                if (ts === null) return false;
                const diffMs = ts - nowMs;
                return diffMs >= -15 * 60 * 1000 && diffMs <= 48 * 3600 * 1000;
              })
              .sort((a, b) => {
                const aMs = getAppointmentTimestampMs(a) ?? Number.MAX_SAFE_INTEGER;
                const bMs = getAppointmentTimestampMs(b) ?? Number.MAX_SAFE_INTEGER;
                return aMs - bMs;
              });
            const next48h = upcoming48h[0];
            if (!next48h) return null;
            const { dateLabel, timeLabel } = splitVisitDateAndTime(
              next48h.slot,
              next48h.date
            );
            const showStillComing = shouldShowStillComingPrompt(next48h, nowMs);

            return (
              <section className="mx-3.5 flex flex-col gap-2.5">
                {next48h.clinicDelayMinutes !== undefined &&
                  next48h.clinicDelayMinutes > 0 && (
                    <div className="rounded-[16px] px-3.5 py-2.5 bg-white border border-[#A86A0A]/40 text-[#A86A0A] text-[12.5px] font-semibold flex items-center gap-2">
                      <span>
                        {language === 'hi'
                          ? `${next48h.doctorName} लगभग ${next48h.clinicDelayMinutes} मिनट देरी से चल रहे हैं`
                          : `The doctor is running about ${next48h.clinicDelayMinutes} minutes late`}
                      </span>
                    </div>
                  )}
                {showStillComing && <StillComingCard appointment={next48h} />}
                <VisitPass
                  appointmentId={next48h.id}
                  checkInToken={next48h.checkInToken}
                  doctorName={next48h.doctorName}
                  specialty={next48h.specialty}
                  clinicName={next48h.clinic}
                  dateLabel={dateLabel}
                  timeLabel={timeLabel}
                  patientName={next48h.patientName}
                  language={language}
                  onClick={() =>
                    pushNav({ type: 'doctorVisitDetail', appointmentId: next48h.id })
                  }
                />
              </section>
            );
          })()}

          {/* ================= 6. POPULAR PACKAGES ================= */}
          {packageFilterChips.length > 0 && (
            <motion.section {...(shouldReduceMotion ? {} : SECTION_REVEAL)} className="flex flex-col gap-3">
              {/* Header */}
              <div className="mx-4 flex items-center justify-between gap-3">
                <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                  {homeStrings.popularPackagesTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigateToCare({ type: 'packages' })}
                  className="text-[13px] font-semibold text-[#0F5C6B] flex items-center gap-0.5 shrink-0 cursor-pointer"
                >
                  <span>{strings.common.seeAll}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Filter Chips (>= 2 matching packages only) */}
              <div className="flex gap-2 overflow-x-auto px-4 no-scrollbar">
                {packageFilterChips.map((chip) => {
                  const isActive = chip.id === selectedPkgFilter;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setSelectedPkgFilter(chip.id)}
                      className={`h-9 px-4 rounded-full text-[12.5px] font-bold whitespace-nowrap transition-colors shrink-0 cursor-pointer border ${
                        isActive
                          ? 'bg-[#0C6478] text-white border-[#0C6478] shadow-2xs'
                          : 'bg-white text-[#213A58] border-[#0C6478]/15 hover:border-[#0C6478]/40'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>

              {/* Green Max Discount Strip using meta.promo.maxRealPackageDiscountPct */}
              {maxGeneralDiscountPct > 0 && (
                <div className="mx-4 px-3.5 py-2 rounded-xl bg-[#E4F7EE] border border-[#1E9E6A]/20 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#1E9E6A] shrink-0" />
                  <span className="text-[12px] font-extrabold text-[#167950]">
                    {homeStrings.upToSavingsStrip.replace('{pct}', String(maxGeneralDiscountPct))}
                  </span>
                </div>
              )}

              {/* Horizontal Package Cards (Healthians layout) */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedPkgFilter}
                  initial={shouldReduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
                  className="flex items-start gap-3 overflow-x-auto px-4 pb-1 no-scrollbar snap-x"
                >
                  {activePackageList.slice(0, 12).map((pkg) => (
                    <PackageCatalogueCard
                      key={pkg.id}
                      pkg={pkg}
                      layout="carousel"
                      onOpen={openPackage}
                    />
                  ))}
                </motion.div>
              </AnimatePresence>
            </motion.section>
          )}

          {/* ================= 7. ADVISOR BANNER ================= */}
          <motion.section {...(shouldReduceMotion ? {} : SECTION_REVEAL)} className="mx-3.5">
            <div
              className="rounded-[22px] p-4 text-white shadow-sm relative overflow-hidden"
              style={{
                background: 'linear-gradient(140deg, #0E586B 0%, #0C6478 58%, #15919B 100%)',
              }}
            >
              <div className="relative z-10 flex flex-col gap-3">
                <div>
                  <h2 className="text-[15.5px] font-extrabold font-heading leading-snug">
                    {homeStrings.advisorBannerTitle}
                  </h2>
                  <p className="text-[12px] text-white/90 mt-1 leading-snug">
                    {homeStrings.advisorBannerSub}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => openHelp({ context: homeStrings.advisorBannerTitle, preselected: 'call' })}
                    className="h-11 rounded-xl bg-white text-[#0C6478] font-extrabold text-[12.5px] flex items-center justify-center gap-1.5 shadow-xs cursor-pointer active:scale-[0.98] transition-transform"
                  >
                    <Phone className="w-4 h-4 shrink-0" />
                    <span>{homeStrings.callNow}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => pushNav({ type: 'callbackPage' })}
                    className="h-11 rounded-xl bg-[#1E9E6A] text-white font-extrabold text-[12.5px] flex items-center justify-center gap-1.5 shadow-xs cursor-pointer active:scale-[0.98] transition-transform"
                  >
                    <PhoneCall className="w-4 h-4 shrink-0" />
                    <span>{homeStrings.requestCall || homeStrings.callToBookCallbackBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.section>

          {/* ================= 8. PROMO CAROUSEL ================= */}
          <motion.section {...(shouldReduceMotion ? {} : SECTION_REVEAL)} className="flex flex-col gap-2.5">
            <div
              ref={promoRef}
              onScroll={() => {
                const el = promoRef.current;
                if (el && el.clientWidth > 0) {
                  const idx = Math.round(el.scrollLeft / el.clientWidth);
                  if (idx !== activePromoSlide && idx >= 0 && idx < promoSlides.length) {
                    setActivePromoSlide(idx);
                  }
                }
              }}
              className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar px-3.5 gap-3"
            >
              {promoSlides.map((promo, idx) => (
                <div
                  key={idx}
                  onClick={() =>
                    onNavigateToCare({
                      type: promo.targetTab,
                      categoryOrConcern: promo.concern,
                    })
                  }
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onNavigateToCare({
                        type: promo.targetTab,
                        categoryOrConcern: promo.concern,
                      });
                    }
                  }}
                  className="snap-start shrink-0 w-full rounded-[22px] overflow-hidden relative min-h-[146px] p-4.5 text-white flex flex-col justify-between cursor-pointer shadow-sm"
                >
                  <HomeArtwork
                    assetKey={promo.asset}
                    icon={idx === 0 ? 'home' : idx === 1 ? 'shield' : idx === 2 ? 'clock' : 'doctor'}
                    variant="card"
                    iconSize="lg"
                    gradient={
                      idx % 2 === 0
                        ? 'linear-gradient(135deg, #0C6478 0%, #15919B 100%)'
                        : 'linear-gradient(135deg, #0F7E8D 0%, #1A5C70 100%)'
                    }
                    className="absolute inset-0 w-full h-full"
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(95deg, rgba(12,78,94,0.8) 0%, rgba(12,100,120,0.42) 65%, rgba(12,100,120,0.08) 100%)',
                    }}
                  />
                  <div className="relative z-10 max-w-[270px]">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/18 text-[#80EE98] text-[10.5px] font-extrabold uppercase tracking-wider mb-1.5">
                      {promo.badge}
                    </span>
                    <h3 className="text-[16px] font-extrabold font-heading leading-snug">
                      {promo.title.replace('{pct}', String(maxGeneralDiscountPct))}
                    </h3>
                    <p className="text-[12px] text-white/92 mt-1 leading-snug">
                      {promo.desc}
                    </p>
                  </div>
                  <span className="relative z-10 mt-2.5 inline-flex items-center gap-1 text-[12px] font-extrabold text-[#CCF4EF]">
                    {promo.cta}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-center gap-1.5">
              {promoSlides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Promo ${idx + 1}`}
                  onClick={() => scrollToPromo(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    activePromoSlide === idx ? 'w-5 bg-[#0C6478]' : 'w-1.5 bg-[#0C6478]/25'
                  }`}
                />
              ))}
            </div>
          </motion.section>

          {/* ================= 9. SHOP BY HEALTH CONCERN (tall 3:4 cards, See all) ================= */}
          {concernSection && concernSection.liveDestinations.length > 0 && (
            <motion.section {...(shouldReduceMotion ? {} : SECTION_REVEAL)} className="flex flex-col gap-3">
              <div className="mx-4 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                    {dataService.getHomeSectionTitle(concernSection.axis, concernSection.title, language)}
                  </h2>
                  {homeStrings.shopByConcernSub && (
                    <p className="text-[13px] text-[#5B7480] mt-0.5 truncate">{homeStrings.shopByConcernSub}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => pushNav({ type: 'allConcerns' })}
                  className="text-[13px] font-semibold text-[#0F5C6B] flex items-center gap-0.5 shrink-0 cursor-pointer"
                >
                  <span>{strings.common.seeAll}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-start gap-3 overflow-x-auto px-4 pb-1 no-scrollbar snap-x">
                {concernSection.liveDestinations.slice(0, 8).map((dest) => (
                  <ConcernDestinationCard
                    key={dest.slug}
                    dest={dest}
                    layout="carousel"
                    onOpen={(d) =>
                      d.slug === 'allergy'
                        ? pushNav({ type: 'allergyLanding' })
                        : pushNav({ type: 'destination', axis: concernSection.axis, slug: d.slug })
                    }
                  />
                ))}
              </div>
            </motion.section>
          )}

          {/* ================= 10. CARE PLANS THAT MATCH YOU (2x2 grid) ================= */}
          {carePlansSection && carePlansSection.liveDestinations.length > 0 && (
            <motion.section {...(shouldReduceMotion ? {} : SECTION_REVEAL)} className="mx-3.5 flex flex-col gap-3">
              <div className="min-w-0">
                <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                  {dataService.getHomeSectionTitle(carePlansSection.axis, carePlansSection.title, language)}
                </h2>
                <p className="text-[13px] text-[#5B7480] mt-0.5 truncate">{homeStrings.carePlansSub}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {carePlansSection.liveDestinations.map((dest) => (
                  <CarePlanDestinationCard
                    key={dest.slug}
                    dest={dest}
                    onOpen={(d) =>
                      pushNav({ type: 'destination', axis: carePlansSection.axis, slug: d.slug })
                    }
                  />
                ))}
              </div>
            </motion.section>
          )}

          {/* ================= 11. BOOK TESTS BY ORGAN ================= */}
          {organSection && organSection.liveDestinations.length > 0 && (
            <motion.section {...(shouldReduceMotion ? {} : SECTION_REVEAL)} className="flex flex-col gap-3">
              <div className="mx-4 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                    {dataService.getHomeSectionTitle(organSection.axis, organSection.title, language)}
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
                    onOpen={(d) =>
                      pushNav({ type: 'destination', axis: organSection.axis, slug: d.slug })
                    }
                  />
                ))}
              </div>
            </motion.section>
          )}

          {/* ================= 11b. FOOD INTOLERANCE (AFTER ORGAN) ================= */}
          {foodIntoleranceSection &&
            foodIntoleranceSection.liveDestinations.length >=
              (foodIntoleranceSection.minLiveDestinations || 1) && (
              <motion.section {...(shouldReduceMotion ? {} : SECTION_REVEAL)} className="mx-4 flex flex-col gap-3">
                <div className="min-w-0">
                  <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                    {dataService.getHomeSectionTitle(
                      foodIntoleranceSection.axis,
                      foodIntoleranceSection.title,
                      language
                    )}
                  </h2>
                  {dataService.getHomeSectionSubtitle(foodIntoleranceSection.axis, language) && (
                    <p className="text-[13px] text-[#5B7480] mt-0.5 truncate">
                      {dataService.getHomeSectionSubtitle(foodIntoleranceSection.axis, language)}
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
              </motion.section>
            )}

          {/* ================= 12. SEASONAL HEALTH ALERT (CURRENT SEASON ONLY, PACKAGE CARDS) ================= */}
          {activeSeasons.map((seasonDest) => {
            const { rowTitle, accentWord } = dataService.getSeasonRowHeading(seasonDest, language);
            const parts = accentWord ? rowTitle.split(accentWord) : [rowTitle];
            const subtitle = language === 'hi' ? homeStrings.seasonalSub : seasonDest.intro;
            return (
              <motion.section
                key={seasonDest.slug}
                {...(shouldReduceMotion ? {} : SECTION_REVEAL)}
                className="flex flex-col gap-3"
              >
                <div className="mx-4 flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                      {parts.length > 1 ? (
                        <>
                          {parts[0]}
                          <span className="text-[#E8503A]">{accentWord}</span>
                          {parts.slice(1).join(accentWord)}
                        </>
                      ) : (
                        rowTitle
                      )}
                    </h2>
                    <p className="text-[13px] text-[#5B7480] mt-0.5 truncate">{subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => pushNav({ type: 'campaignPage', slug: seasonDest.slug })}
                    className="text-[13px] font-semibold text-[#0F5C6B] flex items-center gap-0.5 shrink-0 cursor-pointer"
                  >
                    <span>{strings.common.seeAll}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-start gap-3 overflow-x-auto px-4 pb-1 no-scrollbar snap-x">
                  {seasonDest.livePackages.map((pkg) => (
                    <SeasonPackageCard key={pkg.id} pkg={pkg} onOpen={openPackage} />
                  ))}
                </div>
              </motion.section>
            );
          })}

          {/* ================= 13. LIFESTYLE CONCERNS (tall 3:4 cards, NO price) ================= */}
          {lifestyleSection && lifestyleSection.liveDestinations.length > 0 && (
            <motion.section {...(shouldReduceMotion ? {} : SECTION_REVEAL)} className="flex flex-col gap-3">
              <div className="mx-4 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                    {dataService.getHomeSectionTitle(lifestyleSection.axis, lifestyleSection.title, language)}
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
                    onOpen={(d) =>
                      pushNav({ type: 'destination', axis: lifestyleSection.axis, slug: d.slug })
                    }
                  />
                ))}
              </div>
            </motion.section>
          )}

          {/* ================= 13b. ALLERGY TESTS (AFTER LIFESTYLE CONCERNS, NO SEE ALL) ================= */}
          {allergySection &&
            allergySection.liveDestinations.length >=
              (allergySection.minLiveDestinations || 1) && (
              <motion.section {...(shouldReduceMotion ? {} : SECTION_REVEAL)} className="flex flex-col gap-3">
                <div className="mx-4">
                  <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                    {dataService.getHomeSectionTitle(
                      allergySection.axis,
                      allergySection.title,
                      language
                    )}
                  </h2>
                </div>

                <div className="flex items-start gap-3 overflow-x-auto px-4 pb-1 no-scrollbar snap-x">
                  {allergySection.liveDestinations.map((dest: ResolvedDestination) => (
                    <AllergyDestinationCard
                      key={dest.slug}
                      dest={dest}
                      layout="carousel"
                      onOpen={(d) => {
                        if (d.opens === 'destinationPage' || d.liveTestIds.length > 1) {
                          pushNav({ type: 'destination', axis: d.axis, slug: d.slug });
                        } else if (d.liveTestIds[0]) {
                          pushNav({ type: 'testDetail', id: d.liveTestIds[0] });
                        }
                      }}
                    />
                  ))}
                </div>
              </motion.section>
            )}

          {/* ================= 14. PACKAGES BY GENDER & AGE (ONE heading + For Men / For Women sub-rows) ================= */}
          {((maleAgeSection && maleAgeSection.liveDestinations.length > 0) ||
            (femaleAgeSection && femaleAgeSection.liveDestinations.length > 0)) && (
            <motion.section {...(shouldReduceMotion ? {} : SECTION_REVEAL)} className="flex flex-col gap-3">
              <div className="mx-4">
                <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                  {catStrings.packagesByGenderAge}
                </h2>
              </div>

              {maleAgeSection && maleAgeSection.liveDestinations.length > 0 && (
                <div className="flex flex-col gap-2">
                  <h3 className="mx-4 text-[13px] font-extrabold text-[#1D4ED8] font-heading">
                    {dataService.getGenderAgeRowLabel(maleAgeSection, language)}
                  </h3>
                  <div className="flex items-start gap-2.5 overflow-x-auto px-4 pb-1 no-scrollbar snap-x">
                    {maleAgeSection.liveDestinations.map((dest) => (
                      <AgeDestinationCard
                        key={dest.slug}
                        dest={dest}
                        variant="male"
                        onOpen={(d) =>
                          pushNav({ type: 'destination', axis: maleAgeSection.axis, slug: d.slug })
                        }
                      />
                    ))}
                  </div>
                </div>
              )}

              {femaleAgeSection && femaleAgeSection.liveDestinations.length > 0 && (
                <div className="flex flex-col gap-2">
                  <h3 className="mx-4 text-[13px] font-extrabold text-[#BE185D] font-heading">
                    {dataService.getGenderAgeRowLabel(femaleAgeSection, language)}
                  </h3>
                  <div className="flex items-start gap-2.5 overflow-x-auto px-4 pb-1 no-scrollbar snap-x">
                    {femaleAgeSection.liveDestinations.map((dest) => (
                      <AgeDestinationCard
                        key={dest.slug}
                        dest={dest}
                        variant="female"
                        onOpen={(d) =>
                          pushNav({ type: 'destination', axis: femaleAgeSection.axis, slug: d.slug })
                        }
                      />
                    ))}
                  </div>
                </div>
              )}
            </motion.section>
          )}

          {/* ================= 15. MAKE YOUR OWN PACKAGE ================= */}
          <motion.section {...(shouldReduceMotion ? {} : SECTION_REVEAL)} className="mx-3.5">
            <div className="rounded-[22px] p-4 bg-gradient-to-r from-[#EAF6F6] to-[#FFFFFF] border border-[#0C6478]/18 shadow-2xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-12 h-12 rounded-2xl bg-[#0C6478] text-white flex items-center justify-center shrink-0">
                  <TestTube2 className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-[14.5px] font-extrabold text-[#213A58] font-heading leading-snug">
                    {homeStrings.makeOwnPkgTitle}
                  </h2>
                  <p className="text-[12px] text-[#5B7186] mt-0.5 leading-snug">
                    {homeStrings.makeOwnPkgSub}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => pushNav({ type: 'makeYourOwnPackage' })}
                className="h-10 px-4 rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white text-[12px] font-extrabold shrink-0 cursor-pointer active:scale-95 transition-transform"
              >
                {homeStrings.makeOwnPkgCta}
              </button>
            </div>
          </motion.section>

          {/* ================= 16. WHY TRUST SROTAS + HOW COLLECTION WORKS ================= */}
          <motion.section {...(shouldReduceMotion ? {} : SECTION_REVEAL)} className="mx-3.5 flex flex-col gap-5">
            <div className="bg-white rounded-[20px] p-3.5 border border-[#DCE8EA] shadow-[var(--shadow-e1)] grid grid-cols-3 gap-2">
              {(homeStrings.trustClaims || []).slice(0, 3).map((claim: { title: string; desc?: string }, idx: number) => {
                const IconComp = trustIcons[idx % trustIcons.length];
                return (
                  <div
                    key={idx}
                    className="flex flex-col items-center text-center gap-1.5 px-1"
                  >
                    <div className="w-8 h-8 rounded-xl bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                      <IconComp className="w-4 h-4" strokeWidth={1.9} />
                    </div>
                    <h3 className="text-[12px] font-semibold text-[#0B2B33] leading-snug">
                      {claim.title}
                    </h3>
                  </div>
                );
              })}
            </div>

            <div className="bg-white rounded-[22px] p-4 border border-[#0C6478]/12 shadow-[0_2px_12px_rgba(12,100,120,0.05)] flex flex-col gap-3.5">
              <div>
                <h2 className="text-[16px] font-extrabold text-[#213A58] font-heading">
                  {homeStrings.howCollectionTitle}
                </h2>
                <p className="text-[12px] text-[#5B7186]">{homeStrings.howCollectionSub}</p>
              </div>

              <div className="flex flex-col">
                {(homeStrings.collectionSteps || []).map(
                  (step: { title: string; desc: string }, idx: number, arr: unknown[]) => {
                    const isLast = idx === arr.length - 1;
                    const stepIcons = [FlaskConical, UserCheck, Microscope, FileText];
                    const StepIcon = stepIcons[idx % stepIcons.length];
                    return (
                      <div key={idx} className="flex items-stretch gap-3">
                        <div className="flex flex-col items-center">
                          <div className="w-10 h-10 rounded-full bg-[#EAF6F6] border border-[#0C6478]/20 text-[#0C6478] flex items-center justify-center shrink-0">
                            <StepIcon className="w-4.5 h-4.5" strokeWidth={1.9} />
                          </div>
                          {!isLast && (
                            <div className="w-0.5 flex-1 min-h-[24px] my-1 border-l-2 border-dotted border-[#0C6478]/35" />
                          )}
                        </div>
                        <div className={`${isLast ? 'pb-0.5' : 'pb-4'} pt-1 flex-1 min-w-0`}>
                          <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#15919B]">
                            {homeStrings.stepPrefix.replace('{n}', String(idx + 1))}
                          </span>
                          <h3 className="text-[13.5px] font-extrabold text-[#213A58] font-heading leading-snug">
                            {step.title}
                          </h3>
                          <p className="text-[12px] text-[#5B7186] mt-0.5 leading-snug">
                            {step.desc}
                          </p>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          </motion.section>

          {/* ================= 17. REPORT STORY + BEHIND YOUR REPORT ================= */}
          <motion.section {...(shouldReduceMotion ? {} : SECTION_REVEAL)} className="mx-3.5 flex flex-col gap-5">
            <div
              className="relative overflow-hidden rounded-[22px] p-4.5 text-white shadow-sm min-h-[158px] flex flex-col justify-between"
              style={{
                background: 'linear-gradient(140deg, #0C6478 0%, #15919B 65%, #1D7E91 100%)',
              }}
            >
              <HomeArtwork
                assetKey="hero-understand-reports"
                icon="report"
                variant="card"
                iconSize="lg"
                gradient="linear-gradient(140deg, #0C6478 0%, #15919B 65%, #1D7E91 100%)"
                className="absolute inset-0 w-full h-full"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(95deg, rgba(12,78,94,0.8) 0%, rgba(12,100,120,0.45) 62%, rgba(12,100,120,0.12) 100%)',
                }}
              />

              <div className="relative z-10 max-w-[260px]">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/18 text-[#80EE98] text-[10.5px] font-extrabold uppercase tracking-wider mb-1.5">
                  {homeStrings.reportStoryBadge}
                </span>
                <h2 className="text-[19px] font-extrabold font-heading leading-tight">
                  {homeStrings.reportStoryTitle}
                </h2>
                <p className="text-[12.5px] text-white/92 mt-1 leading-snug">
                  {homeStrings.reportStorySubtitle}
                </p>
              </div>

              <div className="relative z-10 pt-3">
                <button
                  type="button"
                  onClick={openReportStory}
                  className="h-10 px-4.5 rounded-full bg-white text-[#0C6478] text-[12.5px] font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer active:scale-95 transition-transform"
                >
                  <span>{homeStrings.discover}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div>
                <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
                  {homeStrings.behindReportTitle}
                </h3>
                <p className="text-[12px] text-[#5B7186]">{homeStrings.behindReportSub}</p>
              </div>

              <div className="flex items-start gap-3 overflow-x-auto pb-1 no-scrollbar snap-x">
                {[
                  {
                    id: 'transit',
                    asset: 'scene-sample-transit',
                    icon: 'transit' as HomeVisualIconName,
                    title: strings.showcase?.sceneTransit || homeStrings.collectionSteps[1]?.title,
                    desc: strings.showcase?.sceneTransitDesc || homeStrings.collectionSteps[1]?.desc,
                  },
                  {
                    id: 'processing',
                    asset: 'scene-lab-processing',
                    icon: 'lab' as HomeVisualIconName,
                    title: strings.showcase?.sceneProcessing || homeStrings.collectionSteps[2]?.title,
                    desc: strings.showcase?.sceneProcessingDesc || homeStrings.collectionSteps[2]?.desc,
                  },
                  {
                    id: 'ready',
                    asset: 'scene-report-ready',
                    icon: 'report' as HomeVisualIconName,
                    title: strings.showcase?.sceneReady || homeStrings.collectionSteps[3]?.title,
                    desc: strings.showcase?.sceneReadyDesc || homeStrings.collectionSteps[3]?.desc,
                  },
                ].map((scene, idx) => (
                  <motion.button
                    key={scene.id}
                    type="button"
                    whileTap={shouldReduceMotion ? undefined : CARD_TAP}
                    onClick={openReportStory}
                    className="snap-start shrink-0 w-[238px] aspect-[4/3] rounded-[20px] overflow-hidden relative flex flex-col justify-end p-3 text-left shadow-sm border border-[#0C6478]/15 cursor-pointer"
                  >
                    <HomeArtwork
                      assetKey={scene.asset}
                      icon={scene.icon}
                      variant="card"
                      iconSize="lg"
                      gradient="linear-gradient(145deg, #0C6478 0%, #15919B 58%, #1D7E91 100%)"
                      className="absolute inset-0 w-full h-full"
                    />
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(to top, rgba(12,68,84,0.82) 0%, rgba(12,100,120,0.32) 55%, rgba(12,100,120,0.0) 100%)',
                      }}
                    />
                    <div className="relative z-10 p-2.5 rounded-xl bg-white/16 backdrop-blur-md border border-white/25 text-white">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#80EE98]">
                        {homeStrings.stagePrefix.replace('{n}', String(idx + 1))}
                      </span>
                      <h4 className="text-[13px] font-extrabold font-heading leading-tight mt-0.5">
                        {scene.title}
                      </h4>
                      <p className="text-[11px] text-white/92 mt-0.5 leading-snug">
                        {scene.desc}
                      </p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.section>

          {/* ================= 18. REFER & EARN ================= */}
          <motion.section {...(shouldReduceMotion ? {} : SECTION_REVEAL)} className="mx-3.5">
            <div className="rounded-[22px] p-4 bg-white border border-[#0C6478]/14 shadow-[0_3px_14px_rgba(12,100,120,0.06)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <HomeArtwork
                  icon="gift"
                  variant="tile"
                  iconSize="sm"
                  gradient="linear-gradient(145deg, #1E9E6A 0%, #0C6478 100%)"
                  className="w-12 h-12 rounded-2xl shrink-0"
                />
                <div className="min-w-0">
                  <h2 className="text-[14.5px] font-extrabold text-[#213A58] font-heading leading-snug">
                    {homeStrings.referEarnTitle}
                  </h2>
                  <p className="text-[12px] text-[#5B7186] mt-0.5 leading-snug">
                    {homeStrings.referEarnSub}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openShare()}
                className="h-10 px-3.5 rounded-full bg-[#EAF6F6] hover:bg-[#0C6478] text-[#0C6478] hover:text-white text-[12px] font-extrabold shrink-0 transition-colors cursor-pointer"
              >
                {homeStrings.referEarnCta}
              </button>
            </div>
          </motion.section>

          {/* ================= 18. CONSULT SPECIALISTS IN CLINIC ================= */}
          {allDoctors.length >= 3 && (
            <motion.section {...(shouldReduceMotion ? {} : SECTION_REVEAL)} className="flex flex-col gap-3">
              <div className="mx-4 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                    {homeStrings.doctorsTitle}
                  </h2>
                  <p className="text-[13px] text-[#5B7480] mt-0.5 truncate">{homeStrings.doctorsSub}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateToCare({ type: 'doctors' })}
                  className="text-[13px] font-semibold text-[#0F5C6B] flex items-center gap-0.5 shrink-0 cursor-pointer"
                >
                  <span>{strings.common.seeAll}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-start gap-3 overflow-x-auto px-4 pb-1 no-scrollbar snap-x">
                {allDoctors.slice(0, 6).map((doc: DoctorItem) => {
                  const cleanDocName = cleanHomeLabel(doc.name);
                  const fallbackInitials = cleanDocName
                    .replace(/^Dr\.?\s+/i, '')
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((w) => w[0] || '')
                    .join('')
                    .toUpperCase();
                  return (
                    <motion.div
                      key={doc.id}
                      whileTap={shouldReduceMotion ? undefined : CARD_TAP}
                      onClick={() => pushNav({ type: 'doctorProfile', id: doc.id })}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          pushNav({ type: 'doctorProfile', id: doc.id });
                        }
                      }}
                      className="snap-start shrink-0 w-[256px] bg-white rounded-[22px] p-3.5 border border-[#0C6478]/12 shadow-[0_3px_14px_rgba(12,100,120,0.06)] flex flex-col justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-12 h-12 rounded-2xl flex items-center justify-center font-heading font-bold text-[15px] shrink-0 border border-black/5"
                          style={{
                            backgroundColor: doc.avatarBg || '#DDF3F0',
                            color: doc.avatarText || '#0F6B72',
                          }}
                          aria-hidden="true"
                        >
                          {doc.initials || fallbackInitials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-[14px] font-extrabold text-[#213A58] font-heading leading-snug">
                            {cleanDocName}
                          </h3>
                          <p className="text-[12px] font-bold text-[#0C6478] leading-snug">
                            {dataService.getSpecialtyName(doc.specialty, language)}
                          </p>
                          <p className="text-[11px] text-[#5B7186] leading-snug">{doc.clinic}</p>
                        </div>
                      </div>

                      <div className="px-2.5 py-1.5 rounded-xl bg-[#F4FAFA] border border-[#0C6478]/10 flex items-center justify-between gap-2 text-[11px] text-[#5B7186]">
                        <span className="leading-snug">
                          {homeStrings.metroPrefix.replace('{metro}', doc.metro)}
                        </span>
                        <span className="shrink-0 font-bold text-[#213A58]">
                          {homeStrings.yrsExp.replace('{n}', String(doc.experience_years))}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                        <div>
                          <span className="text-[10px] text-[#5B7186] block leading-none">
                            {homeStrings.consultationFee || (language === 'hi' ? 'परामर्श शुल्क' : 'Consultation fee')}
                          </span>
                          <span className="text-[16px] font-black text-[#213A58] tabular-nums font-heading">
                            {formatPrice(doc.fee)}
                          </span>
                        </div>
                        <span className="h-9 px-3.5 rounded-full bg-[#EAF6F6] text-[#0C6478] text-[12px] font-extrabold inline-flex items-center">
                          {homeStrings.viewProfile}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.section>
          )}

          {/* Section 19 (Partner labs) HIDDEN: only 2 labs in demo data (< 3 required) */}
          {/* Section 20 (Articles & Health videos) HIDDEN: 0 items in repo (< 3 required) */}

          {/* ================= 21. LAST VIEWED TESTS (HIDDEN UNTIL USER VIEWS AN ITEM) ================= */}
          {lastViewedResolved.length > 0 && (
            <motion.section {...(shouldReduceMotion ? {} : SECTION_REVEAL)} className="flex flex-col gap-3">
              <div className="mx-4 min-w-0">
                <h2 className="text-[20px] font-semibold text-[#0B2B33] font-heading leading-tight">
                  {homeStrings.lastViewedTitle}
                </h2>
                <p className="text-[13px] text-[#5B7480] mt-0.5 truncate">{homeStrings.lastViewedSub}</p>
              </div>

              <div className="flex items-start gap-3 overflow-x-auto px-4 pb-1 no-scrollbar snap-x">
                {lastViewedResolved.map((entry) => {
                  const isPkg = entry.kind === 'package';
                  const title = isPkg
                    ? dataService.getPackageName(entry.item, language)
                    : dataService.getTestName(entry.item, language);
                  const price = entry.item.price;
                  return (
                    <motion.button
                      key={`${entry.kind}-${entry.item.id}`}
                      type="button"
                      whileTap={shouldReduceMotion ? undefined : CARD_TAP}
                      onClick={() => {
                        if (isPkg) {
                          openPackage(entry.item);
                        } else if (onOpenTestDetail) {
                          onOpenTestDetail(entry.item);
                        } else {
                          pushNav({ type: 'testDetail', id: entry.item.id });
                        }
                      }}
                      className="snap-start self-start shrink-0 w-[82%] max-w-[260px] h-auto bg-white rounded-[20px] p-3 border border-[#0C6478]/12 shadow-2xs flex flex-col justify-between gap-1.5 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-7 h-7 rounded-xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
                          {isPkg ? <Activity className="w-4 h-4" /> : <FlaskConical className="w-4 h-4" />}
                        </div>
                        <span className="text-[11px] font-bold text-[#0C6478] leading-snug">
                          {isPkg
                            ? dataService.getPackageHeadlineLabel(entry.item, language)
                            : dataService.getCategoryName(entry.item.category, language)}
                        </span>
                      </div>
                      <h3 className="text-[13px] font-extrabold text-[#213A58] font-heading leading-snug break-normal [overflow-wrap:break-word]">
                        {title}
                      </h3>
                      <span className="text-[14.5px] font-black text-[#0C6478] tabular-nums font-heading">
                        {formatPrice(price)}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.section>
          )}

          {/* ================= 22. FOOTER ================= */}
          <footer className="mx-4 pt-3 pb-4 flex flex-col gap-3.5 text-center">
            <div className="flex flex-col items-center gap-1.5">
              <div className="flex items-center gap-2">
                <Logo variant="mark" size={28} />
                <span className="text-[16px] font-black text-[#213A58] font-heading">
                  {language === 'hi' ? homeStrings.footerName || brand.nameHi : homeStrings.footerName || brand.name}
                </span>
              </div>
              <p className="text-[12px] text-[#5B7186] max-w-[300px] mx-auto leading-snug">
                {language === 'hi' ? homeStrings.footerSub || brand.descriptorHi : homeStrings.footerSub || brand.descriptor}
              </p>
              <span className="text-[13px] font-extrabold text-[#0C6478] font-heading">
                {language === 'hi' ? homeStrings.footerTagline || brand.taglineHi : homeStrings.footerTagline || brand.tagline}
              </span>
            </div>

            <p className="text-[11.5px] text-[#5B7480] leading-relaxed px-2">
              {homeStrings.footerDisclaimer}
            </p>
            <p className="text-[11.5px] text-[#5B7480] leading-snug px-2">
              {homeStrings.homeFooterFreeCollection}
            </p>

            <div className="flex items-center justify-center flex-wrap gap-x-2.5 gap-y-1.5 text-[12px] font-bold text-[#0C6478]">
              <button
                type="button"
                onClick={() => pushNav({ type: 'aboutBrand' })}
                className="hover:underline font-extrabold cursor-pointer"
              >
                {homeStrings.footerAbout}
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => onNavigateToCare({ type: 'tests' })}
                className="hover:underline cursor-pointer"
              >
                {homeStrings.footerTests}
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => onNavigateToCare({ type: 'packages' })}
                className="hover:underline cursor-pointer"
              >
                {homeStrings.footerPackages}
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => onNavigateToCare({ type: 'doctors' })}
                className="hover:underline cursor-pointer"
              >
                {homeStrings.footerDoctors}
              </button>
            </div>

            <div className="text-[11px] text-[#5B7186]/80">{homeStrings.footerMadeInDelhi}</div>
          </footer>
        </div>
      )}
    </div>
  );
};

export default HomeScreen;
