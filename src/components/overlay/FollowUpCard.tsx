import React from 'react';
import BottomSheet from './BottomSheet';
import { useLanguage } from '../../context/LanguageContext';
import { useOverlay } from '../../state/OverlayContext';
import { Stethoscope, ArrowRight } from 'lucide-react';

interface FollowUpCardProps {
  onViewDetails?: () => void;
}

export const FollowUpCard: React.FC<FollowUpCardProps> = ({ onViewDetails }) => {
  const { t } = useLanguage();
  const { dismissActive } = useOverlay();

  const handleView = () => {
    dismissActive();
    if (onViewDetails) {
      onViewDetails();
    }
  };

  return (
    <BottomSheet
      title={t('overlays.followUpCard.title') || 'Doctor follow-up'}
      onClose={dismissActive}
    >
      <div className="space-y-5">
        <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-100 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-teal-700 shadow-xs shrink-0">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-neutral-900">
              {t('overlays.followUpCard.heading') || 'Your doctor suggested this test'}
            </h4>
            <p className="text-xs text-neutral-600 leading-relaxed">
              {t('overlays.followUpCard.desc') ||
                'Recommended by Dr. Anita Verma for your periodic checkup review'}
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-neutral-200/80 bg-neutral-50/50 flex items-center justify-between">
          <span className="text-sm font-medium text-neutral-800">
            {t('overlays.followUpCard.testName') || 'HbA1c (Glycated Hemoglobin)'}
          </span>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-100/70 text-teal-800">
            Doctor prescribed
          </span>
        </div>

        <div className="space-y-2 pt-2">
          <button
            onClick={handleView}
            className="w-full h-[52px] rounded-2xl bg-[#0C6478] text-white font-medium hover:bg-[#095264] transition-colors shadow-sm flex items-center justify-center gap-2"
          >
            <span>{t('overlays.followUpCard.viewDetails') || 'View test details'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={dismissActive}
            className="w-full h-10 text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors"
          >
            {t('overlays.rateUs.close') || 'Close'}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
};

export default FollowUpCard;
