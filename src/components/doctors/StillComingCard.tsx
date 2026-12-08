import React, { useState } from 'react';
import { Clock } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { srotasServices } from '../../services';
import type { AppointmentRecord } from '../../services/types';
import { splitVisitDateAndTime } from '../../data/doctorsDiscovery';

export interface StillComingCardProps {
  appointment: AppointmentRecord;
  onResponded?: (stillComing: boolean) => void;
  className?: string;
}

export const StillComingCard: React.FC<StillComingCardProps> = ({
  appointment,
  onResponded,
  className = '',
}) => {
  const { language, strings, refreshAppointments, refreshNotifications } = useApp();
  const docCopy = strings.doctorsSection || ({} as any);
  const [submitting, setSubmitting] = useState(false);

  const { timeLabel } = splitVisitDateAndTime(appointment.slot, appointment.date);
  const promptText = (
    docCopy.stillComingSub ||
    'You booked Pay at clinic for {doctor} at {time}. Tap Yes so we keep your slot ready.'
  )
    .replace('{doctor}', appointment.doctorName)
    .replace('{time}', timeLabel);

  const handleAnswer = (stillComing: boolean) => {
    if (submitting) return;
    setSubmitting(true);
    srotasServices.booking.handleStillComingResponse(appointment.id, stillComing);
    refreshAppointments();
    refreshNotifications();
    setSubmitting(false);
    if (onResponded) {
      onResponded(stillComing);
    }
  };

  return (
    <div
      className={`rounded-[20px] p-4 bg-white border border-[#A86A0A]/35 shadow-[0_4px_16px_rgba(11,43,51,0.06)] flex flex-col gap-3 ${className}`}
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
          <Clock className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="doc-card-title text-[#0B2B33]">
            {docCopy.stillComingQuestion ||
              (language === 'hi' ? 'क्या आप आ रहे हैं?' : 'Still coming?')}
          </h3>
          <p className="doc-small text-[#5B7480] mt-1 leading-snug">{promptText}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          disabled={submitting}
          onClick={() => handleAnswer(true)}
          className="min-h-[44px] px-4 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13.5px] font-semibold cursor-pointer active:scale-[0.98] disabled:opacity-60"
        >
          {docCopy.yesComingBtn || (language === 'hi' ? 'हाँ' : 'Yes')}
        </button>
        <button
          type="button"
          disabled={submitting}
          onClick={() => handleAnswer(false)}
          className="min-h-[44px] px-4 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13.5px] font-semibold cursor-pointer active:scale-[0.98] disabled:opacity-60"
        >
          {docCopy.noCancelBtn || (language === 'hi' ? 'नहीं' : 'No')}
        </button>
      </div>
    </div>
  );
};

export default StillComingCard;
