import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, ArrowDownUp, Sparkles, TrendingUp, Clock, FileText, ArrowUpDown } from 'lucide-react';
import { useApp } from '../../state/AppContext';

export type TestSortOption = 'popular' | 'price_asc' | 'price_desc' | 'report_fastest' | 'name_asc';
export type PackageSortOption = 'popular' | 'price_asc' | 'price_desc' | 'tests_count' | 'max_savings';

interface CareSortSheetProps {
  isOpen: boolean;
  onClose: () => void;
  activeSegment: 'tests' | 'packages' | 'doctors';
  currentSort: string;
  onSelectSort: (sortOption: string) => void;
}

export const CareSortSheet: React.FC<CareSortSheetProps> = ({
  isOpen,
  onClose,
  activeSegment,
  currentSort,
  onSelectSort,
}) => {
  const { strings } = useApp();

  if (!isOpen) return null;

  const testOptions: { id: TestSortOption; label: string; icon: React.ReactNode }[] = [
    { id: 'popular', label: strings.sort.popular, icon: <Sparkles className="w-4 h-4 text-[#0C6478]" /> },
    { id: 'price_asc', label: strings.sort.priceLowHigh, icon: <ArrowUpDown className="w-4 h-4 text-[#0C6478]" /> },
    { id: 'price_desc', label: strings.sort.priceHighLow, icon: <ArrowUpDown className="w-4 h-4 text-[#0C6478]" /> },
    { id: 'report_fastest', label: strings.sort.reportFastest, icon: <Clock className="w-4 h-4 text-[#0C6478]" /> },
    { id: 'name_asc', label: strings.sort.nameAsc, icon: <FileText className="w-4 h-4 text-[#0C6478]" /> },
  ];

  const packageOptions: { id: PackageSortOption; label: string; icon: React.ReactNode }[] = [
    { id: 'popular', label: strings.sort.popular, icon: <Sparkles className="w-4 h-4 text-[#0C6478]" /> },
    { id: 'price_asc', label: strings.sort.priceLowHigh, icon: <ArrowUpDown className="w-4 h-4 text-[#0C6478]" /> },
    { id: 'price_desc', label: strings.sort.priceHighLow, icon: <ArrowUpDown className="w-4 h-4 text-[#0C6478]" /> },
    { id: 'tests_count', label: strings.sort.testsCount, icon: <TrendingUp className="w-4 h-4 text-[#0C6478]" /> },
    { id: 'max_savings', label: strings.sort.maxSavings, icon: <ArrowDownUp className="w-4 h-4 text-[#0C6478]" /> },
  ];

  const options = activeSegment === 'tests' ? testOptions : packageOptions;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs">
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
        className="w-full max-w-[430px] bg-white rounded-t-[28px] p-5 shadow-2xl flex flex-col gap-4 font-sans max-h-[80vh] overflow-hidden"
      >
        {/* Handle & Title Header */}
        <div className="flex flex-col gap-2">
          <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto" />
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center">
                <ArrowDownUp className="w-4 h-4" />
              </div>
              <h3 className="text-[17px] font-extrabold text-[#213A58] font-heading">
                {strings.common.sortBy}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
              aria-label={strings.common.close}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Options List */}
        <div className="flex flex-col gap-1.5 overflow-y-auto py-1">
          {options.map((opt) => {
            const isSelected = currentSort === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => {
                  onSelectSort(opt.id);
                  onClose();
                }}
                className={`w-full p-3.5 rounded-2xl flex items-center justify-between transition-all text-left ${
                  isSelected
                    ? 'bg-[#EAF6F6] border border-[#0C6478]/30 text-[#0C6478] font-bold shadow-2xs'
                    : 'bg-white hover:bg-gray-50 border border-gray-100 text-[#213A58]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      isSelected ? 'bg-white shadow-2xs' : 'bg-gray-100'
                    }`}
                  >
                    {opt.icon}
                  </div>
                  <span className="text-[14px] leading-tight">{opt.label}</span>
                </div>

                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                    isSelected
                      ? 'border-[#0C6478] bg-[#0C6478] text-white'
                      : 'border-gray-300 bg-white'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
              </button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};

export default CareSortSheet;
