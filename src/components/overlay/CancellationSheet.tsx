import React from 'react';
import BottomSheet from './BottomSheet';
import { useLanguage } from '../../context/LanguageContext';
import { useOverlay } from '../../state/OverlayContext';
import { AlertCircle } from 'lucide-react';

interface CancellationSheetProps {
  bookingId?: string;
  onConfirm?: () => void;
}

export const CancellationSheet: React.FC<CancellationSheetProps> = ({ bookingId, onConfirm }) => {
  const { t } = useLanguage();
  const { dismissActive } = useOverlay();

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    }
    dismissActive();
  };

  return (
    <BottomSheet
      title={t('overlays.cancellation.title') || 'Cancel Booking'}
      onClose={dismissActive}
    >
      <div className="space-y-5">
        <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/60 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <p className="text-sm text-neutral-700 leading-relaxed">
            {t('overlays.cancellation.feeRule') ||
              'Free cancellation up to 2 hours before your scheduled sample collection slot. Zero cancellation fee.'}
          </p>
        </div>

        {bookingId && (
          <p className="text-xs text-neutral-500">
            Booking ID: <span className="font-medium text-neutral-700">{bookingId}</span>
          </p>
        )}

        <div className="space-y-2 pt-2">
          <button
            onClick={handleConfirm}
            className="w-full h-[52px] rounded-2xl bg-[#0C6478] text-white font-medium hover:bg-[#095264] transition-colors shadow-sm"
          >
            {t('overlays.cancellation.confirm') || 'Confirm cancellation'}
          </button>
          <button
            onClick={dismissActive}
            className="w-full h-11 text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors"
          >
            {t('overlays.cancellation.keep') || 'Keep booking'}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
};

export default CancellationSheet;
