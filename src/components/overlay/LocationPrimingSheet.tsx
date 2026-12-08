import React from 'react';
import { useApp } from '../../state/AppContext';
import { brand } from '../../config/brand';
import BottomSheet from './BottomSheet';
import { MapPin, Navigation } from 'lucide-react';

interface LocationPrimingSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onAllow?: () => void;
}

export const LocationPrimingSheet: React.FC<LocationPrimingSheetProps> = ({
  isOpen,
  onClose,
  onAllow,
}) => {
  const { strings, setSelectedPincode } = useApp();

  const olStrings = strings.overlays?.locationPriming || {
    title: 'Find labs and clinics near you',
    desc: `${brand.name} provides morning home sample collection across covered Delhi pincodes.`,
    allow: 'Allow location access',
    notNow: 'Not now',
  };

  const handleAllow = () => {
    setSelectedPincode('110016');
    if (onAllow) onAllow();
    onClose();
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title={olStrings.title}>
      <div className="flex flex-col gap-4 text-center items-center">
        <div className="w-14 h-14 rounded-2xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center mb-1">
          <MapPin className="w-7 h-7" />
        </div>

        <p className="text-[13px] text-[#5B7186] leading-relaxed max-w-[300px]">
          {olStrings.desc}
        </p>

        <div className="w-full bg-[#F4FAFA] p-3 rounded-2xl border border-[#0C6478]/10 text-left text-xs text-[#213A58]">
          <span className="font-bold text-[#0C6478] block mb-0.5">Coverage area:</span>
          <span>South Delhi Hubs (Green Park, Saket, Hauz Khas, Greater Kailash)</span>
        </div>

        {/* 52px Primary + Secondary Action Buttons */}
        <div className="w-full flex flex-col gap-2 pt-2">
          <button
            type="button"
            onClick={handleAllow}
            className="w-full h-[52px] rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-extrabold text-[14px] shadow-sm transition-all active:scale-[0.99]"
          >
            {olStrings.allow}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full h-[44px] rounded-full text-[13px] font-bold text-[#5B7186] hover:bg-gray-100 transition-colors"
          >
            {olStrings.notNow}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
};

export default LocationPrimingSheet;
