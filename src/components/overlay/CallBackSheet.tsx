import React, { useState } from 'react';
import { useApp } from '../../state/AppContext';
import BottomSheet from './BottomSheet';
import { Phone, CheckCircle2, Clock } from 'lucide-react';

interface CallBackSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: (data: { name: string; phone: string; window: string }) => void;
}

export const CallBackSheet: React.FC<CallBackSheetProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const { strings, user } = useApp();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState('');
  const [timeWindow, setTimeWindow] = useState<'Morning' | 'Afternoon' | 'Evening'>('Morning');
  const [submitted, setSubmitted] = useState(false);

  const olStrings = strings.overlays?.callBack || {
    title: 'Request a Call Back',
    desc: 'Our Delhi care team will call you to answer queries or assist with test selection.',
    nameLabel: 'Full name',
    phoneLabel: 'Phone number (10 digits)',
    windowLabel: 'Preferred time window',
    morning: 'Morning (8 AM - 12 PM)',
    afternoon: 'Afternoon (12 PM - 4 PM)',
    evening: 'Evening (4 PM - 8 PM)',
    submit: 'Request Call Back',
    submittedTitle: 'Call-back requested',
    submittedDesc: 'Our care team will reach you during your selected window.',
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.trim().length === 10 && name.trim()) {
      if (onSubmit) onSubmit({ name, phone, window: timeWindow });
      setSubmitted(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    }
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title={olStrings.title}>
      {submitted ? (
        <div className="flex flex-col items-center text-center gap-3 py-6">
          <div className="w-14 h-14 rounded-2xl bg-[#1E9E6A]/10 text-[#1E9E6A] flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-[#1E9E6A]" />
          </div>
          <h3 className="font-heading font-extrabold text-[#213A58] text-[17px]">
            {olStrings.submittedTitle}
          </h3>
          <p className="text-[13px] text-[#5B7186] max-w-[280px]">
            {olStrings.submittedDesc}
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <p className="text-[13px] text-[#5B7186] leading-relaxed">
            {olStrings.desc}
          </p>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-bold text-[#213A58]">
              {olStrings.nameLabel}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-[48px] px-4 rounded-2xl border border-gray-200 text-sm font-semibold text-[#213A58] focus:outline-none focus:border-[#0C6478]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-bold text-[#213A58]">
              {olStrings.phoneLabel}
            </label>
            <input
              type="tel"
              required
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
              placeholder="e.g. 98100 00000"
              className="w-full h-[48px] px-4 rounded-2xl border border-gray-200 text-sm font-semibold text-[#213A58] focus:outline-none focus:border-[#0C6478]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-bold text-[#213A58]">
              {olStrings.windowLabel}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Morning', 'Afternoon', 'Evening'] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setTimeWindow(w)}
                  className={`h-11 rounded-xl text-xs font-bold transition-all border ${
                    timeWindow === w
                      ? 'bg-[#0C6478] text-white border-[#0C6478] shadow-2xs'
                      : 'bg-white border-gray-200 text-[#213A58] hover:border-gray-300'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          {/* 52px Primary + Secondary Buttons */}
          <div className="w-full flex flex-col gap-2 pt-2">
            <button
              type="submit"
              disabled={phone.trim().length !== 10 || !name.trim()}
              className="w-full h-[52px] rounded-full bg-[#0C6478] disabled:opacity-40 hover:bg-[#094e5e] text-white font-extrabold text-[14px] shadow-sm transition-all active:scale-[0.99]"
            >
              {olStrings.submit}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full h-[44px] rounded-full text-[13px] font-bold text-[#5B7186] hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </BottomSheet>
  );
};

export default CallBackSheet;
