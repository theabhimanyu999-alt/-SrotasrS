import React from 'react';
import { CheckCircle2, ClipboardList, Home, ShieldCheck } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { formatUiDate } from '../../utils/formatters';
import { Button, StepList, StreamLines } from '../../components/ui';

export interface BookingConfirmedPageProps {
  orderId: string;
}

export const BookingConfirmedPage: React.FC<BookingConfirmedPageProps> = ({ orderId }) => {
  const { orders, pushNav, resetNav, setActiveTab, language } = useApp();
  const order = orders.find((o) => o.id === orderId) || orders[0];

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
      <div
        className="relative overflow-hidden px-5 pt-10 pb-8 text-white rounded-b-[28px]"
        style={{ background: 'var(--gradient-header)' }}
      >
        <StreamLines />
        <div className="relative z-10 flex flex-col items-center text-center gap-3">
          <div className="w-16 h-16 rounded-full bg-[#1E9E6A] text-white flex items-center justify-center shadow-[var(--shadow-e2)]">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-[22px] font-bold font-heading">
            {language === 'hi' ? 'बुकिंग की पुष्टि हो गई' : 'Booking Confirmed'}
          </h1>
          <p className="text-[13px] text-white/90">
            Booking ID: <strong className="font-mono">{order?.id || orderId}</strong>
          </p>
          {order?.slot && (
            <span className="px-3.5 py-1.5 rounded-full bg-white/15 text-[12px] font-semibold">
              {formatUiDate(order.date)} • {order.slot}
            </span>
          )}
        </div>
      </div>

      <div className="px-4 py-5 flex flex-col gap-4">
        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-3">
          <h2 className="text-[15px] font-bold text-[#0B2B33] font-heading">
            {language === 'hi' ? 'आगे क्या होगा' : 'What happens next'}
          </h2>
          <StepList
            steps={[
              {
                title: 'Phlebotomist assigned',
                subtitle: 'Trained technician arrives in your chosen slot with sealed kit.',
              },
              {
                title: 'Tested at a partner lab',
                subtitle: 'Samples reach our partner lab in temperature-controlled bags.',
              },
              {
                title: 'Report Story ready',
                subtitle: 'Track live status and view your plain-language Report Story.',
              },
            ]}
          />
        </div>

        <div className="flex items-center gap-2 text-[12px] text-[#5B7480] px-1">
          <ShieldCheck className="w-4 h-4 text-[#0F5C6B] shrink-0" />
          <span>Share collection OTP 4829 only when the technician arrives.</span>
        </div>

        <div className="flex flex-col gap-2.5 mt-1">
          <Button
            variant="primary"
            fullWidth
            onClick={() => pushNav({ type: 'orderDetail', orderId: order?.id || orderId })}
          >
            <ClipboardList className="w-4 h-4" />
            <span>{language === 'hi' ? 'बुकिंग ट्रैक करें' : 'Track Booking'}</span>
          </Button>
          <Button
            variant="secondary"
            fullWidth
            onClick={() => {
              resetNav();
              setActiveTab('home');
            }}
          >
            <Home className="w-4 h-4" />
            <span>{language === 'hi' ? 'होम पर जाएं' : 'Back to Home'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmedPage;
