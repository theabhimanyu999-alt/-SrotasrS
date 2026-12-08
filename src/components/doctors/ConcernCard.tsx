import React from 'react';
import ImageSlot from './ImageSlot';
import { getSpecialityMeta } from '../../data/doctorsDiscovery';

export interface ConcernCardProps {
  label: string;
  specialty: string;
  language: string;
  layout?: 'carousel' | 'grid';
  onClick: () => void;
}

export const ConcernCard: React.FC<ConcernCardProps> = ({
  label,
  specialty,
  language,
  layout = 'carousel',
  onClick,
}) => {
  const spec = getSpecialityMeta(specialty);
  const specLabel = language === 'hi' ? spec.nameHi : spec.name;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${
        layout === 'carousel' ? 'w-[136px] shrink-0' : 'w-full'
      } rounded-[20px] p-2.5 bg-white doc-card-surface text-left flex flex-col gap-2 cursor-pointer active:scale-[0.98] transition-transform`}
    >
      <ImageSlot
        slot={spec.slotName}
        ratio="1:1"
        rounded="md"
        className="w-full"
        iconSize={24}
        alt={label}
      />
      <div className="min-w-0">
        <div className="text-[13.5px] leading-[17px] font-bold text-[#0B2B33] text-balance break-normal [overflow-wrap:break-word]">
          {label}
        </div>
        <div className="text-[11.5px] leading-[15px] text-[#5B7480] mt-1 break-normal [overflow-wrap:break-word]">
          {specLabel}
        </div>
      </div>
    </button>
  );
};

export default ConcernCard;
