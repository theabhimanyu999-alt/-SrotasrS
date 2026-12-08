import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';

export interface OrderTrackerStep {
  title: string;
  subtitle?: string;
}

export interface OrderTrackerIndicatorProps {
  steps: OrderTrackerStep[];
  currentStatus: string;
  className?: string;
}

export const OrderTrackerIndicator: React.FC<OrderTrackerIndicatorProps> = ({
  steps,
  currentStatus,
  className = '',
}) => {
  const shouldReduceMotion = useReducedMotion();

  // Determine current active step index strictly based on real order status
  const currentStepIndex = Math.max(
    0,
    steps.findIndex((s) => s.title.toLowerCase() === currentStatus.toLowerCase())
  );

  return (
    <div className={`relative flex flex-col gap-6 pl-8 font-sans ${className}`}>
      {steps.map((step, idx) => {
        const isCompleted = idx < currentStepIndex;
        const isCurrent = idx === currentStepIndex;
        const isFuture = idx > currentStepIndex;
        const isLast = idx === steps.length - 1;

        return (
          <div key={step.title} className="relative flex items-start gap-3.5">
            {/* Vertical connector line to next step */}
            {!isLast && (
              <div
                className="absolute -left-5 top-7 bottom-0 w-1 flex justify-center pointer-events-none"
                style={{ height: 'calc(100% + 8px)' }}
              >
                {isCompleted ? (
                  /* Completed step line: Solid green */
                  <div className="w-0.5 h-full bg-[#1E9E6A]" />
                ) : isCurrent ? (
                  /* Line from current step to next step: Moving Dashes */
                  <svg className="w-1 h-full overflow-visible" preserveAspectRatio="none">
                    <line
                      x1="2"
                      y1="0"
                      x2="2"
                      y2="100%"
                      stroke="#0C6478"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                      className="opacity-70"
                    />
                    {!shouldReduceMotion && (
                      <motion.line
                        x1="2"
                        y1="0"
                        x2="2"
                        y2="100%"
                        stroke="#46DFB1"
                        strokeWidth="2"
                        strokeDasharray="4 4"
                        initial={{ strokeDashoffset: 0 }}
                        animate={{ strokeDashoffset: -16 }}
                        transition={{
                          duration: 1.2,
                          repeat: Infinity,
                          ease: 'linear',
                        }}
                      />
                    )}
                  </svg>
                ) : (
                  /* Future step line: Muted static dashed line */
                  <div className="w-0.5 h-full border-l border-dashed border-gray-300" />
                )}
              </div>
            )}

            {/* Step Marker */}
            <div className="absolute -left-8 top-0.5 flex items-center justify-center">
              {isCompleted ? (
                /* Completed Checkmark */
                <div className="w-6 h-6 rounded-full bg-[#1E9E6A] text-white flex items-center justify-center shadow-2xs">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              ) : isCurrent ? (
                /* Current step has a pulsing dot (scale 1 to 1.4, 1.6s) */
                <div className="relative w-6 h-6 flex items-center justify-center">
                  {/* Outer Pulsing Aura Ring */}
                  {shouldReduceMotion ? (
                    <div className="absolute inset-0 rounded-full bg-[#46DFB1]/30 opacity-70" />
                  ) : (
                    <motion.div
                      className="absolute inset-0 rounded-full bg-[#46DFB1]"
                      initial={{ scale: 1, opacity: 0.6 }}
                      animate={{
                        scale: [1, 1.4, 1],
                        opacity: [0.6, 0.15, 0.6],
                      }}
                      transition={{
                        duration: 1.6,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    />
                  )}

                  {/* Inner Solid Teal Core with white dot */}
                  <div className="relative z-10 w-4 h-4 rounded-full bg-[#0C6478] flex items-center justify-center shadow-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  </div>
                </div>
              ) : (
                /* Future hollow marker */
                <div className="w-5 h-5 rounded-full bg-white border-2 border-gray-300" />
              )}
            </div>

            {/* Step Text Info */}
            <div className="min-w-0">
              <h4
                className={`text-[14px] leading-tight ${
                  isCurrent
                    ? 'font-extrabold text-[#0C6478]'
                    : isCompleted
                    ? 'font-bold text-[#213A58]'
                    : 'font-medium text-[#5B7186]'
                }`}
              >
                {step.title}
              </h4>
              {step.subtitle && (
                <p className="text-[12px] text-[#5B7186] mt-0.5">
                  {step.subtitle}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default OrderTrackerIndicator;
