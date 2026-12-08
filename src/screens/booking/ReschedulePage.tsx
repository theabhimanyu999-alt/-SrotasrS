import React, { useMemo, useState } from 'react';
import { Calendar, Check, Clock } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import dataService from '../../data/dataService';
import { formatUiDate } from '../../utils/formatters';
import { BottomActionBar, Chip, Header } from '../../components/ui';

export interface ReschedulePageProps {
  orderId: string;
}

export const ReschedulePage: React.FC<ReschedulePageProps> = ({ orderId }) => {
  const { orders, rescheduleOrder, popNav, language } = useApp();
  const order = orders.find((o) => o.id === orderId);
  const slots = useMemo(() => dataService.getHomeSlots(), []);
  const dateOptions = useMemo(() => {
    const base = new Date();
    return [0, 1, 2].map((offset) => {
      const d = new Date(base);
      d.setDate(base.getDate() + offset);
      return formatUiDate(d);
    });
  }, []);

  const [selectedDate, setSelectedDate] = useState(
    order?.date ? formatUiDate(order.date) : dateOptions[1]
  );
  const [selectedSlot, setSelectedSlot] = useState(order?.slot || slots[0] || '07:00-08:00');
  const [done, setDone] = useState(false);

  const handleConfirm = () => {
    if (order) {
      rescheduleOrder(order.id, `${selectedDate} • ${selectedSlot}`);
    }
    setDone(true);
    setTimeout(() => popNav(), 700);
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-36">
      <Header
        variant="plain"
        title={language === 'hi' ? 'स्लॉट बदलें' : 'Reschedule Slot'}
        subtitle={`Booking ${orderId}`}
        onBack={popNav}
      />

      <div className="px-4 py-4 flex flex-col gap-4">
        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[13px] font-bold text-[#0B2B33]">
            <Calendar className="w-4 h-4 text-[#0F5C6B]" />
            <span>Select day</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {dateOptions.map((d) => (
              <Chip
                key={d}
                label={d}
                variant="choice"
                selected={selectedDate === d}
                onClick={() => setSelectedDate(d)}
              />
            ))}
          </div>
        </div>

        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[13px] font-bold text-[#0B2B33]">
            <Clock className="w-4 h-4 text-[#0F5C6B]" />
            <span>Select new time slot</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {slots.map((slot) => (
              <Chip
                key={slot}
                label={slot}
                variant="choice"
                selected={selectedSlot === slot}
                onClick={() => setSelectedSlot(slot)}
                className="justify-center"
              />
            ))}
          </div>
        </div>

        {done && (
          <div className="p-4 rounded-[18px] bg-[#D6F3EA] text-[#0B3C49] flex items-center gap-2 text-[13px] font-bold">
            <Check className="w-4 h-4 text-[#1E9E6A]" />
            <span>Slot updated to {selectedDate} • {selectedSlot}</span>
          </div>
        )}
      </div>

      <BottomActionBar
        ctaLabel={language === 'hi' ? 'नया स्लॉट कन्फर्म करें' : 'Confirm New Slot'}
        onCtaClick={handleConfirm}
        withBottomNavOffset
      />
    </div>
  );
};

export default ReschedulePage;
