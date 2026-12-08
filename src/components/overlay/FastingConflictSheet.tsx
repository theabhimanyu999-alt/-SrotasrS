import React from 'react';
import { useApp } from '../../state/AppContext';
import BottomSheet from './BottomSheet';
import { AlertCircle, Clock, Droplet } from 'lucide-react';

interface FastingConflictSheetProps {
  isOpen: boolean;
  onClose: () => void;
  tests?: string[];
  onPickMorning?: () => void;
  onKeepSlot?: () => void;
}

export const FastingConflictSheet: React.FC<FastingConflictSheetProps> = ({
  isOpen,
  onClose,
  tests = ['HbA1c / Fasting Blood Sugar', 'Lipid Profile'],
  onPickMorning,
  onKeepSlot,
}) => {
  const { strings } = useApp();

  const olStrings = strings.overlays?.fastingConflict || {
    title: 'Fasting guidance for your tests',
    desc: 'The following tests in your cart require 10-12 hours overnight fasting:',
    morningSlotRecommendation: 'We suggest choosing a morning slot between 06:00 AM and 09:00 AM for comfort.',
    pickMorningSlot: 'Pick a morning slot',
    keepMySlot: 'Keep my slot',
  };

  const handlePickMorning = () => {
    if (onPickMorning) onPickMorning();
    onClose();
  };

  const handleKeepSlot = () => {
    if (onKeepSlot) onKeepSlot();
    onClose();
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title={olStrings.title}>
      <div className="flex flex-col gap-4">
        <p className="text-[13px] text-[#5B7186] leading-relaxed">
          {olStrings.desc}
        </p>

        {/* Fasting tests list */}
        <div className="bg-[#F4FAFA] rounded-2xl p-3.5 border border-[#0C6478]/10 flex flex-col gap-2">
          {tests.map((t, idx) => (
            <div key={idx} className="flex items-center gap-2 text-[13px] font-bold text-[#213A58]">
              <Droplet className="w-3.5 h-3.5 text-[#0C6478] shrink-0" />
              <span>{t}</span>
            </div>
          ))}
        </div>

        {/* Morning Slot Suggestion Note */}
        <div className="p-3 bg-[#EAF6F6] rounded-2xl border border-[#0C6478]/15 flex items-start gap-2 text-xs text-[#0C6478] leading-relaxed font-medium">
          <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[#0C6478]" />
          <span>{olStrings.morningSlotRecommendation}</span>
        </div>

        {/* 52px Primary + Secondary Action Buttons */}
        <div className="w-full flex flex-col gap-2 pt-2">
          <button
            type="button"
            onClick={handlePickMorning}
            className="w-full h-[52px] rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-extrabold text-[14px] shadow-sm transition-all active:scale-[0.99]"
          >
            {olStrings.pickMorningSlot}
          </button>

          <button
            type="button"
            onClick={handleKeepSlot}
            className="w-full h-[44px] rounded-full text-[13px] font-bold text-[#5B7186] hover:bg-gray-100 transition-colors"
          >
            {olStrings.keepMySlot}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
};

export default FastingConflictSheet;
