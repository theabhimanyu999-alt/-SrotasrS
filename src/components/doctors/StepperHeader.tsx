import React from 'react';
import { ArrowLeft } from 'lucide-react';

export interface StepperHeaderProps {
  title: string;
  stepLabel?: string;
  currentStep: number;
  totalDots?: number;
  onBack: () => void;
  rightSlot?: React.ReactNode;
}

export const StepperHeader: React.FC<StepperHeaderProps> = ({
  title,
  stepLabel,
  currentStep,
  totalDots = 3,
  onBack,
  rightSlot,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-2.5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/[0.08] flex items-center justify-center text-[#0B2B33] cursor-pointer shrink-0 active:scale-[0.95]"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h1 className="doc-title text-[19px] leading-[24px] text-[#0B2B33]">
            {title}
          </h1>
          {stepLabel && (
            <p className="doc-small text-[#5B7480]">{stepLabel}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {rightSlot}
        <div
          className="flex items-center gap-1.5"
          role="progressbar"
          aria-valuenow={currentStep}
          aria-valuemin={1}
          aria-valuemax={totalDots}
        >
          {Array.from({ length: totalDots }).map((_, idx) => {
            const active = idx + 1 === currentStep;
            const completed = idx + 1 < currentStep;
            return (
              <span
                key={idx}
                className={`h-2 rounded-full transition-all duration-200 motion-reduce:transition-none ${
                  active
                    ? 'w-5 bg-[#0F5C6B]'
                    : completed
                    ? 'w-2 bg-[#0F5C6B]/50'
                    : 'w-2 bg-[#0B2B33]/15'
                }`}
              />
            );
          })}
        </div>
      </div>
    </header>
  );
};

export default StepperHeader;
