import React, { useState } from 'react';
import { ArrowDownUp, ArrowUpDown, Check, Clock, FileText, Sparkles, TrendingUp } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { ErrorState, Header } from '../../components/ui';

export interface SortPageProps {
  segment?: 'tests' | 'packages' | 'doctors';
  target?: 'care' | 'destination';
}

export const SortPage: React.FC<SortPageProps> = ({
  segment,
  target = 'care',
}) => {
  const { careListState, updateCareListState, strings, language, popNav, resetNav } = useApp();
  const [retryTick, setRetryTick] = useState(0);
  const activeSegment = segment || careListState.activeSegment || 'packages';

  const currentSort =
    target === 'destination'
      ? careListState.destinationSortOption || 'popular'
      : careListState.sortOption || 'popular';

  const careTestOptions = [
    { id: 'popular', label: strings.sort.popular, icon: <Sparkles className="w-4 h-4 text-[#0F5C6B]" /> },
    { id: 'price_asc', label: strings.sort.priceLowHigh, icon: <ArrowUpDown className="w-4 h-4 text-[#0F5C6B]" /> },
    { id: 'price_desc', label: strings.sort.priceHighLow, icon: <ArrowUpDown className="w-4 h-4 text-[#0F5C6B]" /> },
    { id: 'report_fastest', label: strings.sort.reportFastest, icon: <Clock className="w-4 h-4 text-[#0F5C6B]" /> },
    { id: 'name_asc', label: strings.sort.nameAsc, icon: <FileText className="w-4 h-4 text-[#0F5C6B]" /> },
  ];

  const carePackageOptions = [
    { id: 'popular', label: strings.sort.popular, icon: <Sparkles className="w-4 h-4 text-[#0F5C6B]" /> },
    { id: 'price_asc', label: strings.sort.priceLowHigh, icon: <ArrowUpDown className="w-4 h-4 text-[#0F5C6B]" /> },
    { id: 'price_desc', label: strings.sort.priceHighLow, icon: <ArrowUpDown className="w-4 h-4 text-[#0F5C6B]" /> },
    { id: 'tests_count', label: strings.sort.testsCount, icon: <TrendingUp className="w-4 h-4 text-[#0F5C6B]" /> },
    { id: 'max_savings', label: strings.sort.maxSavings, icon: <ArrowDownUp className="w-4 h-4 text-[#0F5C6B]" /> },
  ];

  const destinationOptions = [
    { id: 'popular', label: strings.sort.popular, icon: <Sparkles className="w-4 h-4 text-[#0F5C6B]" /> },
    { id: 'priceLowHigh', label: strings.sort.priceLowHigh, icon: <ArrowUpDown className="w-4 h-4 text-[#0F5C6B]" /> },
    { id: 'priceHighLow', label: strings.sort.priceHighLow, icon: <ArrowUpDown className="w-4 h-4 text-[#0F5C6B]" /> },
    { id: 'reportFastest', label: strings.sort.reportFastest, icon: <Clock className="w-4 h-4 text-[#0F5C6B]" /> },
  ];

  const options =
    target === 'destination'
      ? destinationOptions
      : activeSegment === 'tests'
      ? careTestOptions
      : carePackageOptions;

  const handleSelect = (id: string) => {
    if (target === 'destination') {
      updateCareListState({
        destinationSortOption: id as 'popular' | 'priceLowHigh' | 'priceHighLow' | 'reportFastest',
      });
    } else {
      updateCareListState({ sortOption: id });
    }
    popNav();
  };

  if (!options || options.length === 0) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-48">
        <Header
          variant="plain"
          title={strings.common.sortBy || 'Sort by'}
          onBack={popNav}
        />
        <div className="p-4">
          <ErrorState
            title={language === 'hi' ? 'क्रम विकल्प लोड नहीं हो सके' : 'Sort options unavailable'}
            message={
              language === 'hi'
                ? 'हम इस समय क्रम विकल्प लोड नहीं कर सके। कृपया पुनः प्रयास करें या होम पर जाएँ।'
                : 'We could not load sort options right now. Please try again or return Home.'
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
    <div key={retryTick} className="min-h-screen bg-[#F3F9F9] flex flex-col pb-48">
      <Header
        variant="plain"
        title={strings.common.sortBy || 'Sort by'}
        onBack={popNav}
      />

      <div className="px-4 py-4 flex flex-col gap-2.5">
        {options.map((opt) => {
          const isSelected = currentSort === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelect(opt.id)}
              className={`w-full p-4 rounded-[18px] border flex items-center justify-between text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#EAF7F4] border-2 border-[#0F5C6B] text-[#0B3C49] font-bold'
                  : 'bg-white border-[#DCE8EA] text-[#0B2B33]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] flex items-center justify-center shrink-0">
                  {opt.icon}
                </div>
                <span className="text-[14px]">{opt.label}</span>
              </div>
              {isSelected && (
                <span className="w-6 h-6 rounded-full bg-[#0F5C6B] text-white flex items-center justify-center">
                  <Check className="w-3.5 h-3.5" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default SortPage;
