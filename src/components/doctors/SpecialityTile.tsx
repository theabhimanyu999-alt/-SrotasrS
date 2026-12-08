import React from 'react';
import ImageSlot from './ImageSlot';

export interface SpecialityTileProps {
  slotName: string;
  label: string;
  selected?: boolean;
  onClick: () => void;
}

export const SpecialityTile: React.FC<SpecialityTileProps> = ({
  slotName,
  label,
  selected = false,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex flex-col items-center justify-start gap-2 text-center cursor-pointer active:scale-[0.97] transition-transform p-1"
    >
      <div
        className={`w-full max-w-[96px] aspect-square rounded-[20px] overflow-hidden ${
          selected
            ? 'ring-2 ring-[#0F5C6B] bg-[#EAF7F4]'
            : 'doc-card-surface bg-[#EAF7F4]'
        }`}
      >
        <ImageSlot slot={slotName} ratio="1:1" rounded="lg" className="w-full h-full" alt={label} />
      </div>
      <span className="text-[12.5px] leading-[16px] font-semibold text-[#0B2B33] text-balance break-normal [overflow-wrap:break-word]">
        {label}
      </span>
    </button>
  );
};

export default SpecialityTile;
