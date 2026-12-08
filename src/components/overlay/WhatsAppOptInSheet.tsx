import React from 'react';
import { useApp } from '../../state/AppContext';
import BottomSheet from './BottomSheet';
import { MessageCircle, ShieldCheck } from 'lucide-react';

interface WhatsAppOptInSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onTurnOn?: () => void;
}

export const WhatsAppOptInSheet: React.FC<WhatsAppOptInSheetProps> = ({
  isOpen,
  onClose,
  onTurnOn,
}) => {
  const { strings } = useApp();

  const olStrings = strings.overlays?.whatsAppOptIn || {
    title: 'Get updates on WhatsApp',
    desc: 'Receive phlebotomist arrival updates, sample transit alerts, and laboratory reports directly on WhatsApp.',
    stopLine: 'You can stop anytime.',
    turnOn: 'Turn on WhatsApp updates',
    notNow: 'Not now',
  };

  const handleTurnOn = () => {
    if (onTurnOn) onTurnOn();
    onClose();
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title={olStrings.title}>
      <div className="flex flex-col gap-4 text-center items-center">
        <div className="w-14 h-14 rounded-2xl bg-[#1E9E6A]/10 text-[#1E9E6A] flex items-center justify-center mb-1">
          <MessageCircle className="w-7 h-7" />
        </div>

        <p className="text-[13px] text-[#5B7186] leading-relaxed max-w-[310px]">
          {olStrings.desc}
        </p>

        {/* Clear reassurance line */}
        <div className="w-full bg-[#EAF6F6] p-3 rounded-2xl border border-[#0C6478]/15 flex items-center justify-center gap-2 text-xs text-[#0C6478] font-bold">
          <ShieldCheck className="w-4 h-4 text-[#0C6478] shrink-0" />
          <span>{olStrings.stopLine}</span>
        </div>

        {/* 52px Primary + Secondary Action Buttons */}
        <div className="w-full flex flex-col gap-2 pt-2">
          <button
            type="button"
            onClick={handleTurnOn}
            className="w-full h-[52px] rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-extrabold text-[14px] shadow-sm transition-all active:scale-[0.99]"
          >
            {olStrings.turnOn}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full h-[44px] rounded-full text-[13px] font-bold text-[#5B7186] hover:bg-gray-100 transition-colors"
          >
            {olStrings.notNow}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
};

export default WhatsAppOptInSheet;
