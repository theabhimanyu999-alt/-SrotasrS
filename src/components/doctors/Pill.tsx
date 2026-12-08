import React from 'react';

export interface PillProps {
  label: string;
  icon?: React.ReactNode;
  className?: string;
  onClick?: () => void;
  selected?: boolean;
  minHeight?: boolean;
}

export const Pill: React.FC<PillProps> = ({
  label,
  icon,
  className = '',
  onClick,
  selected = false,
  minHeight = false,
}) => {
  const heightClass = minHeight ? 'min-h-[44px] px-4 text-[13px]' : 'min-h-[40px] px-3.5 text-[13px]';
  const colorClass = selected
    ? 'bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]'
    : 'bg-white text-[#0B2B33] border border-[#0B2B33]/12';

  const baseClass = `inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap transition-transform ${heightClass} ${colorClass} ${className}`;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${baseClass} cursor-pointer active:scale-[0.97]`}
      >
        {icon && <span className={selected ? 'text-[#0F5C6B]' : 'text-[#5B7480]'}>{icon}</span>}
        <span>{label}</span>
      </button>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 bg-[#EAF7F4] text-[#0F5C6B] doc-small font-semibold whitespace-nowrap">
      {icon}
      <span>{label}</span>
    </span>
  );
};

export default Pill;
