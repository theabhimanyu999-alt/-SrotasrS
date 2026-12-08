import React, { useState } from 'react';
import { useApp } from '../../state/AppContext';
import BottomSheet from './BottomSheet';
import { CheckCircle2, Clock } from 'lucide-react';

interface PincodeResultSheetProps {
  isOpen: boolean;
  onClose: () => void;
  pincode?: string;
  isServiceable?: boolean;
}

export const PincodeResultSheet: React.FC<PincodeResultSheetProps> = ({
  isOpen,
  onClose,
  pincode = '110016',
  isServiceable = true,
}) => {
  const { strings, setSelectedPincode } = useApp();
  const [phone, setPhone] = useState('');
  const [isNotified, setIsNotified] = useState(false);

  const olStrings = strings.overlays?.pincodeResult || {
    title: 'Serviceable Area Check',
    serviceable: 'Serviceable for Home Collection',
    notServiceable: 'Coming soon to your area',
    notServiceableDesc: 'We currently operate morning collection across South Delhi pincodes. Enter your mobile number to get notified when we launch in your area.',
    phonePlaceholder: 'Enter 10-digit mobile number',
    notifyMe: 'Notify me',
    notifiedSuccess: 'Thank you. We will inform you when doorstep service arrives in your area.',
    close: 'Close',
  };

  const handleApply = () => {
    setSelectedPincode(pincode);
    onClose();
  };

  const handleNotify = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.trim().length === 10) {
      setIsNotified(true);
    }
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title={olStrings.title}>
      <div className="flex flex-col gap-4">
        {isServiceable ? (
          /* Serviceable State */
          <div className="flex flex-col items-center text-center gap-3 py-2">
            <div className="w-14 h-14 rounded-2xl bg-[#1E9E6A]/10 text-[#1E9E6A] flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-[#1E9E6A]" />
            </div>

            <div>
              <span className="tabular-nums font-black text-lg text-[#0C6478] block">
                Delhi - {pincode}
              </span>
              <h3 className="font-heading font-extrabold text-[#213A58] text-[16px] mt-0.5">
                {olStrings.serviceable}
              </h3>
              <p className="text-[12px] text-[#5B7186] mt-1 max-w-[300px]">
                {(strings.location?.availableInPincode || 'Home collection available in {pincode}').replace(
                  '{pincode}',
                  pincode
                )}{' '}
                ·{' '}
                <span className="font-semibold text-[#167950]">
                  {strings.location?.freeOn999Plus || 'Free on Rs 999+'}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={handleApply}
              className="w-full h-[52px] rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-extrabold text-[14px] shadow-sm transition-all active:scale-[0.99] mt-2"
            >
              Use this pincode
            </button>
          </div>
        ) : (
          /* Coming Soon to Your Area State with Notify Me field */
          <div className="flex flex-col items-center text-center gap-3 py-2">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <Clock className="w-8 h-8 text-amber-700" />
            </div>

            <div>
              <span className="tabular-nums font-bold text-sm text-[#5B7186] block">
                Delhi - {pincode}
              </span>
              <h3 className="font-heading font-extrabold text-[#213A58] text-[16px] mt-0.5">
                {olStrings.notServiceable}
              </h3>
              <p className="text-[12px] text-[#5B7186] mt-1 max-w-[300px] leading-relaxed">
                {olStrings.notServiceableDesc}
              </p>
            </div>

            {isNotified ? (
              <div className="w-full p-4 rounded-2xl bg-[#EAF6F6] border border-[#0C6478]/15 text-xs text-[#0C6478] font-bold">
                {olStrings.notifiedSuccess}
              </div>
            ) : (
              <form onSubmit={handleNotify} className="w-full flex flex-col gap-2 mt-1">
                <input
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder={olStrings.phonePlaceholder}
                  className="w-full h-[48px] px-4 rounded-2xl border border-gray-200 text-sm font-semibold text-[#213A58] placeholder:text-gray-400 focus:outline-none focus:border-[#0C6478]"
                />
                <button
                  type="submit"
                  disabled={phone.trim().length !== 10}
                  className="w-full h-[52px] rounded-full bg-[#0C6478] disabled:opacity-40 hover:bg-[#094e5e] text-white font-extrabold text-[14px] shadow-sm transition-all active:scale-[0.99]"
                >
                  {olStrings.notifyMe}
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full h-[42px] rounded-full text-[13px] font-bold text-[#5B7186] hover:bg-gray-100 transition-colors"
            >
              {olStrings.close}
            </button>
          </div>
        )}
      </div>
    </BottomSheet>
  );
};

export default PincodeResultSheet;
