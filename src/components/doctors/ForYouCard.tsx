import React from 'react';
import { CalendarCheck2, FileText, Sparkles } from 'lucide-react';

export type ForYouVariant = 'report' | 'reviewed' | 'upload';

export interface ForYouCardProps {
  variant: ForYouVariant;
  title: string;
  subtitle: string;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

export const ForYouCard: React.FC<ForYouCardProps> = ({
  variant,
  title,
  subtitle,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
}) => {
  const Icon =
    variant === 'report' ? FileText : variant === 'reviewed' ? CalendarCheck2 : Sparkles;

  return (
    <div className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-[#0F5C6B]" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="doc-card-title text-[#0B2B33]">{title}</h3>
          <p className="doc-body text-[#5B7480] mt-0.5">{subtitle}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onPrimary}
          className="min-h-[44px] px-4 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13.5px] font-semibold inline-flex items-center justify-center cursor-pointer active:scale-[0.98]"
        >
          {primaryLabel}
        </button>

        {secondaryLabel && onSecondary && (
          <button
            type="button"
            onClick={onSecondary}
            className="min-h-[44px] px-4 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13.5px] font-semibold inline-flex items-center justify-center cursor-pointer active:scale-[0.98]"
          >
            {secondaryLabel}
          </button>
        )}
      </div>
    </div>
  );
};

export default ForYouCard;
