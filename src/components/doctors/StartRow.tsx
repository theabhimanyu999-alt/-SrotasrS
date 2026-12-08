import React from 'react';
import { ChevronRight } from 'lucide-react';
import ImageSlot from './ImageSlot';

export interface StartRowProps {
  slot: string;
  title: string;
  subtitle: string;
  onClick: () => void;
}

export const StartRow: React.FC<StartRowProps> = ({
  slot,
  title,
  subtitle,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full min-h-[76px] p-3 rounded-[20px] bg-white doc-card-surface flex items-center gap-3.5 text-left cursor-pointer active:scale-[0.99] transition-transform"
    >
      <div className="w-14 h-14 shrink-0">
        <ImageSlot slot={slot} ratio="1:1" rounded="md" className="w-14 h-14" />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="doc-card-title text-[#0B2B33] leading-[22px]">
          {title}
        </h3>
        <p className="doc-small text-[#5B7480] mt-0.5">{subtitle}</p>
      </div>

      <ChevronRight className="w-5 h-5 text-[#0F5C6B] shrink-0" />
    </button>
  );
};

export default StartRow;
