import React from 'react';
import { useApp } from '../../state/AppContext';
import BottomSheet from './BottomSheet';
import { Bell, Clock, FileText, CheckCircle2 } from 'lucide-react';

interface NotificationPrimingSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onAllow?: () => void;
}

export const NotificationPrimingSheet: React.FC<NotificationPrimingSheetProps> = ({
  isOpen,
  onClose,
  onAllow,
}) => {
  const { strings } = useApp();

  const olStrings = strings.overlays?.notificationPriming || {
    title: 'Get sample and report updates',
    desc: 'Stay informed on collector arrival times, laboratory processing, and report delivery.',
    allow: 'Allow notifications',
    notNow: 'Not now',
  };

  const handleAllow = () => {
    if (onAllow) onAllow();
    onClose();
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title={olStrings.title}>
      <div className="flex flex-col gap-4 text-center items-center">
        <div className="w-14 h-14 rounded-2xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center mb-1">
          <Bell className="w-7 h-7" />
        </div>

        <p className="text-[13px] text-[#5B7186] leading-relaxed max-w-[310px]">
          {olStrings.desc}
        </p>

        {/* 3 bullet reasons */}
        <div className="w-full bg-[#F4FAFA] p-3.5 rounded-2xl border border-[#0C6478]/10 text-left text-xs text-[#213A58] flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#0C6478] shrink-0" />
            <span>Phlebotomist arrival alert with verification OTP</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#0C6478] shrink-0" />
            <span>Cold-chain transit & lab sample reception</span>
          </div>
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#0C6478] shrink-0" />
            <span>Report Story delivery with visual range analysis</span>
          </div>
        </div>

        {/* 52px Primary + Secondary Action Buttons */}
        <div className="w-full flex flex-col gap-2 pt-2">
          <button
            type="button"
            onClick={handleAllow}
            className="w-full h-[52px] rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-extrabold text-[14px] shadow-sm transition-all active:scale-[0.99]"
          >
            {olStrings.allow}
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

export default NotificationPrimingSheet;
