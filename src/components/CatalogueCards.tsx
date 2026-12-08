import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  FileText,
  Home,
  Phone,
  ShieldCheck,
  Utensils,
} from 'lucide-react';
import dataService, {
  PackageItem,
  ResolvedDestination,
  TestItem,
} from '../data/dataService';
import { useApp } from '../state/AppContext';
import { formatPrice } from '../utils/formatters';
import HomeArtwork, {
  getAllergyCardVisual,
  getDestinationVisual,
  getPackageImageIcon,
} from '../screens/home/HomeArtwork';

export const BookRippleButton: React.FC<{
  label: string;
  addedLabel: string;
  inCart: boolean;
  variant?: 'solid' | 'outline' | 'callback';
  className?: string;
  onClick: () => void;
}> = ({ label, addedLabel, inCart, variant = 'solid', className = '', onClick }) => {
  const shouldReduceMotion = useReducedMotion();
  const [rippleKey, setRippleKey] = useState<number>(0);

  const handlePress = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!shouldReduceMotion) {
      setRippleKey((k) => k + 1);
    }
    onClick();
  };

  const baseClass =
    variant === 'callback'
      ? 'bg-[#EAF6F6] hover:bg-[#d8eeee] text-[#0C6478] border border-[#0C6478]/25'
      : variant === 'solid'
      ? inCart
        ? 'bg-[#1E9E6A] text-white'
        : 'bg-[#0C6478] hover:bg-[#095363] text-white'
      : inCart
      ? 'bg-[#1E9E6A] text-white border border-[#1E9E6A]'
      : 'bg-white text-[#0C6478] border border-[#0C6478]/65 hover:bg-[#EAF6F6]';

  return (
    <motion.button
      type="button"
      onClick={handlePress}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.98, transition: { duration: 0.12 } }}
      className={`relative overflow-hidden font-extrabold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${baseClass} ${className}`}
    >
      {!shouldReduceMotion && rippleKey > 0 && (
        <motion.span
          key={rippleKey}
          initial={{ scale: 0, opacity: 0.45 }}
          animate={{ scale: 2.6, opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="absolute inset-0 rounded-full bg-white/40 pointer-events-none"
        />
      )}
      {variant === 'callback' && <Phone className="w-3.5 h-3.5 relative z-10 shrink-0" />}
      {inCart && variant !== 'callback' && (
        <Check className="w-3.5 h-3.5 stroke-[2.5] relative z-10 shrink-0" />
      )}
      <span className="relative z-10 text-center leading-tight">
        {inCart && variant !== 'callback' ? addedLabel : label}
      </span>
    </motion.button>
  );
};

function formatCompactFasting(fasting: string, language: string): string {
  if (!fasting || !fasting.trim()) return '';
  const lower = fasting.trim().toLowerCase();
  if (
    lower === 'none' ||
    lower.startsWith('usually not') ||
    lower.includes('not required') ||
    lower === 'no'
  ) {
    return language === 'hi' ? 'खाली पेट ज़रूरी नहीं' : 'No fasting';
  }
  const match = fasting.match(/(\d+(?:\s*-\s*\d+)?)\s*(?:hours|hrs|hour|h)/i);
  if (match) {
    const hrs = match[1].replace(/\s+/g, '');
    return language === 'hi' ? `${hrs} घंटे खाली पेट` : `${hrs} hrs fasting`;
  }
  return language === 'hi' ? 'खाली पेट आवश्यक' : 'Fasting required';
}

function formatCompactReport(reportHours: number, language: string): string {
  if (!reportHours || reportHours <= 0) return '';
  if (reportHours >= 72) {
    const days = Math.round(reportHours / 24);
    return language === 'hi' ? `रिपोर्ट ${days} दिन में` : `Report in ${days} days`;
  }
  return language === 'hi' ? `रिपोर्ट ${reportHours} घंटे में` : `Report in ${reportHours} hrs`;
}

/* =========================================================================
 * 1. PACKAGE CARD (Phase 1C compact checklist layout)
 * - Row 1: 44 px icon tile, package name (max 2 lines), small discount pill top right
 * - Row 2: single meta line with small icons (fasting and report time only)
 * - Row 3: INCLUDED TESTS checklist (14 px mint circle + teal tick, 13 px single-line ellipsis)
 *          3 items in 1 col on <=320px/carousel (280px), 4 items in 2 cols when >320px
 *          + teal 13 px link "View all N tests" (or "View details" if all shown)
 *          Tapping an item or the link opens Package Detail scrolled to "Tests included"
 * - Row 4: price, struck-through MRP, and one button on the same row
 * ========================================================================= */
export interface PackageCatalogueCardProps {
  pkg: PackageItem;
  layout?: 'carousel' | 'list';
  variant?: 'solid' | 'outline';
  onOpen: (pkg: PackageItem, section?: 'includes') => void;
  isCompared?: boolean;
  onToggleCompare?: (id: string) => void;
  onBookOverride?: (pkg: PackageItem) => void;
}

export const PackageCatalogueCard: React.FC<PackageCatalogueCardProps> = ({
  pkg,
  layout = 'carousel',
  variant = 'solid',
  onOpen,
  onBookOverride,
}) => {
  const {
    language,
    strings,
    cart,
    addToCart,
    openCart,
    openHelp,
    pushNav,
    user,
    familyMembers,
    activePatient,
    triggerBookNowWithMemberCheck,
  } = useApp();
  const shouldReduceMotion = useReducedMotion();
  const homeStrings = strings.home;
  const catStrings = strings.catalogue;

  const isPartner = dataService.isPartnerOnly(pkg);
  const inCart = cart.some((c) => c.id === pkg.id);
  const hasRealMrp = pkg.mrp > pkg.price;
  const discountFloor = Math.floor(pkg.discountPct || 0);
  const showDiscountPill = !isPartner && hasRealMrp && discountFloor > 0;
  const pkgIcon = getPackageImageIcon(pkg.imageSlot, pkg.name);

  const fastingMeta = formatCompactFasting(pkg.fasting, language);
  const reportMeta = formatCompactReport(pkg.reportHours, language);
  const includes = Array.isArray(pkg.includes) ? pkg.includes : [];
  const isList = layout === 'list';
  const visibleIncludes = isList ? includes.slice(0, 4) : includes.slice(0, 3);

  const viewAllTestsText = (catStrings.viewAllTestsLink || 'View all {n} tests').replace(
    '{n}',
    String(pkg.testsCount)
  );
  const viewDetailsText = strings.compare?.viewDetails || 'View details';
  const allShownAt3 = pkg.testsCount <= 3 && includes.length <= 3;
  const allShownAt4 = pkg.testsCount <= 4 && includes.length <= 4;

  const handleAction = () => {
    if (isPartner) {
      openHelp({ context: pkg.name, preselected: 'callback' });
      return;
    }
    if (inCart) {
      openCart();
      return;
    }
    if (onBookOverride) {
      onBookOverride(pkg);
      return;
    }
    const elig = dataService.getPackageEligibility(pkg);
    const activeMemberObj =
      activePatient === user.name
        ? { name: user.name, dob: user.dob, gender: user.gender, relation: 'Self' }
        : familyMembers.find((m) => m.name === activePatient) || { name: activePatient };
    const fit = dataService.checkMemberFitsPackage(activeMemberObj, pkg, language);
    if (elig.coupleOnly || !fit.fits) {
      pushNav({ type: 'selectMembersPage', packageId: pkg.id });
      return;
    }
    triggerBookNowWithMemberCheck(() => {
      addToCart({
        id: pkg.id,
        type: 'package',
        name: pkg.name,
        price: pkg.price,
        reportHours: pkg.reportHours,
        fasting: pkg.fasting,
        patientName: activePatient || user.name,
        homeCollection: !isPartner,
        mrp: pkg.mrp,
      });
    });
  };

  const handleOpenIncludes = (e: React.MouseEvent) => {
    e.stopPropagation();
    onOpen(pkg, 'includes');
  };

  return (
    <motion.div
      whileTap={shouldReduceMotion ? undefined : { scale: 0.98, transition: { duration: 0.12 } }}
      onClick={() => onOpen(pkg)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(pkg);
        }
      }}
      className={`@container bg-white rounded-[20px] border border-[#DCE8EA] shadow-[var(--shadow-e1)] p-4 flex flex-col justify-between gap-3 cursor-pointer select-none h-auto ${
        layout === 'carousel' ? 'snap-start self-start shrink-0 w-[280px]' : 'w-full'
      }`}
    >
      {/* Row 1: 44px icon tile, package name (max 2 lines), small discount pill top-right */}
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-[12px] shrink-0 grow-0 overflow-hidden">
          <HomeArtwork
            imageSlot={pkg.imageSlot}
            icon={pkgIcon}
            variant="thumb"
            iconSize="sm"
            className="w-11 h-11 rounded-[12px]"
          />
        </div>

        <div className="min-w-0 flex-1 min-h-[44px] flex items-center">
          <h3 className="text-[15px] font-extrabold text-[#0B2B33] font-heading leading-[1.3] line-clamp-2">
            {dataService.getPackageName(pkg, language)}
          </h3>
        </div>

        {showDiscountPill && (
          <span className="px-2 py-1 rounded-full bg-[#D6F3EA] text-[#167950] text-[12px] font-bold leading-none whitespace-nowrap shrink-0 tabular-nums">
            {catStrings.offLabel.replace('{pct}', String(discountFloor))}
          </span>
        )}
      </div>

      {/* Row 2: One meta line with small icons — fasting and report time only */}
      {(fastingMeta || reportMeta) && (
        <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-[12px] text-[#5B7480] font-medium leading-[16px]">
          {fastingMeta && (
            <span className="inline-flex items-center gap-1 min-w-0">
              <Utensils className="w-3.5 h-3.5 text-[#0F5C6B] shrink-0" />
              <span className="truncate">{fastingMeta}</span>
            </span>
          )}
          {fastingMeta && reportMeta && <span aria-hidden="true">•</span>}
          {reportMeta && (
            <span className="inline-flex items-center gap-1 min-w-0">
              <Clock className="w-3.5 h-3.5 text-[#0F5C6B] shrink-0" />
              <span className="truncate">{reportMeta}</span>
            </span>
          )}
        </div>
      )}

      {/* Row 3: INCLUDED TESTS checklist (hidden if no included items in data) */}
      {visibleIncludes.length > 0 && (
        <div className="flex flex-col">
          <div
            className={
              isList
                ? 'grid grid-cols-1 @[321px]:grid-cols-2 gap-x-3 gap-y-1'
                : 'grid grid-cols-1 gap-y-1'
            }
          >
            {visibleIncludes.map((inc, idx) => (
              <button
                key={inc.testId}
                type="button"
                onClick={handleOpenIncludes}
                className={`${
                  isList && idx === 3 ? 'hidden @[321px]:flex' : 'flex'
                } items-center gap-2 h-[22px] min-w-0 text-left cursor-pointer hover:opacity-80 transition-opacity`}
              >
                <span className="w-[14px] h-[14px] rounded-full bg-[#D6F3EA] text-[#0F5C6B] flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
                <span className="text-[13px] font-medium text-[#0B2B33] leading-[22px] truncate min-w-0 flex-1">
                  {inc.name}
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleOpenIncludes}
            className="mt-1 inline-flex items-center gap-0.5 text-[13px] font-bold text-[#0F5C6B] hover:underline self-start cursor-pointer leading-[18px]"
          >
            {isList && !allShownAt3 && allShownAt4 ? (
              <>
                <span className="@[321px]:hidden">{viewAllTestsText}</span>
                <span className="hidden @[321px]:inline">{viewDetailsText}</span>
              </>
            ) : (
              <span>{allShownAt3 ? viewDetailsText : viewAllTestsText}</span>
            )}
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      )}

      {/* Row 4: Price, struck-through MRP, and one button on the same row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-1.5 min-w-0 flex-wrap">
          <span className="text-[20px] font-bold text-[#0B3C49] font-heading tabular-nums leading-none">
            {formatPrice(pkg.price)}
          </span>
          {hasRealMrp && (
            <span className="text-[12px] text-[#5B7480] line-through tabular-nums leading-none">
              {formatPrice(pkg.mrp)}
            </span>
          )}
        </div>

        <BookRippleButton
          label={
            isPartner
              ? catStrings.callbackShort || 'Callback'
              : catStrings.bookShort || 'Book'
          }
          addedLabel={homeStrings.addedToCart}
          inCart={!isPartner && inCart}
          variant={isPartner ? 'callback' : variant}
          onClick={handleAction}
          className="h-9 px-4 rounded-[12px] text-[13px] shrink-0"
        />
      </div>
    </motion.div>
  );
};

/* =========================================================================
 * 2. TEST ROW (Phase 1C compact row)
 * - Test name, small "Also called ..." alias (if present),
 *   one meta line (sample, fasting, report time), price + MRP, Add button
 * ========================================================================= */
export interface TestCatalogueCardProps {
  test: TestItem;
  layout?: 'carousel' | 'list';
  onOpen: (test: TestItem) => void;
  isRelated?: boolean;
  onBookOverride?: (test: TestItem) => void;
}

export const TestRowCard: React.FC<TestCatalogueCardProps> = ({
  test,
  layout = 'list',
  onOpen,
  onBookOverride,
}) => {
  const {
    language,
    strings,
    cart,
    addToCart,
    openCart,
    openHelp,
    activePatient,
    user,
    triggerBookNowWithMemberCheck,
  } = useApp();
  const shouldReduceMotion = useReducedMotion();
  const homeStrings = strings.home;
  const catStrings = strings.catalogue;

  const isPartner = dataService.isPartnerOnly(test);
  const inCart = cart.some((c) => c.id === test.id);
  const hasRealMrp = test.mrp > test.price;

  const aliasText = (test.alsoKnownAs || [])
    .map((a) => a.trim())
    .filter(Boolean)
    .join(', ');

  const metaParts = [
    test.sample ? dataService.getSampleLabel(test.sample, language) : '',
    test.fasting ? formatCompactFasting(test.fasting, language) : '',
    test.reportHours ? formatCompactReport(test.reportHours, language) : '',
  ].filter(Boolean);

  const handleAction = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isPartner) {
      openHelp({ context: test.name, preselected: 'callback' });
      return;
    }
    if (inCart) {
      openCart();
      return;
    }
    if (onBookOverride) {
      onBookOverride(test);
      return;
    }
    triggerBookNowWithMemberCheck(() => {
      addToCart({
        id: test.id,
        type: 'test',
        name: test.name,
        price: test.price,
        reportHours: test.reportHours,
        fasting: test.fasting,
        patientName: activePatient || user.name,
        homeCollection: !isPartner,
        mrp: test.mrp,
      });
    });
  };

  const buttonLabel = isPartner
    ? catStrings.callbackShort || 'Callback'
    : inCart
    ? homeStrings.addedToCart
    : strings.common.add;

  return (
    <motion.div
      whileTap={shouldReduceMotion ? undefined : { scale: 0.98, transition: { duration: 0.12 } }}
      onClick={() => onOpen(test)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(test);
        }
      }}
      className={`bg-white rounded-[18px] border border-[#DCE8EA] shadow-[var(--shadow-e1)] px-3.5 py-3 flex items-center justify-between gap-3 cursor-pointer select-none ${
        layout === 'carousel' ? 'snap-start self-start shrink-0 w-[290px]' : 'w-full'
      }`}
    >
      <div className="min-w-0 flex-1 flex flex-col gap-1">
        <h3 className="text-[14px] font-extrabold text-[#0B2B33] font-heading leading-snug break-normal [overflow-wrap:break-word]">
          {dataService.getTestName(test, language)}
        </h3>

        {aliasText && (
          <p className="text-[12px] text-[#5B7480] leading-snug truncate">
            {strings.details?.alsoCalled || 'Also called'} {aliasText}
          </p>
        )}

        {metaParts.length > 0 && (
          <p className="text-[12px] text-[#5B7480] font-medium leading-snug truncate">
            {metaParts.join(' • ')}
          </p>
        )}
      </div>

      <div className="shrink-0 flex flex-col items-end justify-center gap-1.5">
        <div className="flex items-baseline gap-1.5">
          <span className="text-[20px] font-bold text-[#0B3C49] font-heading tabular-nums leading-none">
            {formatPrice(test.price)}
          </span>
          {hasRealMrp && (
            <span className="text-[12px] text-[#5B7480] line-through tabular-nums leading-none">
              {formatPrice(test.mrp)}
            </span>
          )}
        </div>

        <motion.button
          type="button"
          onClick={handleAction}
          aria-label={`${buttonLabel} ${test.name}`}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
          className={`h-8 px-3.5 rounded-[12px] text-[12.5px] font-extrabold flex items-center justify-center gap-1 transition-colors shrink-0 cursor-pointer ${
            isPartner
              ? 'bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]/25'
              : inCart
              ? 'bg-[#1E9E6A] text-white'
              : 'bg-[#0F5C6B] hover:bg-[#0B3C49] text-white'
          }`}
        >
          {isPartner ? (
            <Phone className="w-3.5 h-3.5 shrink-0" />
          ) : inCart ? (
            <Check className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
          ) : null}
          <span>{buttonLabel}</span>
        </motion.button>
      </div>
    </motion.div>
  );
};

export const GroupedTestList: React.FC<{
  tests: TestItem[];
  onOpen: (test: TestItem) => void;
  preserveOrder?: boolean;
  initialLimit?: number;
  onBookOverride?: (test: TestItem) => void;
}> = ({ tests, onOpen, preserveOrder = false, initialLimit = 6, onBookOverride }) => {
  const { language, strings } = useApp();
  const catStrings = strings.catalogue;
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  const grouped = React.useMemo(() => {
    const byCat = new Map<string, TestItem[]>();
    for (const t of tests) {
      const cat = t.category || 'Other';
      if (!byCat.has(cat)) byCat.set(cat, []);
      byCat.get(cat)!.push(t);
    }
    return Array.from(byCat.entries()).map(([category, items]) => {
      const sorted = preserveOrder
        ? items
        : [...items].sort((a, b) => {
            const popDiff = Number(Boolean(b.popular)) - Number(Boolean(a.popular));
            if (popDiff !== 0) return popDiff;
            return dataService
              .getTestName(a, language)
              .localeCompare(dataService.getTestName(b, language));
          });
      return { category, tests: sorted };
    });
  }, [tests, preserveOrder, language]);

  const toggleCategory = (cat: string) => {
    setExpandedCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  return (
    <div className="flex flex-col gap-5">
      {grouped.map((group) => {
        const isExpanded = Boolean(expandedCategories[group.category]);
        const hasMore = group.tests.length > initialLimit;
        const visibleTests = isExpanded ? group.tests : group.tests.slice(0, initialLimit);
        const showAllLabel = (catStrings.showAllN || 'Show all {n}').replace(
          '{n}',
          String(group.tests.length)
        );
        const showLessLabel = catStrings.showLess || 'Show less';

        return (
          <div key={group.category} className="flex flex-col gap-2.5">
            <h4 className="text-[13.5px] font-extrabold text-[#0F5C6B] font-heading">
              {dataService.getCategoryName(group.category, language)}
            </h4>

            <div className="flex flex-col gap-2">
              {visibleTests.map((test) => (
                <TestRowCard
                  key={test.id}
                  test={test}
                  layout="list"
                  onOpen={onOpen}
                  onBookOverride={onBookOverride}
                />
              ))}
            </div>

            {hasMore && (
              <button
                type="button"
                onClick={() => toggleCategory(group.category)}
                className="self-start h-9 px-3.5 rounded-[12px] bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-bold inline-flex items-center gap-1 cursor-pointer hover:bg-[#D6F3EA] transition-colors"
              >
                <span>{isExpanded ? showLessLabel : showAllLabel}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const TestCatalogueCard: React.FC<TestCatalogueCardProps> = (props) => (
  <TestRowCard {...props} />
);

/* =========================================================================
 * 3. ORGAN CARD (v2.3 cardSystem.organCard)
 * - 4:3 image on top
 * - Organ name
 * - featured.name as 2-line description (no '…' cut)
 * - featured.price + strike-through featured.mrp
 * - Book Now button
 * ========================================================================= */
export const OrganDestinationCard: React.FC<{
  dest: ResolvedDestination;
  onOpen: (dest: ResolvedDestination) => void;
}> = ({ dest, onOpen }) => {
  const { language, strings } = useApp();
  const shouldReduceMotion = useReducedMotion();
  const vis = getDestinationVisual(dest.axis, dest.title, dest.slug);
  const featPrice = dest.featured?.price ?? dest.livePackages[0]?.price;
  const featMrp = dest.featured?.mrp ?? dest.livePackages[0]?.mrp;
  const desc = dest.featured?.name || dataService.getDestinationCardDescription(dest, language);

  return (
    <motion.button
      type="button"
      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
      onClick={() => onOpen(dest)}
      className="snap-start self-start shrink-0 w-[184px] h-auto bg-white rounded-[20px] border border-[#0C6478]/12 shadow-[0_4px_14px_rgba(12,100,120,0.06)] overflow-hidden flex flex-col justify-between text-left cursor-pointer"
    >
      <div className="relative aspect-[4/3] w-full">
        <HomeArtwork
          imageSlot={dest.imageSlot}
          assetKey={vis.assetKey}
          icon={vis.icon}
          variant="card"
          iconSize="lg"
          gradient={vis.gradient}
          className="w-full h-full"
        />
      </div>

      <div className="p-3 flex flex-col gap-2 flex-1 justify-between">
        <div>
          <h3 className="text-[14.5px] font-extrabold text-[#213A58] font-heading leading-tight">
            {dataService.getDestinationTitle(dest.axis, dest.title, language)}
          </h3>
          {desc && (
            <p className="text-[11.5px] text-[#5B7186] leading-snug mt-1 min-h-[32px]">
              {desc}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2 pt-1">
          {featPrice != null && (
            <div className="flex items-baseline gap-1.5">
              <span className="text-[15px] font-black text-[#0C6478] tabular-nums font-heading">
                {formatPrice(featPrice)}
              </span>
              {featMrp != null && featMrp > featPrice && (
                <span className="text-[11px] text-[#5B7186] line-through tabular-nums">
                  {formatPrice(featMrp)}
                </span>
              )}
            </div>
          )}
          <span className="h-8.5 w-full rounded-xl bg-[#0C6478] text-white text-[11.5px] font-extrabold flex items-center justify-center">
            {strings.home.bookNow}
          </span>
        </div>
      </div>
    </motion.button>
  );
};

/* =========================================================================
 * 4. CONCERN CARD (v2.3 cardSystem.concernCard)
 * - Tall 3:4 image with subtle bottom gradient
 * - Name + short cardDescription (no '…' cut)
 * - Outlined white Book Now
 * - NO price
 * ========================================================================= */
export const ConcernDestinationCard: React.FC<{
  dest: ResolvedDestination;
  layout?: 'carousel' | 'grid';
  onOpen: (dest: ResolvedDestination) => void;
}> = ({ dest, layout = 'carousel', onOpen }) => {
  const { language, strings } = useApp();
  const shouldReduceMotion = useReducedMotion();
  const vis = getDestinationVisual(dest.axis, dest.title, dest.slug);
  const desc = dataService.getDestinationCardDescription(dest, language);

  return (
    <motion.button
      type="button"
      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
      onClick={() => onOpen(dest)}
      className={`aspect-[3/4] rounded-[20px] overflow-hidden relative flex flex-col justify-end p-3 text-left text-white shadow-sm cursor-pointer ${
        layout === 'carousel' ? 'snap-start shrink-0 w-[154px]' : 'w-full'
      }`}
    >
      <HomeArtwork
        imageSlot={dest.imageSlot}
        assetKey={vis.assetKey}
        icon={vis.icon}
        variant="portrait"
        iconSize="lg"
        gradient={vis.gradient}
        className="absolute inset-0 w-full h-full"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(to top, rgba(12,68,84,0.88) 0%, rgba(12,100,120,0.34) 52%, rgba(12,100,120,0.0) 100%)',
        }}
      />
      <div className="relative z-10 flex flex-col gap-1.5">
        <h3 className="text-[14px] font-extrabold font-heading leading-tight">
          {dataService.getDestinationTitle(dest.axis, dest.title, language)}
        </h3>
        {desc && (
          <p className="text-[11px] text-white/90 leading-snug">{desc}</p>
        )}
        <span className="mt-1 h-8 w-full rounded-xl border border-white/90 bg-transparent text-white text-[11.5px] font-extrabold flex items-center justify-center">
          {strings.catalogue?.viewTestsCta || (language === 'hi' ? 'जाँच देखें' : 'View tests')}
        </span>
      </div>
    </motion.button>
  );
};

/* =========================================================================
 * 5. LIFESTYLE CARD (v2.3 cardSystem.lifestyleCard)
 * - Tall 3:4 image with subtle bottom gradient
 * - Name + short cardDescription (no '…' cut)
 * - Outlined white Book Now
 * - NO price
 * ========================================================================= */
export const LifestyleDestinationCard: React.FC<{
  dest: ResolvedDestination;
  onOpen: (dest: ResolvedDestination) => void;
}> = ({ dest, onOpen }) => {
  const { language, strings } = useApp();
  const shouldReduceMotion = useReducedMotion();
  const vis = getDestinationVisual(dest.axis, dest.title, dest.slug);
  const desc = dataService.getDestinationCardDescription(dest, language);

  return (
    <motion.button
      type="button"
      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
      onClick={() => onOpen(dest)}
      className="snap-start shrink-0 w-[154px] aspect-[3/4] rounded-[20px] overflow-hidden relative flex flex-col justify-end p-3 text-left text-white shadow-sm cursor-pointer"
    >
      <HomeArtwork
        imageSlot={dest.imageSlot}
        assetKey={vis.assetKey}
        icon={vis.icon}
        variant="portrait"
        iconSize="lg"
        gradient={vis.gradient}
        className="absolute inset-0 w-full h-full"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(to top, rgba(12,68,84,0.88) 0%, rgba(12,100,120,0.34) 52%, rgba(12,100,120,0.0) 100%)',
        }}
      />
      <div className="relative z-10 flex flex-col gap-1.5">
        <span className="text-[14px] font-extrabold font-heading leading-tight">
          {dataService.getDestinationTitle(dest.axis, dest.title, language)}
        </span>
        {desc && (
          <p className="text-[11px] text-white/90 leading-snug">{desc}</p>
        )}
        <span className="mt-1 h-8 w-full rounded-xl border border-white/90 bg-transparent text-white text-[11.5px] font-extrabold flex items-center justify-center">
          {strings.home.bookNow}
        </span>
      </div>
    </motion.button>
  );
};

/* =========================================================================
 * 6. CARE PLAN CARD (v2.3 cardSystem.careCard)
 * - Portrait 4:5 image, name, short cardDescription (no '…' cut)
 * - NO price, NO counts
 * ========================================================================= */
export const CarePlanDestinationCard: React.FC<{
  dest: ResolvedDestination;
  onOpen: (dest: ResolvedDestination) => void;
}> = ({ dest, onOpen }) => {
  const { language } = useApp();
  const shouldReduceMotion = useReducedMotion();
  const vis = getDestinationVisual(dest.axis, dest.title, dest.slug);
  const desc = dataService.getDestinationCardDescription(dest, language);

  return (
    <motion.button
      type="button"
      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
      onClick={() => onOpen(dest)}
      className="bg-white rounded-[20px] p-3 border border-[#0C6478]/12 shadow-[0_3px_14px_rgba(12,100,120,0.06)] flex items-center gap-2.5 text-left cursor-pointer hover:border-[#0C6478]/35 transition-colors"
    >
      <HomeArtwork
        imageSlot={dest.imageSlot}
        assetKey={vis.assetKey}
        icon={vis.icon}
        variant="avatar"
        iconSize="md"
        gradient={vis.gradient}
        className="w-14 aspect-[4/5] rounded-2xl shrink-0"
      />
      <div className="min-w-0 flex-1">
        <h3 className="text-[14px] font-extrabold text-[#213A58] font-heading leading-tight">
          {dataService.getDestinationTitle(dest.axis, dest.title, language)}
        </h3>
        {desc && (
          <p className="text-[11.5px] text-[#5B7186] mt-1 leading-snug">
            {desc}
          </p>
        )}
      </div>
    </motion.button>
  );
};

/* =========================================================================
 * 7. AGE CARD (v2.3 cardSystem.ageCard)
 * - Soft blue tile (men) or pink tile (women) with small illustration,
 *   age band text, chevron
 * - NO price and NO counts
 * ========================================================================= */
export const AgeDestinationCard: React.FC<{
  dest: ResolvedDestination;
  variant?: 'male' | 'female';
  onOpen: (dest: ResolvedDestination) => void;
}> = ({ dest, variant, onOpen }) => {
  const { language } = useApp();
  const shouldReduceMotion = useReducedMotion();
  const vis = getDestinationVisual(dest.axis, dest.title, dest.slug);
  const tone: 'male' | 'female' =
    variant || (dest.axis.toLowerCase().includes('female') ? 'female' : 'male');

  const tileTheme =
    tone === 'female'
      ? 'bg-[#FDF2F8] border-[#FBCFE8] hover:border-[#F472B6]'
      : 'bg-[#EFF6FF] border-[#BFDBFE] hover:border-[#60A5FA]';
  const chevronTheme = tone === 'female' ? 'text-[#BE185D]' : 'text-[#1D4ED8]';

  return (
    <motion.button
      type="button"
      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
      onClick={() => onOpen(dest)}
      className={`snap-start shrink-0 min-w-[152px] rounded-[18px] p-3 border shadow-[0_2px_10px_rgba(12,100,120,0.04)] flex items-center justify-between gap-2.5 text-left cursor-pointer transition-colors ${tileTheme}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <HomeArtwork
          imageSlot={dest.imageSlot}
          icon={vis.icon}
          variant="age"
          thumbTone={tone === 'female' ? 'pink' : 'blue'}
          iconSize="sm"
          className="w-10 h-10 rounded-xl shrink-0"
        />
        <span className="text-[13px] font-extrabold text-[#213A58] font-heading leading-tight">
          {dataService.getDestinationTitle(dest.axis, dest.title, language)}
        </span>
      </div>
      <ChevronRight className={`w-4 h-4 shrink-0 ${chevronTheme}`} />
    </motion.button>
  );
};

/* =========================================================================
 * 8. SCAN CARD (v2.3 cardSystem.scanCard — used on Scans landing page)
 * - 1:1 image or icon, name, cardDescription, 'At partner centre' chip, View button
 * - NO price
 * ========================================================================= */
export const ScanDestinationCard: React.FC<{
  dest: ResolvedDestination;
  onOpen: (dest: ResolvedDestination) => void;
}> = ({ dest, onOpen }) => {
  const { language, strings } = useApp();
  const shouldReduceMotion = useReducedMotion();
  const vis = getDestinationVisual(dest.axis, dest.title, dest.slug);
  const desc = dataService.getDestinationCardDescription(dest, language);
  const catStrings = strings.catalogue;

  return (
    <motion.button
      type="button"
      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
      onClick={() => onOpen(dest)}
      className="snap-start self-start shrink-0 w-[186px] h-auto bg-white rounded-[20px] border border-[#0C6478]/14 shadow-[0_3px_12px_rgba(12,100,120,0.06)] p-3.5 flex flex-col justify-between gap-2.5 text-left cursor-pointer"
    >
      <div className="flex items-start gap-2.5">
        <div className="w-12 h-12 rounded-xl shrink-0 grow-0 overflow-hidden">
          <HomeArtwork
            imageSlot={dest.imageSlot}
            icon={vis.icon}
            variant="thumb"
            iconSize="md"
            className="w-12 h-12 rounded-xl"
          />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-[13.5px] font-extrabold text-[#213A58] font-heading leading-tight">
            {dataService.getDestinationTitle(dest.axis, dest.title, language)}
          </h3>
          {desc && (
            <p className="text-[11.5px] text-[#5B7186] mt-1 leading-snug">{desc}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="inline-flex self-start items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F3F9F9] border border-[#DCE8EA] text-[#0B3C49] text-[10.5px] font-semibold">
          <Building2 className="w-2.5 h-2.5 shrink-0 text-[#0F5C6B]" />
          <span>{catStrings.atPartnerCentre}</span>
        </span>

        <span className="h-8.5 w-full rounded-xl bg-[#EAF6F6] text-[#0C6478] text-[12px] font-extrabold flex items-center justify-center">
          {catStrings.viewCta || 'View'}
        </span>
      </div>
    </motion.button>
  );
};

/* =========================================================================
 * 9. SEASON PACKAGE CARD (v2.3 cardSystem.seasonRow)
 * - Horizontal row of PACKAGE cards for active season:
 *   illustration (imageSlot), package name, short cardDescription, outlined Book Now
 * - NO price on the card
 * ========================================================================= */
export const SeasonPackageCard: React.FC<{
  pkg: PackageItem;
  onOpen: (pkg: PackageItem) => void;
}> = ({ pkg, onOpen }) => {
  const {
    language,
    strings,
    cart,
    addToCart,
    openCart,
    openHelp,
    triggerBookNowWithMemberCheck,
  } = useApp();
  const shouldReduceMotion = useReducedMotion();
  const homeStrings = strings.home;
  const catStrings = strings.catalogue;
  const isPartner = dataService.isPartnerOnly(pkg);
  const inCart = cart.some((c) => c.id === pkg.id);
  const pkgIcon = getPackageImageIcon(pkg.imageSlot, pkg.name);

  const handleAction = () => {
    if (isPartner) {
      openHelp({ context: pkg.name, preselected: 'callback' });
      return;
    }
    if (inCart) {
      openCart();
      return;
    }
    triggerBookNowWithMemberCheck(() => {
      addToCart({
        id: pkg.id,
        type: 'package',
        name: pkg.name,
        price: pkg.price,
        reportHours: pkg.reportHours,
        fasting: pkg.fasting,
        homeCollection: !isPartner,
        mrp: pkg.mrp,
      });
    });
  };

  return (
    <motion.div
      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
      onClick={() => onOpen(pkg)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(pkg);
        }
      }}
      className="snap-start self-start shrink-0 w-[212px] h-auto bg-white rounded-[20px] border border-[#E8503A]/20 shadow-[0_4px_16px_rgba(232,80,58,0.06)] p-3.5 flex flex-col justify-between gap-3 text-left cursor-pointer select-none"
    >
      <div className="flex items-start gap-2.5">
        <div className="w-12 h-12 rounded-2xl shrink-0 grow-0 overflow-hidden">
          <HomeArtwork
            imageSlot={pkg.imageSlot}
            icon={pkgIcon}
            variant="thumb"
            iconSize="md"
            className="w-12 h-12 rounded-2xl"
          />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-[13.5px] font-extrabold text-[#213A58] font-heading leading-snug">
            {dataService.getPackageName(pkg, language)}
          </h3>
          {pkg.cardDescription && (
            <p className="text-[11.5px] text-[#5B7186] leading-snug mt-1">
              {pkg.cardDescription}
            </p>
          )}
        </div>
      </div>

      <BookRippleButton
        label={isPartner ? catStrings.requestCallback : homeStrings.bookNow}
        addedLabel={homeStrings.addedToCart}
        inCart={!isPartner && inCart}
        variant={isPartner ? 'callback' : 'outline'}
        onClick={handleAction}
        className="w-full h-9 rounded-xl text-[12px]"
      />
    </motion.div>
  );
};

/* =========================================================================
 * 9b. ALLERGY CARD (v2.4 Phase 2F Section 2 — Healthians-style card)
 * - Rounded-square photo ~104x104, radius 20px, soft pastel background
 * - Label in UPPERCASE (cardLabel), small & semibold, centred, full wrap
 * - Outlined "Book Now" button, full width of the card, 36px (h-9) high
 * - NO price and NO counts on these cards
 * ========================================================================= */
export const AllergyDestinationCard: React.FC<{
  dest: ResolvedDestination;
  layout?: 'carousel' | 'grid';
  onOpen: (dest: ResolvedDestination) => void;
}> = ({ dest, layout = 'carousel', onOpen }) => {
  const { language, strings } = useApp();
  const shouldReduceMotion = useReducedMotion();
  const homeStrings = strings.home;
  const visual = getAllergyCardVisual(dest.slug, dest.imageSlot);
  const label = dataService.getAllergyCardLabel(dest, language);
  const buttonText =
    language === 'hi'
      ? homeStrings.bookNow
      : dest.cardButton || homeStrings.bookNow;

  return (
    <motion.button
      type="button"
      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
      onClick={() => onOpen(dest)}
      className={`flex flex-col items-center justify-between gap-2 text-center cursor-pointer select-none ${
        layout === 'carousel'
          ? 'snap-start self-start shrink-0 w-[116px]'
          : 'w-full bg-white rounded-[22px] p-3 border border-[#0C6478]/12 shadow-[0_2px_12px_rgba(12,100,120,0.05)]'
      }`}
    >
      <div className="w-[104px] h-[104px] rounded-[20px] shrink-0 overflow-hidden shadow-2xs">
        <HomeArtwork
          imageSlot={dest.imageSlot}
          icon={visual.icon}
          alt={label}
          variant="thumb"
          thumbTone={visual.thumbTone}
          iconSize="xl"
          className="w-[104px] h-[104px] rounded-[20px]"
        />
      </div>

      <span className="w-full min-h-[28px] px-0.5 flex items-center justify-center text-[11.5px] font-semibold uppercase tracking-wide text-[#213A58] leading-[1.22] break-normal [overflow-wrap:break-word]">
        {label}
      </span>

      <span className="w-full h-9 rounded-xl border border-[#0C6478]/65 bg-white text-[#0C6478] text-[12px] font-extrabold flex items-center justify-center">
        {buttonText}
      </span>
    </motion.button>
  );
};

/* =========================================================================
 * 9c. FOOD INTOLERANCE CARD (v2.4 Phase 2F Section 3)
 * - 4:3 photo on bright teal panel (foodintolerance_test.png, distinct wheat fallback)
 * - Name: "Food Intolerance Test"
 * - Non-diagnostic copy: "IgG response to 62 common foods"
 * - Buyable card: price + strike-through MRP + Book Now
 * ========================================================================= */
export const FoodIntoleranceCard: React.FC<{
  dest: ResolvedDestination;
  onOpenTest: (test: TestItem) => void;
}> = ({ dest, onOpenTest }) => {
  const {
    language,
    strings,
    cart,
    addToCart,
    openCart,
    openHelp,
    triggerBookNowWithMemberCheck,
  } = useApp();
  const shouldReduceMotion = useReducedMotion();
  const homeStrings = strings.home;
  const catStrings = strings.catalogue;

  const targetTest = dest.liveTests[0] || dataService.getTestById('T079');
  if (!targetTest) return null;

  const isPartner = dataService.isPartnerOnly(targetTest);
  const inCart = cart.some((c) => c.id === targetTest.id);
  const displayPrice = dest.featured?.price ?? targetTest.price;
  const displayMrp = dest.featured?.mrp ?? targetTest.mrp;
  const hasRealMrp = displayMrp > displayPrice;
  const cardName =
    language === 'hi'
      ? catStrings.foodIntoleranceCardName || dest.title
      : dest.title || 'Food Intolerance Test';
  const cardSub =
    language === 'hi'
      ? catStrings.foodIntoleranceCardSub
      : dest.cardDescription || targetTest.cardDescription || 'IgG response to 62 common foods';

  const handleBook = () => {
    if (isPartner) {
      openHelp({ context: targetTest.name, preselected: 'callback' });
      return;
    }
    if (inCart) {
      openCart();
      return;
    }
    triggerBookNowWithMemberCheck(() => {
      addToCart({
        id: targetTest.id,
        type: 'test',
        name: targetTest.name,
        price: displayPrice,
        reportHours: targetTest.reportHours,
        fasting: targetTest.fasting,
        homeCollection: !isPartner,
        mrp: displayMrp,
      });
    });
  };

  return (
    <motion.div
      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
      onClick={() => onOpenTest(targetTest)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenTest(targetTest);
        }
      }}
      className="w-full bg-white rounded-[22px] border border-[#0C6478]/14 shadow-[0_4px_18px_rgba(12,100,120,0.07)] p-3.5 flex items-center gap-3.5 cursor-pointer select-none"
    >
      <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0">
        <HomeArtwork
          imageSlot={dest.imageSlot || targetTest.imageSlot}
          icon="wheat"
          alt={cardName}
          variant="tile"
          iconSize="lg"
          gradient="linear-gradient(135deg, #0C6478 0%, #15919B 56%, #22A8AA 100%)"
          className="w-full h-full"
        />
      </div>

      <div className="min-w-0 flex-1 flex flex-col justify-center">
        <h3 className="text-[15px] font-extrabold text-[#213A58] font-heading leading-snug break-normal [overflow-wrap:break-word]">
          {cardName}
        </h3>
        <p className="text-[12px] text-[#5B7186] mt-0.5 leading-snug break-normal [overflow-wrap:break-word]">
          {cardSub}
        </p>
        <div className="mt-1.5 flex items-baseline gap-1.5 flex-wrap">
          <span className="text-[17px] font-black text-[#0C6478] font-heading tabular-nums">
            {formatPrice(displayPrice)}
          </span>
          {hasRealMrp && (
            <span className="text-[11.5px] text-[#5B7186] line-through tabular-nums">
              {formatPrice(displayMrp)}
            </span>
          )}
        </div>
      </div>

      <BookRippleButton
        label={language === 'hi' ? homeStrings.bookNow : dest.cardButton || homeStrings.bookNow}
        addedLabel={homeStrings.addedToCart}
        inCart={!isPartner && inCart}
        variant={isPartner ? 'callback' : 'solid'}
        onClick={handleBook}
        className="h-10 px-4 rounded-xl text-[12.5px] shrink-0"
      />
    </motion.div>
  );
};

/* =========================================================================
 * 10. SHARED LANDING BOTTOM SECTIONS
 * Trust grid + Refer & Earn + Articles (hidden when < 3 real items)
 * ========================================================================= */
const ARTICLES_ITEMS: Array<{ id: string; title: string; summary: string }> = [];

export const SharedLandingBottomSections: React.FC<{
  showFreeCollection?: boolean;
}> = ({ showFreeCollection = false }) => {
  const { strings, openShare } = useApp();
  const homeStrings = strings.home;
  const trustIcons = [Building2, FileText, ShieldCheck];

  return (
    <div className="mx-4 flex flex-col gap-5">
      {/* Single-row Trust Strip (3 data-true items + optional free collection on approved landings) */}
      <section className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-0.5">
        {(homeStrings.trustClaims || []).slice(0, 3).map(
          (claim: { title: string; desc?: string }, idx: number) => {
            const IconComp = trustIcons[idx % trustIcons.length];
            return (
              <div
                key={idx}
                className="shrink-0 min-w-[144px] flex-1 bg-white rounded-[16px] px-3 py-2.5 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex items-center gap-2"
              >
                <div className="w-8 h-8 rounded-xl bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                  <IconComp className="w-4 h-4" strokeWidth={1.9} />
                </div>
                <span className="text-[12.5px] font-semibold text-[#0B2B33] leading-snug">
                  {claim.title}
                </span>
              </div>
            );
          }
        )}
        {showFreeCollection && homeStrings.trustFreeCollection && (
          <div className="shrink-0 min-w-[164px] flex-1 bg-white rounded-[16px] px-3 py-2.5 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
              <Home className="w-4 h-4" strokeWidth={1.9} />
            </div>
            <span className="text-[12.5px] font-semibold text-[#0B2B33] leading-snug">
              {homeStrings.trustFreeCollection}
            </span>
          </div>
        )}
      </section>

      {/* Refer & Earn */}
      <section className="rounded-[22px] p-4 bg-white border border-[#0C6478]/14 shadow-[0_3px_14px_rgba(12,100,120,0.06)] flex items-center justify-between gap-3">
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
      </section>

      {/* Articles & Health videos — only rendered if >= 3 real items exist in catalogue */}
      {ARTICLES_ITEMS.length >= 3 && (
        <section className="flex flex-col gap-3">
          {ARTICLES_ITEMS.map((art) => (
            <div
              key={art.id}
              className="bg-white rounded-[20px] p-3.5 border border-[#0C6478]/12"
            >
              <h3 className="text-[14px] font-extrabold text-[#213A58]">{art.title}</h3>
              <p className="text-[12px] text-[#5B7186] mt-1">{art.summary}</p>
            </div>
          ))}
        </section>
      )}
    </div>
  );
};
