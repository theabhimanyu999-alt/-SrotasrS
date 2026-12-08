import React, { useEffect, useMemo, useState } from 'react';
import { Check, FlaskConical, Plus, Sparkles, X } from 'lucide-react';
import dataService, { TestItem } from '../../data/dataService';
import { useApp } from '../../state/AppContext';
import { formatPrice } from '../../utils/formatters';
import { formatReportLabel } from '../../utils/careHelpers';
import {
  Badge,
  Banner,
  BottomActionBar,
  Chip,
  EmptyState,
  ErrorState,
  Header,
  SearchBar,
  Skeleton,
} from '../../components/ui';

export const MakeYourOwnPackagePage: React.FC = () => {
  const {
    language,
    strings,
    cart,
    addToCart,
    activePatient,
    popNav,
    pushNav,
    resetNav,
    openCart,
    hasVisitedScreen,
    markScreenVisited,
  } = useApp();
  const [retryTick, setRetryTick] = useState(0);

  const mStrings = strings.makeOwnPkgPage;
  const catStrings = strings.catalogue;
  const visitKey = 'makeYourOwnPackage';

  const [skeletonReady, setSkeletonReady] = useState<boolean>(() =>
    hasVisitedScreen(visitKey)
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  useEffect(() => {
    if (hasVisitedScreen(visitKey)) {
      setSkeletonReady(true);
      return;
    }
    const t = setTimeout(() => {
      markScreenVisited(visitKey);
      setSkeletonReady(true);
    }, 180);
    return () => clearTimeout(t);
  }, [hasVisitedScreen, markScreenVisited]);

  const eligibleTests = useMemo(
    () =>
      dataService
        .getLiveTests()
        .filter((t) => !dataService.isPartnerOnly(t)),
    []
  );

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of eligibleTests) {
      counts.set(t.category, (counts.get(t.category) || 0) + 1);
    }
    return Array.from(counts.entries())
      .filter(([, count]) => count >= 2)
      .map(([cat]) => cat);
  }, [eligibleTests]);

  const filteredTests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return eligibleTests.filter((t) => {
      if (selectedCategory !== 'All' && t.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const localized = dataService.getTestName(t, language).toLowerCase();
      return (
        t.name.toLowerCase().includes(q) ||
        localized.includes(q) ||
        t.category.toLowerCase().includes(q) ||
        (t.alsoKnownAs || []).some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [eligibleTests, selectedCategory, searchQuery, language]);

  const quote = useMemo(
    () => dataService.computeCustomPackageQuote(selectedIds),
    [selectedIds]
  );

  const toggleTest = (testId: string) => {
    setSelectedIds((prev) =>
      prev.includes(testId) ? prev.filter((id) => id !== testId) : [...prev, testId]
    );
  };

  const handleContinue = () => {
    if (!quote.isReady) return;
    const bundleName = mStrings.bundleNamePrefix.replace('{n}', String(quote.count));
    addToCart({
      id: `CUSTOM-${quote.tests.map((t) => t.id).join('_')}`,
      type: 'package',
      name: bundleName,
      price: quote.finalPrice,
      mrp: quote.mrpTotal,
      reportHours: quote.maxReportHours,
      fasting: quote.strictestFasting,
      homeCollection: true,
      patientName: activePatient,
      customTestIds: quote.tests.map((t) => t.id),
      customDiscountPct: quote.discountPct,
    });
    pushNav({ type: 'cartPage' });
  };

  const remainingToUnlock = Math.max(0, quote.minTests - quote.count);
  const priceOnlySummary = (
    mStrings.priceSummary ||
    (language === 'hi' ? '{n} जाँचें · ₹{price}' : '{n} tests · ₹{price}')
  )
    .replace('{n}', String(quote.count))
    .replace('{price}', quote.finalPrice.toLocaleString('en-IN'));
  const bottomCaption = quote.isReady
    ? quote.extraBundleDiscount > 0
      ? mStrings.savingSummary
          .replace('{n}', String(quote.count))
          .replace('{price}', quote.finalPrice.toLocaleString('en-IN'))
          .replace('{saving}', quote.totalSaving.toLocaleString('en-IN'))
      : priceOnlySummary
    : mStrings.addMoreHint.replace('{n}', String(remainingToUnlock));

  if (!Array.isArray(eligibleTests) || eligibleTests.length === 0) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col font-sans pb-56">
        <Header
          variant="plain"
          title={mStrings.headerTitle}
          onBack={popNav}
          cartCount={cart.length}
          onCartClick={openCart}
        />
        <div className="p-4">
          <ErrorState
            title={language === 'hi' ? 'कस्टम पैकेज लोड नहीं हो सका' : 'Custom builder unavailable'}
            message={
              language === 'hi'
                ? 'हम इस समय होम-कलेक्शन जाँच लोड नहीं कर सके। कृपया पुनः प्रयास करें या होम पर जाएँ।'
                : 'We could not load home-collection tests right now. Please try again or return Home.'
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
    <div key={retryTick} className="min-h-screen bg-[#F3F9F9] flex flex-col font-sans pb-56 select-none">
      <Header
        variant="plain"
        title={mStrings.headerTitle}
        onBack={popNav}
        cartCount={cart.length}
        onCartClick={openCart}
      />

      {!skeletonReady ? (
        <div className="p-4">
          <Skeleton variant="list" count={5} />
        </div>
      ) : (
        <div className="px-4 pt-3 flex flex-col gap-3.5">
          {/* Intro & Tier Rule Card */}
          <div className="bg-white rounded-[22px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-2.5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-[16px] font-extrabold text-[#0B2B33] font-heading leading-snug">
                  {mStrings.introTitle}
                </h2>
                <p className="text-[12.5px] text-[#5B7480] leading-relaxed mt-0.5">
                  {mStrings.introSub}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#DCE8EA]">
              <Badge
                label={mStrings.selectedCountLabel.replace('{n}', String(quote.count))}
                tone={quote.isReady ? 'success' : 'teal'}
              />
              {Math.floor(quote.discountPct) > 0 && (
                <Badge
                  label={`${Math.floor(quote.discountPct)}% extra bundle off`}
                  tone="mint"
                />
              )}
            </div>
          </div>

          <Banner variant="info" message={mStrings.onlyHomeNote} />

          {/* Selected test removable chips */}
          {quote.tests.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="text-[12px] font-bold text-[#5B7480]">
                {mStrings.selectedTestsHeading}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {quote.tests.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleTest(t.id)}
                    className="min-h-[36px] pl-3 pr-2 rounded-full bg-[#D6F3EA] border border-[#0F5C6B]/30 text-[#0B3C49] text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{dataService.getTestName(t, language)}</span>
                    <X className="w-3.5 h-3.5 text-[#0F5C6B]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Search Bar */}
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder={mStrings.searchPlaceholder}
          />

          {/* Category Filter Chips */}
          <div className="-mx-4 px-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            <Chip
              label={catStrings.allChip}
              selected={selectedCategory === 'All'}
              onClick={() => setSelectedCategory('All')}
            />
            {categories.map((cat) => (
              <Chip
                key={cat}
                label={dataService.getCategoryName(cat, language)}
                selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
              />
            ))}
          </div>

          {/* Compact Test Rows (<= 120px, zero ellipsis) */}
          {filteredTests.length > 0 ? (
            <div className="flex flex-col gap-2.5">
              {filteredTests.map((test: TestItem) => {
                const isSelected = selectedIds.includes(test.id);
                const testName = dataService.getTestName(test, language);
                const hasMrp = test.mrp > test.price;
                return (
                  <div
                    key={test.id}
                    onClick={() => pushNav({ type: 'testDetail', id: test.id })}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        pushNav({ type: 'testDetail', id: test.id });
                      }
                    }}
                    className={`bg-white rounded-[18px] px-3.5 py-3 border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? 'border-2 border-[#0F5C6B] bg-[#EAF7F4]/40'
                        : 'border-[#DCE8EA] shadow-[var(--shadow-e1)]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <div className="w-9 h-9 rounded-xl bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0 mt-0.5">
                        <FlaskConical className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[13.5px] font-bold text-[#0B2B33] leading-snug break-normal [overflow-wrap:break-word]">
                          {testName}
                        </h3>
                        <p className="text-[11.5px] text-[#5B7480] leading-snug mt-0.5">
                          {dataService.getCategoryName(test.category, language)} •{' '}
                          {formatReportLabel(test.reportHours, language)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="text-right">
                        <div className="text-[14px] font-black text-[#0B3C49] tabular-nums leading-tight">
                          {formatPrice(test.price)}
                        </div>
                        {hasMrp && (
                          <div className="text-[11px] text-[#5B7480] line-through tabular-nums">
                            {formatPrice(test.mrp)}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleTest(test.id);
                        }}
                        className={`min-h-[38px] px-3 rounded-full text-[12px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#1E9E6A] text-white'
                            : 'bg-[#0F5C6B] text-white hover:bg-[#0B3C49]'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>{strings.common.added}</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>{strings.common.add}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title={catStrings.noItemsInDestination}
              actionLabel={catStrings.resetFilters}
              onAction={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
            />
          )}
        </div>
      )}

      {/* Sticky Bottom Summary Bar */}
      <BottomActionBar
        price={quote.count > 0 ? quote.finalPrice : undefined}
        mrp={quote.extraBundleDiscount > 0 ? quote.mrpTotal : undefined}
        caption={bottomCaption}
        ctaLabel={mStrings.continueBtn}
        onCtaClick={handleContinue}
        disabled={!quote.isReady}
        withBottomNavOffset
      />
    </div>
  );
};

export default MakeYourOwnPackagePage;
