import React from 'react';
import { AlertCircle, Phone, RefreshCw } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { Button, Header } from '../../components/ui';

export interface PaymentFailedPageProps {
  reason?: string;
}

export const PaymentFailedPage: React.FC<PaymentFailedPageProps> = ({ reason }) => {
  const { popNav, pushNav, openHelp } = useApp();

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
      <Header variant="plain" title="Payment Status" onBack={popNav} />
      <div className="px-4 py-8 flex-1 flex flex-col items-center justify-center text-center gap-4">
        <div className="w-16 h-16 rounded-[20px] bg-[#D64545]/10 text-[#D64545] flex items-center justify-center">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-[20px] font-bold text-[#0B2B33] font-heading">
          Payment could not complete
        </h2>
        <p className="text-[13.5px] text-[#5B7480] max-w-[300px] leading-relaxed">
          {reason || 'Your cart and chosen slot are saved. If any amount was debited, it will auto-refund in 3–5 business days.'}
        </p>
        <div className="w-full max-w-[320px] flex flex-col gap-2.5 mt-2">
          <Button variant="primary" fullWidth onClick={() => pushNav({ type: 'reviewPayPage' })}>
            <RefreshCw className="w-4 h-4" />
            <span>Retry Payment</span>
          </Button>
          <Button
            variant="secondary"
            fullWidth
            onClick={() => openHelp({ context: 'Payment Status', preselected: 'call' })}
          >
            <Phone className="w-4 h-4" />
            <span>Talk to Care Desk</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PaymentFailedPage;
