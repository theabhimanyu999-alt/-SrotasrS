import React from 'react';
import { Check } from 'lucide-react';

export interface CareThreadStep {
  id: string;
  label: string;
  detail?: string;
  status: 'done' | 'current' | 'upcoming';
}

export interface CareThreadProps {
  steps: CareThreadStep[];
  ctaLabel?: string;
  onCta?: () => void;
  className?: string;
}

export const CareThread: React.FC<CareThreadProps> = ({
  steps,
  ctaLabel,
  onCta,
  className = '',
}) => {
  return (
    <div className={`rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3 ${className}`}>
      <div className="flex flex-col">
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          const isDone = step.status === 'done';
          const isCurrent = step.status === 'current';

          return (
            <div key={step.id} className="flex items-stretch gap-3">
              <div className="flex flex-col items-center shrink-0 w-6">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${
                    isDone
                      ? 'bg-[#EAF7F4] border-[#0F5C6B]/30 text-[#0F5C6B]'
                      : isCurrent
                      ? 'bg-[#0F5C6B] border-[#0F5C6B] text-[#FFFFFF]'
                      : 'bg-white border-[#0B2B33]/15 text-[#788F99]'
                  }`}
                >
                  {isDone ? (
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  ) : (
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isCurrent ? 'bg-white' : 'bg-[#788F99]/50'
                      }`}
                    />
                  )}
                </div>
                {!isLast && (
                  <div
                    className={`w-[2px] flex-1 min-h-[18px] my-1 ${
                      isDone ? 'bg-[#0F5C6B]/30' : 'bg-[#0B2B33]/10'
                    }`}
                  />
                )}
              </div>

              <div className={`${isLast ? 'pb-0' : 'pb-3.5'} min-w-0 flex-1`}>
                <div
                  className={`doc-body leading-snug ${
                    isCurrent
                      ? 'font-bold text-[#0B2B33]'
                      : isDone
                      ? 'font-semibold text-[#0F5C6B]'
                      : 'font-medium text-[#5B7480]'
                  }`}
                >
                  {step.label}
                </div>
                {step.detail && (
                  <div className="doc-small text-[#788F99] mt-0.5 leading-snug">
                    {step.detail}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {ctaLabel && onCta && (
        <button
          type="button"
          onClick={onCta}
          className="w-full min-h-[44px] rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13.5px] font-semibold flex items-center justify-center cursor-pointer active:scale-[0.98]"
        >
          {ctaLabel}
        </button>
      )}
    </div>
  );
};

export default CareThread;
