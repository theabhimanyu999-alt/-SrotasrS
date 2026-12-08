import React, { useState } from 'react';
import { useApp } from '../../state/AppContext';
import BottomSheet from './BottomSheet';
import { Check } from 'lucide-react';

interface LanguageSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LanguageSheet: React.FC<LanguageSheetProps> = ({ isOpen, onClose }) => {
  const { language, setLanguage, strings } = useApp();
  const [selectedLang, setSelectedLang] = useState<'en' | 'hi'>(language);

  const olStrings = strings.overlays?.language || {
    title: 'Choose language',
    desc: 'Select your preferred language for tests and reports',
    en: 'English',
    hi: 'हिंदी',
    save: 'Save & Continue',
  };

  const handleSave = () => {
    setLanguage(selectedLang);
    onClose();
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title={olStrings.title}
    >
      <div className="flex flex-col gap-4">
        <p className="text-[13px] text-[#5B7186] leading-relaxed">
          {olStrings.desc}
        </p>

        {/* Language Options */}
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => setSelectedLang('en')}
            className={`w-full p-4 rounded-2xl border flex items-center justify-between text-left transition-all ${
              selectedLang === 'en'
                ? 'border-[#0C6478] bg-[#EAF6F6]/60 shadow-2xs'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <div>
              <span className="font-extrabold text-[15px] text-[#213A58] block">
                {olStrings.en}
              </span>
              <span className="text-[11px] text-[#5B7186]">
                Default application language
              </span>
            </div>
            {selectedLang === 'en' && (
              <div className="w-6 h-6 rounded-full bg-[#0C6478] text-white flex items-center justify-center">
                <Check className="w-3.5 h-3.5" />
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSelectedLang('hi')}
            className={`w-full p-4 rounded-2xl border flex items-center justify-between text-left transition-all ${
              selectedLang === 'hi'
                ? 'border-[#0C6478] bg-[#EAF6F6]/60 shadow-2xs'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <div>
              <span className="font-extrabold text-[15px] text-[#213A58] block">
                {olStrings.hi}
              </span>
              <span className="text-[11px] text-[#5B7186]">
                हिंदी भाषा में रिपोर्ट और टेस्ट
              </span>
            </div>
            {selectedLang === 'hi' && (
              <div className="w-6 h-6 rounded-full bg-[#0C6478] text-white flex items-center justify-center">
                <Check className="w-3.5 h-3.5" />
              </div>
            )}
          </button>
        </div>

        {/* 52px Primary Action Button */}
        <div className="pt-2">
          <button
            type="button"
            onClick={handleSave}
            className="w-full h-[52px] rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-extrabold text-[14px] shadow-sm transition-all active:scale-[0.99]"
          >
            {olStrings.save}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
};

export default LanguageSheet;
