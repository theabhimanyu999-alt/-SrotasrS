import React from 'react';
import { CheckCircle2, FileCheck2, MessageSquare, Clock } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { SuccessStampIllustration } from './PrescriptionIllustrations';

interface S7ConfirmationScreenProps {
  orderId: string;
  rxId: string;
  slotLabel: string;
  isPartnerCallback: boolean;
  onTrackProgress: () => void;
  onDone: () => void;
}

export const S7ConfirmationScreen: React.FC<S7ConfirmationScreenProps> = ({
  orderId,
  rxId,
  slotLabel,
  isPartnerCallback,
  onTrackProgress,
  onDone,
}) => {
  const { strings } = useApp();
  const t = strings.rxFlow.s7;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center bg-[#F4FAFA]">
      <div className="w-full max-w-[430px] h-full flex flex-col bg-[#F4FAFA] shadow-2xl overflow-y-auto px-5 py-8 justify-between gap-6">
        <div className="flex flex-col items-center text-center gap-4">
          <SuccessStampIllustration />

          <span className="px-3 py-1 rounded-full bg-[#1E9E6A]/15 text-[#15754E] text-[11.5px] font-extrabold">
            {isPartnerCallback ? t.callbackBadge : t.badge}
          </span>

          <h2 className="text-[22px] font-extrabold text-[#213A58] font-heading leading-tight">
            {isPartnerCallback ? t.callbackTitle : t.title}
          </h2>

          {/* ID & Confirmation Pills Card */}
          <div className="w-full bg-white rounded-[24px] p-4 border border-[#0C6478]/15 shadow-xs flex flex-col gap-3 text-left">
            <div className="grid grid-cols-2 gap-3 pb-3 border-b border-gray-100">
              <div>
                <div className="text-[11px] font-semibold text-[#5B7186]">{t.orderIdLabel}</div>
                <div className="text-[14px] font-black text-[#0C6478] font-mono">{orderId}</div>
              </div>
              <div>
                <div className="text-[11px] font-semibold text-[#5B7186]">{t.rxIdLabel}</div>
                <div className="text-[14px] font-black text-[#213A58] font-mono">{rxId}</div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[12.5px] font-bold text-[#15754E]">
              <FileCheck2 className="w-4 h-4 shrink-0" />
              <span>{t.savedInRecords}</span>
            </div>

            <div className="flex items-center gap-2 text-[12.5px] font-bold text-[#0C6478]">
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span>{t.whatsAppSent}</span>
            </div>
          </div>

          {/* What Happens Next Timeline */}
          <div className="w-full bg-white rounded-[24px] p-4 border border-[#0C6478]/12 text-left flex flex-col gap-3">
            <div className="flex items-center gap-2 text-[13.5px] font-extrabold text-[#213A58] font-heading">
              <Clock className="w-4 h-4 text-[#0C6478]" />
              <span>{t.nextHeading}</span>
            </div>
            {[
              t.nextStep1,
              isPartnerCallback ? t.nextPartnerStep2 : t.nextStep2.replace('{slot}', slotLabel),
              t.nextStep3,
            ].map((step, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#1E9E6A] shrink-0 mt-0.5" />
                <span className="text-[12.5px] font-semibold text-[#213A58] leading-snug">
                  {step}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col gap-2.5 pb-2">
          <button
            type="button"
            onClick={onTrackProgress}
            className="w-full h-12 rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-extrabold text-[14px] shadow-md cursor-pointer"
          >
            {t.trackProgress}
          </button>
          <button
            type="button"
            onClick={onDone}
            className="w-full h-11 rounded-full bg-white border border-[#0C6478]/20 text-[#0C6478] font-extrabold text-[13.5px] cursor-pointer"
          >
            {t.doneBtn}
          </button>
        </div>
      </div>
    </div>
  );
};

export default S7ConfirmationScreen;
