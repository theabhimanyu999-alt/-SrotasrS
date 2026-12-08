import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { Banner, Button, Chip, Header } from '../../components/ui';

export interface CancelBookingPageProps {
  orderId: string;
}

const REASONS = [
  'Need to change date or time',
  'Doctor changed advised tests',
  'Booked by mistake',
  'Fasting was not completed',
  'Other reason',
];

export const CancelBookingPage: React.FC<CancelBookingPageProps> = ({ orderId }) => {
  const { cancelOrder, popNav, pushNav, language } = useApp();
  const [reason, setReason] = useState(REASONS[0]);

  const handleConfirmCancel = () => {
    cancelOrder(orderId);
    popNav();
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-32">
      <Header
        variant="plain"
        title={language === 'hi' ? 'बुकिंग रद्द करें' : 'Cancel Booking'}
        subtitle={`Booking ${orderId}`}
        onBack={popNav}
      />

      <div className="px-4 py-4 flex flex-col gap-4">
        <Banner
          variant="info"
          title="Need a different time instead?"
          message="You can reschedule your slot for free without cancelling your booking."
          actionLabel="Reschedule"
          onAction={() => pushNav({ type: 'reschedulePage', orderId })}
        />

        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex flex-col gap-3">
          <span className="text-[13px] font-bold text-[#0B2B33]">
            Why would you like to cancel?
          </span>
          <div className="flex flex-col gap-2">
            {REASONS.map((r) => (
              <Chip
                key={r}
                label={r}
                variant="choice"
                selected={reason === r}
                onClick={() => setReason(r)}
                className="w-full justify-start"
              />
            ))}
          </div>
        </div>

        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex items-start gap-2.5 text-[12.5px] text-[#5B7480]">
          <AlertTriangle className="w-4 h-4 text-[#F4A62A] shrink-0 mt-0.5" />
          <span>
            Full refund is initiated automatically to your original payment method within 3–5 business days.
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          <Button variant="danger" fullWidth onClick={handleConfirmCancel}>
            Confirm Cancellation
          </Button>
          <Button variant="secondary" fullWidth onClick={popNav}>
            Keep Booking
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CancelBookingPage;
