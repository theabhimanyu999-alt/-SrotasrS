import React from 'react';
import { Check, Globe } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import Logo from '../../components/Logo';
import { Button, Header, StreamLines } from '../../components/ui';

export interface LanguagePageProps {
  isOnboarding?: boolean;
  onContinue?: () => void;
}

export const LanguagePage: React.FC<LanguagePageProps> = ({
  isOnboarding = false,
  onContinue,
}) => {
  const { language, setLanguage, strings, popNav } = useApp();

  const handleSelect = (lang: 'en' | 'hi') => {
    setLanguage(lang);
    if (!isOnboarding) {
      popNav();
    }
  };

  if (isOnboarding) {
    return (
      <div
        className="min-h-screen w-full flex flex-col justify-between p-6 text-white relative overflow-hidden"
        style={{ background: 'var(--gradient-header)' }}
      >
        <StreamLines />
        <div className="relative z-10 pt-10 flex flex-col items-center text-center gap-3">
          <Logo variant="lockup" size={38} className="brightness-0 invert" />
          <p className="text-[13px] text-[#D6F3EA] max-w-[260px]">
            Trusted blood tests, preventive checkups, and clinic doctors across Delhi NCR
          </p>
        </div>

        <div className="relative z-10 w-full max-w-[400px] mx-auto bg-white rounded-[28px] p-5 text-[#0B2B33] shadow-[var(--shadow-e3)] flex flex-col gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-[18px] font-bold font-heading">Choose Language</h1>
              <p className="text-[12px] text-[#5B7480]">अपनी पसंदीदा भाषा चुनें</p>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            {([
              { id: 'en', title: 'English', sub: 'Interface & plain-language reports in English' },
              { id: 'hi', title: 'हिन्दी (Hindi)', sub: 'पूरा ऐप और रिपोर्ट की जानकारी हिन्दी में' },
            ] as const).map((opt) => {
              const active = language === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLanguage(opt.id)}
                  className={`p-4 rounded-[18px] border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                    active ? 'border-2 border-[#0F5C6B] bg-[#EAF7F4]' : 'border-[#DCE8EA] bg-white'
                  }`}
                >
                  <div>
                    <div className="text-[15px] font-bold text-[#0B2B33]">{opt.title}</div>
                    <div className="text-[12px] text-[#5B7480] mt-0.5">{opt.sub}</div>
                  </div>
                  {active && (
                    <span className="w-6 h-6 rounded-full bg-[#0F5C6B] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <Button variant="primary" fullWidth onClick={onContinue}>
            {language === 'hi' ? 'आगे बढ़ें' : 'Continue'}
          </Button>
        </div>

        <div className="relative z-10 pb-4 text-center text-[12px] text-white/90">
          {strings.overlays?.language?.freeLineShort || 'Free home collection on Rs 999+'}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
      <Header
        variant="plain"
        title={language === 'hi' ? 'भाषा चुनें' : 'Choose Language'}
        subtitle="English / हिन्दी"
        onBack={popNav}
      />

      <div className="px-4 py-4 flex flex-col gap-3">
        {([
          { id: 'en', title: 'English', sub: 'Default app language' },
          { id: 'hi', title: 'हिन्दी (Hindi)', sub: 'सम्पूर्ण इंटरफ़ेस हिन्दी में' },
        ] as const).map((opt) => {
          const active = language === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelect(opt.id)}
              className={`p-4 rounded-[18px] border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                active ? 'border-2 border-[#0F5C6B] bg-[#EAF7F4]' : 'border-[#DCE8EA] bg-white'
              }`}
            >
              <div>
                <div className="text-[15px] font-bold text-[#0B2B33]">{opt.title}</div>
                <div className="text-[12.5px] text-[#5B7480] mt-0.5">{opt.sub}</div>
              </div>
              {active && (
                <span className="w-6 h-6 rounded-full bg-[#0F5C6B] text-white flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default LanguagePage;
