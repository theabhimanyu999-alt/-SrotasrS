import React from 'react';
import Dialog from './Dialog';
import { useLanguage } from '../../context/LanguageContext';
import { useOverlay } from '../../state/OverlayContext';
import { Users } from 'lucide-react';

interface RemoveFromCartDialogProps {
  testName?: string;
  patientName?: string;
  onConfirmRemove?: () => void;
}

export const RemoveFromCartDialog: React.FC<RemoveFromCartDialogProps> = ({
  testName = 'Test',
  patientName = 'Patient',
  onConfirmRemove,
}) => {
  const { t } = useLanguage();
  const { dismissActive } = useOverlay();

  const handleConfirm = () => {
    if (onConfirmRemove) {
      onConfirmRemove();
    }
    dismissActive();
  };

  const rawDesc =
    t('overlays.removeMultiPatient.desc') ||
    'This cart has tests for multiple family members. Remove {testName} for {patientName}?';
  const desc = rawDesc.replace('{testName}', testName).replace('{patientName}', patientName);

  return (
    <Dialog
      title={t('overlays.removeMultiPatient.title') || 'Remove test from cart'}
      onClose={dismissActive}
    >
      <div className="space-y-4">
        <div className="w-10 h-10 rounded-full bg-teal-50 border border-teal-200/60 flex items-center justify-center text-teal-700">
          <Users className="w-5 h-5" />
        </div>

        <p className="text-sm text-neutral-600 leading-relaxed">{desc}</p>

        <div className="space-y-2 pt-2">
          <button
            onClick={handleConfirm}
            className="w-full h-[52px] rounded-2xl bg-[#0C6478] text-white font-medium hover:bg-[#095264] transition-colors shadow-sm"
          >
            {t('overlays.removeMultiPatient.remove') || 'Remove'}
          </button>
          <button
            onClick={dismissActive}
            className="w-full h-10 text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors"
          >
            {t('overlays.removeMultiPatient.cancel') || 'Cancel'}
          </button>
        </div>
      </div>
    </Dialog>
  );
};

export default RemoveFromCartDialog;
