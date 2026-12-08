import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, MapPin, Search, ShoppingBag, X } from 'lucide-react';
import dataService, { TestItem } from '../../data/dataService';
import { useApp } from '../../state/AppContext';
import { GroupedTestList } from '../../components/CatalogueCards';
import { ErrorState, Header, Skeleton } from '../../components/ui';

interface AllTestsScreenProps {
  tileId?: 'blood' | 'specialized';
  onBack: () => void;
  onOpenCart: () => void;
}

export const AllTestsScreen: React.FC<AllTestsScreenProps> = ({
  tileId = 'blood',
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
  const screenKey = `allTests:${tileId}`;
  const [isInitialLoading, setIsInitialLoading] = useState(() => !hasVisitedScreen(screenKey));
  const [query, setQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'popular' | string>('all');
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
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
    setPlaceholderIndex(0);
    if (searchTerms.length <= 1) return;
    const timer = window.setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % searchTerms.length);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [searchTerms.length]);

  const baseTests: TestItem[] = useMemo(() => {
    if (tileId === 'blood') {
      return dataService.getTestsByTile('blood');
    }
    if (tileId === 'specialized') {
      return dataService.getTestsByTile('specialized');
    }
    return dataService.getLiveTests();
  }, [tileId]);

  const categoryChips = useMemo(() => {
    return Array.from(new Set(baseTests.map((t) => t.category)));
  }, [baseTests]);

  const filteredTests = useMemo(() => {
    const q = query.trim().toLowerCase();
    return baseTests.filter((test) => {
      if (selectedFilter === 'popular' && !test.popular) return false;
      if (
        selectedFilter !== 'all' &&
        selectedFilter !== 'popular' &&
        test.category.toLowerCase() !== selectedFilter.toLowerCase()
      ) {
        return false;
      }
      if (!q) return true;
      const nameMatch = test.name.toLowerCase().includes(q);
      const aliasMatch = (test.alsoKnownAs || []).some((a) => a.toLowerCase().includes(q));
      const descMatch = (test.cardDescription || '').toLowerCase().includes(q);
      const catMatch =
        test.category.toLowerCase().includes(q) ||
        dataService.getCategoryName(test.category, language).toLowerCase().includes(q);
      const paramMatch = (test.parameters || []).some((p) => p.name.toLowerCase().includes(q));
      return nameMatch || aliasMatch || descMatch || catMatch || paramMatch;
    });
  }, [baseTests, query, selectedFilter, language]);

  const screenTitle =
    tileId === 'specialized'
      ? catStrings.allSpecializedTestsTitle
      : catStrings.allTestsTitle;

  const rotatingPlaceholder = `${homeStrings.searchPlaceholderPrefix} "${
    searchTerms[placeholderIndex] || 'CBC'
  }"`;

  if (!Array.isArray(baseTests) || (!isInitialLoading && baseTests.length === 0)) {
    return (
      <div className="min-h-screen bg-[#F4FAFA] flex flex-col font-sans pb-48">
        <Header
          variant="plain"
          title={screenTitle}
          onBack={onBack}
          cartCount={cart.length}
          onCartClick={onOpenCart}
        />
        <div className="p-4">
          <ErrorState
            title={language === 'hi' ? 'जाँच सूची लोड नहीं हो सकी' : 'Could not load tests'}
            message={
              language === 'hi'
                ? 'हम इस समय जाँच सूची लोड नहीं कर सके। कृपया पुनः प्रयास करें या होम पर जाएँ।'
                : 'We could not load this test list right now. Please try again or return Home.'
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
      <header
        className="sticky top-0 z-30 w-full px-4 pt-3 pb-3.5 text-white shadow-md"
        style={{
          background:
            'linear-gradient(155deg, #213A58 0%, #0C6478 58%, #0F7E8D 100%)',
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
                {screenTitle}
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
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF8FA3] text-white text-[10px] font-black flex items-center justify-center tabular-nums">
                {cart.length}
              </span>
            )}
          </button>
        </div>

        <div className="relative flex items-center min-h-[44px] py-1 rounded-2xl bg-white px-3.5 shadow-sm">
          <Search className="w-4 h-4 text-[#0C6478] shrink-0 mr-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={rotatingPlaceholder}
            aria-label={catStrings.searchTestsPlaceholder}
            className="flex-1 min-w-0 text-[13.5px] text-[#213A58] placeholder:text-[#5B7186]/80 bg-transparent focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={strings.common.clearAll}
              className="p-1.5 text-[#5B7186] hover:text-[#213A58] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Category & Popular Chips */}
      <div className="flex gap-2 overflow-x-auto px-4 pt-3.5 pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => setSelectedFilter('all')}
          className={`h-8.5 px-3.5 rounded-full text-[12px] font-bold whitespace-nowrap border shrink-0 cursor-pointer transition-colors ${
            selectedFilter === 'all'
              ? 'bg-[#0C6478] text-white border-[#0C6478]'
              : 'bg-white text-[#213A58] border-[#0C6478]/15'
          }`}
        >
          {catStrings.allChip}
        </button>

        <button
          type="button"
          onClick={() => setSelectedFilter('popular')}
          className={`h-8.5 px-3.5 rounded-full text-[12px] font-bold whitespace-nowrap border shrink-0 cursor-pointer transition-colors ${
            selectedFilter === 'popular'
              ? 'bg-[#0C6478] text-white border-[#0C6478]'
              : 'bg-white text-[#213A58] border-[#0C6478]/15'
          }`}
        >
          {strings.sort?.popular || (language === 'hi' ? 'प्रमुख' : 'Featured')}
        </button>

        {categoryChips.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedFilter(cat)}
            className={`h-8.5 px-3.5 rounded-full text-[12px] font-bold whitespace-nowrap border shrink-0 cursor-pointer transition-colors ${
              selectedFilter === cat
                ? 'bg-[#0C6478] text-white border-[#0C6478]'
                : 'bg-white text-[#213A58] border-[#0C6478]/15'
            }`}
          >
            {dataService.getCategoryName(cat, language)}
          </button>
        ))}
      </div>

      {/* Tests Compact List */}
      <div className="mx-4 mt-3 flex flex-col gap-2.5">
        {isInitialLoading ? (
          <Skeleton variant="list" count={5} />
        ) : filteredTests.length === 0 ? (
          <div className="bg-white rounded-[22px] p-6 border border-[#0C6478]/12 text-center flex flex-col items-center gap-3">
            <p className="text-[14px] font-bold text-[#213A58]">
              {strings.care?.noTestsFound || homeStrings.searchNoResults}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedFilter('all');
              }}
              className="h-9 px-4 rounded-full bg-[#0C6478] text-white text-[12px] font-bold cursor-pointer"
            >
              {catStrings.resetFilters}
            </button>
          </div>
        ) : (
          <GroupedTestList
            tests={filteredTests}
            onOpen={(t) => pushNav({ type: 'testDetail', id: t.id })}
          />
        )}
      </div>
    </div>
  );
};

export default AllTestsScreen;
