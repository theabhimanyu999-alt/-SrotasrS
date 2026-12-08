import React from 'react';
import { useApp } from '../../state/AppContext';
import BottomSheet from './BottomSheet';
import AuroraGraphic from '../AuroraGraphic';
import { Phone, RefreshCw, Banknote } from 'lucide-react';

interface PaymentFailedSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onRetry?: () => void;
  onPayLater?: () => void;
}

export const PaymentFailedSheet: React.FC<PaymentFailedSheetProps> = ({
  isOpen,
  onClose,
  onRetry,
  onPayLater,
}) => {
  const { strings } = useApp();

  const olStrings = strings.overlays?.paymentFailed || {
    title: 'Payment could not be completed',
    desc: 'Your cart items and scheduled slot are safe. No amount was deducted from your account. You can retry payment, pay in person at sample collection, or speak with our team.',
    retry: 'Retry payment',
    payLater: 'Pay at collection',
    callUs: 'Call helpline: 011-4000-2000',
  };

  const handleRetry = () => {
    if (onRetry) onRetry();
    onClose();
  };

  const handlePayLater = () => {
    if (onPayLater) onPayLater();
    onClose();
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title={olStrings.title}>
      <div className="flex flex-col gap-4 text-center items-center">
        {/* Error state graphic */}
        <div className="py-1">
          <AuroraGraphic
            name="state-error-generic"
            width={72}
            height={72}
            aspect="w-18 h-18"
            className="!rounded-2xl"
          />
        </div>

        <p className="text-[13px] text-[#5B7186] leading-relaxed max-w-[320px]">
          {olStrings.desc}
        </p>

        {/* 52px Primary + Secondary Buttons */}
        <div className="w-full flex flex-col gap-2.5 pt-2">
          <button
            type="button"
            onClick={handleRetry}
            className="w-full h-[52px] rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-extrabold text-[14px] flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99]"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{olStrings.retry}</span>
          </button>

          <button
            type="button"
            onClick={handlePayLater}
            className="w-full h-[52px] rounded-full bg-[#EAF6F6] text-[#0C6478] hover:bg-[#0C6478]/15 border border-[#0C6478]/20 font-extrabold text-[14px] flex items-center justify-center gap-2 transition-all"
          >
            <Banknote className="w-4 h-4" />
            <span>{olStrings.payLater}</span>
          </button>

          <a
            href="tel:01140002000"
            className="w-full h-[44px] rounded-full text-[13px] font-bold text-[#5B7186] hover:bg-gray-100 flex items-center justify-center gap-1.5 transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>{olStrings.callUs}</span>
          </a>
        </div>
      </div>
    </BottomSheet>
  );
};

export default PaymentFailedSheet;
