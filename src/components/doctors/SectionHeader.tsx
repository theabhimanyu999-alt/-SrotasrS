import React from 'react';
import { ChevronRight } from 'lucide-react';

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div className={`flex items-start justify-between gap-3 ${className}`}>
      <div className="min-w-0 flex-1">
        <h2 className="doc-section text-[#0B2B33]">{title}</h2>
        {subtitle && (
          <p className="doc-small text-[#5B7480] mt-0.5">{subtitle}</p>
        )}
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="min-h-[44px] px-2 -mr-2 text-[13px] font-semibold text-[#0F5C6B] inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
        >
          <span>{actionLabel}</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      )}
    </div>
  );
};

export default SectionHeader;
