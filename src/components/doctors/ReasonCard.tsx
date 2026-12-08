import React from 'react';
import ImageSlot from './ImageSlot';

export interface ReasonCardProps {
  slotName: string;
  title: string;
  subtitle: string;
  onClick: () => void;
}

export const ReasonCard: React.FC<ReasonCardProps> = ({
  slotName,
  title,
  subtitle,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full min-h-[132px] rounded-[20px] p-2.5 bg-white doc-card-surface text-left flex flex-col justify-between gap-2 cursor-pointer active:scale-[0.98] transition-transform"
    >
      <ImageSlot
        slot={slotName}
        ratio="wide"
        rounded="md"
        className="w-full h-[72px] shrink-0"
        iconSize={24}
        alt={title}
      />
      <div className="min-w-0 px-0.5 pb-0.5">
        <div className="text-[14px] leading-[18px] font-bold text-[#0B2B33] break-normal [overflow-wrap:break-word]">
          {title}
        </div>
        <div className="text-[11.5px] leading-[15px] text-[#5B7480] mt-0.5 break-normal [overflow-wrap:break-word]">
          {subtitle}
        </div>
      </div>
    </button>
  );
};

export default ReasonCard;
