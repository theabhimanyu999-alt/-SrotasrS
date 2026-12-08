import React from 'react';
import { Clock } from 'lucide-react';

export interface SlotChipProps {
  label: string;
  state?: 'idle' | 'selected' | 'disabled' | 'held';
  onClick?: () => void;
  className?: string;
}

export const SlotChip: React.FC<SlotChipProps> = ({
  label,
  state = 'idle',
  onClick,
  className = '',
}) => {
  const isDisabled = state === 'disabled';
  const isSelected = state === 'selected';
  const isHeld = state === 'held';

  const variantClasses = isDisabled
    ? 'bg-white text-[#788F99] border border-[#0B2B33]/10 cursor-not-allowed line-through'
    : isSelected
    ? 'bg-[#0F5C6B] text-[#FFFFFF] border border-[#0F5C6B] cursor-pointer'
    : isHeld
    ? 'bg-white text-[#A86A0A] border border-[#A86A0A]/40 cursor-pointer'
    : 'bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]/15 cursor-pointer active:scale-[0.97]';

  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={onClick}
      className={`min-h-[44px] px-3.5 rounded-full text-[13px] font-semibold tabular-nums inline-flex items-center justify-center gap-1.5 transition-transform duration-150 ${variantClasses} ${className}`}
    >
      {isHeld && <Clock className="w-3.5 h-3.5 shrink-0 text-[#A86A0A]" />}
      <span>{label}</span>
    </button>
  );
};

export default SlotChip;
