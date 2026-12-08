import React from 'react';
import {
  ArrowLeft,
  Phone,
  MessageSquare,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import prescriptionConfig from '../../config/prescription';
import contactConfig from '../../config/contact';
import { brand } from '../../config/brand';
import { AdvisorIllustration } from './PrescriptionIllustrations';

interface S8AdvisorScreenProps {
  rxId: string;
  reason?: 'timeout' | 'unreadable' | 'user_requested' | 'error';
  onBack: () => void;
  onTrackInRecords: () => void;
  onSimulateAdvisorReturnToS4: () => void;
}

export const S8AdvisorScreen: React.FC<S8AdvisorScreenProps> = ({
  rxId,
  reason,
  onBack,
  onTrackInRecords,
  onSimulateAdvisorReturnToS4,
}) => {
  const { strings, language } = useApp();
  const t = strings.rxFlow.s8;
  const s3T = strings.rxFlow.s3;
  const rxT = strings.rxFlow;

  const currentHour = new Date().getHours();
  const isWithinAdvisorWindow =
    currentHour >= prescriptionConfig.advisorOpenHour24 &&
    currentHour < prescriptionConfig.advisorCloseHour24;

  const promiseLine = isWithinAdvisorWindow ? t.promiseWindowOpen : t.promiseAfterHours;

  const rawPhone = contactConfig.phone.replace(/[^0-9+]/g, '');
  const waNumber = contactConfig.whatsapp.replace(/[^0-9]/g, '');
  const waMsg = encodeURIComponent(
    language === 'hi'
      ? `नमस्ते ${brand.nameHi}, कृपया मेरे पर्चा ${rxId} में लिखी जाँचों की बुकिंग में मदद करें।`
      : `Hello ${brand.name}, please help me confirm tests and book from prescription ${rxId}.`
  );

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center bg-[#F4FAFA]">
      <div className="w-full max-w-[430px] h-full flex flex-col bg-[#F4FAFA] shadow-2xl overflow-hidden">
        {/* Top Bar */}
        <div className="bg-white px-4 pt-3.5 pb-2.5 flex items-center justify-between gap-2 border-b border-gray-100">
          <button
            type="button"
            onClick={onBack}
            aria-label={rxT.back}
            className="w-11 h-11 rounded-full hover:bg-gray-100 text-[#0C6478] flex items-center justify-center cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-[17px] font-extrabold text-[#213A58] font-heading truncate">
            {t.title}
          </h2>
          <div className="w-11" />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-6 flex flex-col gap-4 justify-between">
          <div className="flex flex-col items-center text-center gap-4">
            <AdvisorIllustration />

            {reason === 'timeout' && (
              <div className="w-full p-3 rounded-2xl bg-amber-50 border border-amber-200 text-[12px] font-bold text-amber-900">
                {s3T.timeoutNote}
              </div>
            )}
            {reason === 'unreadable' && (
              <div className="w-full p-3 rounded-2xl bg-amber-50 border border-amber-200 text-[12px] font-bold text-amber-900">
                {s3T.unreadableNote}
              </div>
            )}

            <h3 className="text-[20px] font-extrabold text-[#213A58] font-heading leading-snug">
              {t.headline}
            </h3>

            <div className="w-full bg-white rounded-[24px] p-4 border border-[#0C6478]/15 flex flex-col gap-3 text-left">
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#0C6478] shrink-0 mt-0.5" />
                <p className="text-[13px] font-bold text-[#213A58] leading-snug">
                  {promiseLine}
                </p>
              </div>
              <div className="flex items-start gap-2.5 pt-2 border-t border-gray-100">
                <CheckCircle2 className="w-4 h-4 text-[#1E9E6A] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[12.5px] font-extrabold text-[#15754E]">
                    {t.callbackConfirmTitle.replace('{rxId}', rxId)}
                  </div>
                  <div className="text-[11.5px] text-[#5B7186] mt-0.5">
                    {t.callbackConfirmSub}
                  </div>
                </div>
              </div>
            </div>

            {/* Chat & Call Buttons */}
            <div className="w-full flex flex-col gap-2.5 pt-1">
              <a
                href={`https://wa.me/${waNumber}?text=${waMsg}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-12 rounded-full bg-[#1E9E6A] hover:bg-[#178358] text-white font-extrabold text-[14px] flex items-center justify-center gap-2 shadow-sm"
              >
                <MessageSquare className="w-4 h-4" />
                <span>{t.chatWhatsApp}</span>
              </a>

              <a
                href={`tel:${rawPhone}`}
                className="w-full h-12 rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-extrabold text-[14px] flex items-center justify-center gap-2 shadow-sm"
              >
                <Phone className="w-4 h-4" />
                <span>{t.callTeam}</span>
              </a>
            </div>

            {/* Advisor pushes matched list back into S4 (Spec S8) */}
            <div className="w-full rounded-2xl p-3.5 bg-[#EAF6F6] border border-[#0C6478]/20 flex flex-col gap-2 text-left mt-2">
              <div className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#0C6478]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t.advisorSendListHint}</span>
              </div>
              <button
                type="button"
                onClick={onSimulateAdvisorReturnToS4}
                className="h-10 px-4 rounded-full bg-white border border-[#0C6478]/25 text-[#0C6478] text-[12px] font-extrabold cursor-pointer hover:bg-[#0C6478] hover:text-white transition-colors"
              >
                {t.advisorSendListBtn}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onTrackInRecords}
            className="w-full h-11 rounded-full bg-white border border-[#0C6478]/20 text-[#0C6478] font-extrabold text-[13.5px] cursor-pointer"
          >
            {t.trackInRecords}
          </button>
        </div>
      </div>
    </div>
  );
};

export default S8AdvisorScreen;
