import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Check, Filter, RotateCcw } from 'lucide-react';
import { useApp, CareFilterState } from '../../state/AppContext';

export { type CareFilterState } from '../../state/AppContext';

interface CareFilterSheetProps {
  isOpen: boolean;
  onClose: () => void;
  activeSegment: 'tests' | 'packages' | 'doctors';
  currentFilters: CareFilterState;
  onApplyFilters: (filters: CareFilterState) => void;
  onResetFilters: () => void;
}

export const CareFilterSheet: React.FC<CareFilterSheetProps> = ({
  isOpen,
  onClose,
  currentFilters,
  onApplyFilters,
  onResetFilters,
}) => {
  const { strings, language } = useApp();

  const [tempFilters, setTempFilters] = useState<CareFilterState>(currentFilters);

  if (!isOpen) return null;

  const handleApply = () => {
    onApplyFilters(tempFilters);
    onClose();
  };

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
    onResetFilters();
  };

  const forOptions: Array<'Everyone' | 'Women' | 'Men' | 'Kids' | 'Seniors'> = [
    'Everyone',
    'Women',
    'Men',
    'Kids',
    'Seniors',
  ];

  const forLabels: Record<'Everyone' | 'Women' | 'Men' | 'Kids' | 'Seniors', string> = {
    Everyone: strings.forSelector?.everyone || (language === 'hi' ? 'सभी' : 'Everyone'),
    Women: strings.forSelector?.women || (language === 'hi' ? 'महिला' : 'Women'),
    Men: strings.forSelector?.men || (language === 'hi' ? 'पुरुष' : 'Men'),
    Kids: strings.forSelector?.kids || (language === 'hi' ? 'बच्चे' : 'Kids'),
    Seniors: strings.forSelector?.seniors || (language === 'hi' ? 'बुजुर्ग' : 'Seniors'),
  };

  const fastingOptions = [
    { id: 'all', label: strings.filters?.allFasting || (language === 'hi' ? 'सभी' : 'Any') },
    { id: 'fasting', label: strings.filters?.fastingNeeded || (language === 'hi' ? 'उपवास आवश्यक' : 'Fasting needed') },
    { id: 'no_fasting', label: strings.filters?.fastingNotNeeded || (language === 'hi' ? 'उपवास नहीं' : 'No fasting') },
  ];

  const sampleTypeOptions = [
    { id: 'all', label: strings.filters?.allSampleTypes || (language === 'hi' ? 'सभी' : 'All') },
    { id: 'blood', label: strings.filters?.blood || (language === 'hi' ? 'रक्त' : 'Blood') },
    { id: 'urine', label: strings.filters?.urine || (language === 'hi' ? 'मूत्र' : 'Urine') },
    { id: 'stool', label: strings.filters?.stool || (language === 'hi' ? 'मल' : 'Stool') },
  ];

  const reportTimeOptions = [
    { id: 'all', label: strings.filters?.allReportTimes || (language === 'hi' ? 'सभी' : 'All') },
    { id: 'same_day', label: strings.filters?.sameDay || (language === 'hi' ? 'उसी दिन' : 'Same day') },
    { id: 'next_day', label: strings.filters?.nextDay || (language === 'hi' ? 'अगले दिन' : 'Next day') },
  ];

  const priceOptions = [
    { id: 'all', label: strings.filters?.allPrices || (language === 'hi' ? 'सभी' : 'All') },
    { id: 'under1000', label: strings.filters?.under1000 || (language === 'hi' ? '₹1,000 से कम' : 'Under Rs 1,000') },
    { id: '1000to2500', label: strings.filters?.range1000to2500 || (language === 'hi' ? '₹1,000 से 2,500' : 'Rs 1,000 to 2,500') },
    { id: 'above2500', label: strings.filters?.above2500 || (language === 'hi' ? '₹2,500 से अधिक' : 'Above Rs 2,500') },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs">
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
        className="w-full max-w-[430px] bg-white rounded-t-[28px] p-5 shadow-2xl flex flex-col gap-4 font-sans max-h-[88vh] overflow-hidden"
      >
        {/* Handle & Header */}
        <div className="flex flex-col gap-2">
          <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto" />
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center">
                <Filter className="w-4 h-4" />
              </div>
              <h3 className="text-[17px] font-extrabold text-[#213A58] font-heading">
                {strings.care?.sortFilter || (language === 'hi' ? 'क्रमबद्ध और फ़िल्टर' : 'Filter')}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
              aria-label={strings.common?.close || 'Close'}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Filter Options: Healthcare Criteria Only */}
        <div className="flex-1 overflow-y-auto flex flex-col gap-5 py-2 pr-1 no-scrollbar">
          {/* 1. Fasting Requirement */}
          <div className="flex flex-col gap-2">
            <label className="text-[13px] font-bold text-[#213A58] uppercase tracking-wider font-heading">
              {strings.filters?.fasting || (language === 'hi' ? 'उपवास' : 'Fasting')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {fastingOptions.map((opt) => {
                const isSelected = (tempFilters.fasting || 'all') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setTempFilters((prev) => ({
                        ...prev,
                        fasting: opt.id as 'all' | 'fasting' | 'no_fasting',
                      }))
                    }
                    className={`p-2.5 rounded-2xl text-[13px] font-bold transition-all border text-center ${
                      isSelected
                        ? 'bg-[#0C6478] text-white border-[#0C6478] shadow-2xs'
                        : 'bg-gray-50 text-[#5B7186] border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Sample Type */}
          <div className="flex flex-col gap-2">
            <label className="text-[13px] font-bold text-[#213A58] uppercase tracking-wider font-heading">
              {strings.filters?.sampleType || (language === 'hi' ? 'सैंपल प्रकार' : 'Sample type')}
            </label>
            <div className="grid grid-cols-4 gap-2">
              {sampleTypeOptions.map((opt) => {
                const isSelected = (tempFilters.sampleType || 'all') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setTempFilters((prev) => ({
                        ...prev,
                        sampleType: opt.id as 'all' | 'blood' | 'urine' | 'stool',
                      }))
                    }
                    className={`p-2.5 rounded-2xl text-[13px] font-bold transition-all border text-center ${
                      isSelected
                        ? 'bg-[#0C6478] text-white border-[#0C6478] shadow-2xs'
                        : 'bg-gray-50 text-[#5B7186] border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Report Time */}
          <div className="flex flex-col gap-2">
            <label className="text-[13px] font-bold text-[#213A58] uppercase tracking-wider font-heading">
              {strings.filters?.reportTime || (language === 'hi' ? 'रिपोर्ट समय' : 'Report time')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {reportTimeOptions.map((opt) => {
                const isSelected = (tempFilters.reportTime || 'all') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setTempFilters((prev) => ({
                        ...prev,
                        reportTime: opt.id as 'all' | 'same_day' | 'next_day',
                      }))
                    }
                    className={`p-2.5 rounded-2xl text-[13px] font-bold transition-all border text-center ${
                      isSelected
                        ? 'bg-[#0C6478] text-white border-[#0C6478] shadow-2xs'
                        : 'bg-gray-50 text-[#5B7186] border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. For Whom */}
          <div className="flex flex-col gap-2 bg-[#F4FAFA] p-3 rounded-2xl border border-[#0C6478]/12">
            <div className="flex items-center justify-between">
              <label className="text-[13px] font-bold text-[#213A58] uppercase tracking-wider font-heading">
                {strings.filters?.forWhom || (language === 'hi' ? 'किसके लिए' : 'For whom')}
              </label>
              <span className="text-[11px] font-semibold text-[#0C6478]">
                {forLabels[tempFilters.forTarget || 'Everyone']}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {forOptions.map((opt) => {
                const isSelected = (tempFilters.forTarget || 'Everyone') === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setTempFilters((prev) => ({ ...prev, forTarget: opt }))}
                    className={`py-2 px-1 rounded-xl text-[12px] font-bold text-center transition-all ${
                      isSelected
                        ? 'bg-[#0C6478] text-white shadow-xs'
                        : 'bg-white text-[#5B7186] border border-gray-200 hover:border-[#0C6478]/30'
                    }`}
                  >
                    {forLabels[opt]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Price */}
          <div className="flex flex-col gap-2">
            <label className="text-[13px] font-bold text-[#213A58] uppercase tracking-wider font-heading">
              {strings.filters?.priceRange || (language === 'hi' ? 'कीमत' : 'Price')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {priceOptions.map((opt) => {
                const isSelected = (tempFilters.priceRange || 'all') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setTempFilters((prev) => ({
                        ...prev,
                        priceRange: opt.id as 'all' | 'under1000' | '1000to2500' | 'above2500',
                      }))
                    }
                    className={`p-2.5 rounded-2xl text-[13px] font-bold transition-all border text-center ${
                      isSelected
                        ? 'bg-[#0C6478] text-white border-[#0C6478] shadow-2xs'
                        : 'bg-gray-50 text-[#5B7186] border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="h-[48px] px-4 rounded-full text-[13px] font-bold text-[#5B7186] hover:text-[#213A58] flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{strings.common?.clearAll || (language === 'hi' ? 'साफ़ करें' : 'Clear all')}</span>
          </button>

          <button
            type="button"
            onClick={handleApply}
            className="flex-1 h-[48px] rounded-full bg-[#0C6478] hover:bg-[#0C6478]/90 text-white text-[14px] font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>{strings.common?.apply || (language === 'hi' ? 'लागू करें' : 'Apply')}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default CareFilterSheet;
