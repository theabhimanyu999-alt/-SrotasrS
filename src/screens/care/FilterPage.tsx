import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { CareFilterState, useApp } from '../../state/AppContext';
import { BottomActionBar, Chip, ErrorState, Header } from '../../components/ui';

export const FilterPage: React.FC = () => {
  const { careListState, updateCareListState, strings, language, popNav, resetNav } = useApp();
  const [tempFilters, setTempFilters] = useState<CareFilterState>(careListState.filterState);
  const [retryTick, setRetryTick] = useState(0);

  const handleReset = () => {
    const empty: CareFilterState = {
      category: 'All',
      selectedCategories: [],
      forTarget: 'Everyone',
      fasting: 'all',
      collectionMode: 'all',
      priceRange: 'all',
      sampleType: 'all',
      reportTime: 'all',
    };
    setTempFilters(empty);
  };

  const handleApply = () => {
    updateCareListState({
      filterState: tempFilters,
      selectedGoal: tempFilters.category || 'All',
    });
    popNav();
  };

  const forOptions: Array<'Everyone' | 'Women' | 'Men' | 'Kids' | 'Seniors'> = [
    'Everyone',
    'Women',
    'Men',
    'Kids',
    'Seniors',
  ];

  const fastingOptions = [
    { id: 'all', label: strings.filters?.allFasting || 'Any' },
    { id: 'fasting', label: strings.filters?.fastingNeeded || 'Fasting needed' },
    { id: 'no_fasting', label: strings.filters?.fastingNotNeeded || 'No fasting' },
  ] as const;

  const sampleTypeOptions = [
    { id: 'all', label: strings.filters?.allSampleTypes || 'All' },
    { id: 'blood', label: strings.filters?.blood || 'Blood' },
    { id: 'urine', label: strings.filters?.urine || 'Urine' },
    { id: 'stool', label: strings.filters?.stool || 'Stool' },
  ] as const;

  const reportTimeOptions = [
    { id: 'all', label: strings.filters?.allReportTimes || 'All' },
    { id: 'same_day', label: strings.filters?.sameDay || 'Same day' },
    { id: 'next_day', label: strings.filters?.nextDay || 'Next day' },
  ] as const;

  const priceOptions = [
    { id: 'all', label: strings.filters?.allPrices || 'All' },
    { id: 'under1000', label: strings.filters?.under1000 || 'Under ₹1,000' },
    { id: '1000to2500', label: strings.filters?.range1000to2500 || '₹1,000 to ₹2,500' },
    { id: 'above2500', label: strings.filters?.above2500 || 'Above ₹2,500' },
  ] as const;

  if (!strings?.filters) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-48">
        <Header
          variant="plain"
          title={language === 'hi' ? 'फ़िल्टर' : 'Filters'}
          onBack={popNav}
        />
        <div className="p-4">
          <ErrorState
            title={language === 'hi' ? 'फ़िल्टर लोड नहीं हो सके' : 'Filters unavailable'}
            message={
              language === 'hi'
                ? 'हम इस समय फ़िल्टर विकल्प लोड नहीं कर सके। कृपया पुनः प्रयास करें या होम पर जाएँ।'
                : 'We could not load filter options right now. Please try again or return Home.'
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
        title={language === 'hi' ? 'फ़िल्टर' : 'Filters'}
        onBack={popNav}
        rightAction={
          <button
            type="button"
            onClick={handleReset}
            className="text-[12.5px] font-bold text-[#0F5C6B] inline-flex items-center gap-1 px-2 py-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{strings.common?.clearAll || 'Clear all'}</span>
          </button>
        }
      />

      <div className="px-4 py-4 flex flex-col gap-4">
        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex flex-col gap-2.5">
          <span className="text-[12px] font-bold text-[#5B7480] uppercase tracking-wider">
            {strings.filters?.fasting || 'Fasting'}
          </span>
          <div className="flex flex-wrap gap-2">
            {fastingOptions.map((opt) => (
              <Chip
                key={opt.id}
                label={opt.label}
                variant="choice"
                selected={(tempFilters.fasting || 'all') === opt.id}
                onClick={() => setTempFilters((prev) => ({ ...prev, fasting: opt.id }))}
              />
            ))}
          </div>
        </div>

        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex flex-col gap-2.5">
          <span className="text-[12px] font-bold text-[#5B7480] uppercase tracking-wider">
            {strings.filters?.sampleType || 'Sample type'}
          </span>
          <div className="flex flex-wrap gap-2">
            {sampleTypeOptions.map((opt) => (
              <Chip
                key={opt.id}
                label={opt.label}
                variant="choice"
                selected={(tempFilters.sampleType || 'all') === opt.id}
                onClick={() => setTempFilters((prev) => ({ ...prev, sampleType: opt.id }))}
              />
            ))}
          </div>
        </div>

        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex flex-col gap-2.5">
          <span className="text-[12px] font-bold text-[#5B7480] uppercase tracking-wider">
            {strings.filters?.reportTime || 'Report time'}
          </span>
          <div className="flex flex-wrap gap-2">
            {reportTimeOptions.map((opt) => (
              <Chip
                key={opt.id}
                label={opt.label}
                variant="choice"
                selected={(tempFilters.reportTime || 'all') === opt.id}
                onClick={() => setTempFilters((prev) => ({ ...prev, reportTime: opt.id }))}
              />
            ))}
          </div>
        </div>

        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex flex-col gap-2.5">
          <span className="text-[12px] font-bold text-[#5B7480] uppercase tracking-wider">
            {strings.filters?.forWhom || 'For whom'}
          </span>
          <div className="flex flex-wrap gap-2">
            {forOptions.map((opt) => (
              <Chip
                key={opt}
                label={opt}
                variant="choice"
                selected={(tempFilters.forTarget || 'Everyone') === opt}
                onClick={() => setTempFilters((prev) => ({ ...prev, forTarget: opt }))}
              />
            ))}
          </div>
        </div>

        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex flex-col gap-2.5">
          <span className="text-[12px] font-bold text-[#5B7480] uppercase tracking-wider">
            {strings.filters?.priceRange || 'Price'}
          </span>
          <div className="flex flex-wrap gap-2">
            {priceOptions.map((opt) => (
              <Chip
                key={opt.id}
                label={opt.label}
                variant="choice"
                selected={(tempFilters.priceRange || 'all') === opt.id}
                onClick={() => setTempFilters((prev) => ({ ...prev, priceRange: opt.id }))}
              />
            ))}
          </div>
        </div>
      </div>

      <BottomActionBar
        ctaLabel={strings.common?.apply || (language === 'hi' ? 'लागू करें' : 'Apply Filters')}
        onCtaClick={handleApply}
        withBottomNavOffset
      />
    </div>
  );
};

export default FilterPage;
