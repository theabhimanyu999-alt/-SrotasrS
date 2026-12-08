import React from 'react';
import { Check } from 'lucide-react';

interface PrescriptionStepperProps {
  current: 1 | 2 | 3; // 1 = Scan, 2 = Tests, 3 = Book
  labels: {
    scan: string;
    tests: string;
    book: string;
  };
}

export const PrescriptionStepper: React.FC<PrescriptionStepperProps> = ({ current, labels }) => {
  const steps: Array<{ id: 1 | 2 | 3; label: string }> = [
    { id: 1, label: labels.scan },
    { id: 2, label: labels.tests },
    { id: 3, label: labels.book },
  ];

  return (
    <div className="flex items-center justify-center gap-2 py-2 px-4 bg-[#F4FAFA] border-b border-[#0C6478]/10">
      {steps.map((step, idx) => {
        const done = step.id < current;
        const active = step.id === current;
        return (
          <React.Fragment key={step.id}>
            <div className="flex items-center gap-1.5">
              <span
                className={`w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center transition-colors ${
                  done
                    ? 'bg-[#1E9E6A] text-white'
                    : active
                    ? 'bg-[#0C6478] text-white'
                    : 'bg-[#D9EAEB] text-[#5B7186]'
                }`}
              >
                {done ? <Check className="w-3 h-3" /> : step.id}
              </span>
              <span
                className={`text-[12px] font-bold whitespace-nowrap ${
                  active ? 'text-[#0C6478]' : done ? 'text-[#1E9E6A]' : 'text-[#5B7186]'
                }`}
              >
                {step.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <span
                className={`h-0.5 w-6 rounded-full ${
                  step.id < current ? 'bg-[#1E9E6A]' : 'bg-[#D9EAEB]'
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default PrescriptionStepper;
