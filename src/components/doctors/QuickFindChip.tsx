import React from 'react';

export interface QuickFindChipProps {
  label: string;
  icon?: React.ReactNode;
  selected?: boolean;
  onClick: () => void;
  className?: string;
}

export const QuickFindChip: React.FC<QuickFindChipProps> = ({
  label,
  icon,
  selected = false,
  onClick,
  className = '',
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-[40px] px-3.5 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer active:scale-[0.97] transition-transform ${
        selected
          ? 'bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]'
          : 'bg-white text-[#0B2B33] border border-[#0B2B33]/12'
      } ${className}`}
    >
      {icon && (
        <span className={`shrink-0 ${selected ? 'text-[#0F5C6B]' : 'text-[#0F5C6B]'}`}>
          {icon}
        </span>
      )}
      <span>{label}</span>
    </button>
  );
};

export default QuickFindChip;
