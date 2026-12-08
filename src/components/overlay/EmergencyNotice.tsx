import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { PhoneCall } from 'lucide-react';

interface EmergencyNoticeProps {
  className?: string;
}

export const EmergencyNotice: React.FC<EmergencyNoticeProps> = ({ className = '' }) => {
  const { t } = useLanguage();

  return (
    <div
      className={`p-3 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-center justify-between gap-3 text-rose-950 ${className}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center shrink-0 text-rose-700">
          <PhoneCall className="w-4 h-4" />
        </div>
        <p className="text-xs font-semibold leading-snug">
          {t('overlays.emergencyNotice.text') || 'If this is an emergency, call 112.'}
        </p>
      </div>

      <a
        href="tel:112"
        className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shrink-0 transition-colors"
      >
        112
      </a>
    </div>
  );
};

export default EmergencyNotice;
