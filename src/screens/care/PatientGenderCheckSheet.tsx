import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, ArrowLeft, Check, X } from 'lucide-react';
import { useApp } from '../../state/AppContext';

interface PatientGenderCheckSheetProps {
  isOpen: boolean;
  targetGender: 'female' | 'male';
  patientName: string;
  itemName: string;
  onChooseAnother: () => void;
  onContinue: () => void;
}

export const PatientGenderCheckSheet: React.FC<PatientGenderCheckSheetProps> = ({
  isOpen,
  targetGender,
  patientName,
  itemName,
  onChooseAnother,
  onContinue,
}) => {
  const { strings, language } = useApp();

  if (!isOpen) return null;

  const targetLabel = targetGender === 'female' ? (language === 'hi' ? 'महिलाओं' : 'women') : (language === 'hi' ? 'पुरुषों' : 'men');

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs">
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
        className="w-full max-w-[430px] bg-white rounded-t-[28px] p-6 shadow-2xl flex flex-col gap-4 font-sans"
      >
        {/* Handle */}
        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto" />

        <div className="flex items-start gap-3.5 pt-1">
          <div className="w-11 h-11 rounded-2xl bg-[#FFE8B8] text-[#B25E00] flex items-center justify-center shrink-0">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-[17px] font-extrabold text-[#213A58] font-heading leading-tight">
              {strings.patientCheck?.title || 'Patient suitability check'}
            </h3>
            <p className="text-[13px] text-[#5B7186] mt-1 leading-snug">
              {language === 'hi'
                ? `यह टेस्ट आमतौर पर ${targetLabel} के लिए किया जाता है (${patientName} के लिए चुना गया)। क्या आप जारी रखना चाहते हैं?`
                : `This test is usually done for ${targetLabel}. Do you want to continue for ${patientName}?`}
            </p>
          </div>
        </div>

        {/* Item badge */}
        <div className="bg-[#F4FAFA] p-3.5 rounded-2xl border border-[#0C6478]/15 flex flex-col gap-0.5">
          <span className="text-[11px] font-bold text-[#0C6478] uppercase tracking-wider">
            Selected Item
          </span>
          <span className="text-[14px] font-bold text-[#213A58]">
            {itemName}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2 pt-2">
          <button
            type="button"
            onClick={onContinue}
            className="w-full h-[48px] rounded-full bg-[#0C6478] hover:bg-[#0C6478]/90 text-white text-[14px] font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            <Check className="w-4 h-4" />
            <span>{strings.patientCheck?.continue || 'Continue'}</span>
          </button>

          <button
            type="button"
            onClick={onChooseAnother}
            className="w-full h-[48px] rounded-full bg-gray-100 hover:bg-gray-200 text-[#213A58] text-[14px] font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{strings.patientCheck?.chooseAnother || 'Choose another test'}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default PatientGenderCheckSheet;
