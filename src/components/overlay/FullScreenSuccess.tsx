import React, { useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { CheckCircle2, ArrowRight, X, Clock, ShieldCheck, FileText, Calendar } from 'lucide-react';
import AuroraGraphic from '../AuroraGraphic';
import ReferCard from '../share/ReferCard';

export interface FullScreenSuccessProps {
  isOpen: boolean;
  onClose: () => void;
  orderId?: string;
  onTrackOrder?: () => void;
  title?: string;
  whatHappensNext?: string;
  step1?: string;
  step2?: string;
  step3?: string;
  trackOrderLabel?: string;
}

export const FullScreenSuccess: React.FC<FullScreenSuccessProps> = ({
  isOpen,
  onClose,
  orderId = 'ORD-8921',
  onTrackOrder,
  title = 'Booking Confirmed',
  whatHappensNext = 'What happens next',
  step1 = 'Phlebotomist Imran assigned for your morning slot',
  step2 = 'Doorstep sample collection with sterile sealed vacutainer kit',
  step3 = 'Report ready in about 12-24h',
  trackOrderLabel = 'Track in Care Flow',
}) => {
  const shouldReduceMotion = useReducedMotion();

  // Floating celebratory confetti particles (strictly only on this overlay!)
  const confettiParticles = useMemo(() => {
    const colors = ['#0C6478', '#15919B', '#46DFB1', '#80EE98', '#FF8FA3', '#FFD166'];
    return Array.from({ length: 28 }).map((_, i) => ({
      id: i,
      x: (i * 14) % 100, // percentage across width
      delay: (i % 6) * 0.12,
      duration: 2.2 + (i % 4) * 0.4,
      size: 6 + (i % 3) * 3,
      color: colors[i % colors.length],
      rotation: (i * 45) % 360,
    }));
  }, []);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-60 bg-[#F4FAFA] flex flex-col items-center justify-between overflow-hidden select-none">
        {/* Confetti Container (particles drift downward) */}
        {!shouldReduceMotion && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
            {confettiParticles.map((p) => (
              <motion.div
                key={p.id}
                initial={{ y: -20, opacity: 1, rotate: p.rotation }}
                animate={{
                  y: '105vh',
                  opacity: [1, 1, 0],
                  rotate: p.rotation + 360,
                }}
                transition={{
                  duration: p.duration,
                  delay: p.delay,
                  ease: 'easeOut',
                }}
                style={{
                  position: 'absolute',
                  left: `${p.x}%`,
                  width: `${p.size}px`,
                  height: `${p.size * 0.7}px`,
                  backgroundColor: p.color,
                  borderRadius: p.id % 2 === 0 ? '2px' : '50%',
                }}
              />
            ))}
          </div>
        )}

        {/* Content Max-Width 430px Centered */}
        <div className="w-full max-w-[430px] min-h-screen flex flex-col justify-between p-5 relative z-10">
          {/* Top Bar with Dismiss */}
          <div className="flex items-center justify-between pt-2">
            <span className="text-[11px] font-bold text-[#0C6478] uppercase tracking-wider bg-[#EAF6F6] px-3 py-1 rounded-full border border-[#0C6478]/15">
              Booking Ref: {orderId}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white text-gray-500 hover:bg-gray-100 flex items-center justify-center transition-colors shadow-2xs border border-gray-200"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Central Hero: Graphic + Heading */}
          <div className="flex flex-col items-center text-center my-auto py-6">
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { scale: 0.8, opacity: 0 }}
              animate={shouldReduceMotion ? { opacity: 1 } : { scale: 1, opacity: 1 }}
              transition={{ type: 'spring', damping: 20, stiffness: 280 }}
              className="relative p-3 mb-3"
            >
              <AuroraGraphic
                name="success-booked"
                width={84}
                height={84}
                aspect="w-[84px] h-[84px]"
                className="!rounded-full shadow-md"
              />
            </motion.div>

            <h1 className="text-[24px] font-extrabold text-[#213A58] font-heading tracking-tight">
              {title}
            </h1>
            <p className="text-[13px] text-[#5B7186] mt-1 max-w-[280px]">
              Doorstep phlebotomist Imran has been assigned for your chosen slot.
            </p>

            {/* What Happens Next Card */}
            <div className="w-full bg-white rounded-[24px] p-5 mt-6 border border-[#0C6478]/12 shadow-sm text-left flex flex-col gap-3.5">
              <span className="text-[12px] font-extrabold text-[#213A58] uppercase tracking-wider font-heading block">
                {whatHappensNext}
              </span>

              <div className="flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#EAF6F6] text-[#0C6478] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </div>
                  <p className="text-[13px] text-[#213A58] leading-snug">
                    {step1}
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#EAF6F6] text-[#0C6478] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </div>
                  <p className="text-[13px] text-[#213A58] leading-snug">
                    {step2}
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#EAF6F6] text-[#0C6478] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </div>
                  <p className="text-[13px] text-[#213A58] leading-snug">
                    {step3}
                  </p>
                </div>
              </div>
            </div>

            {/* Refer a friend / share touchpoint (Prompt E5) */}
            <ReferCard className="w-full mt-4 text-left" />
          </div>

          {/* Bottom Actions: 52px Primary Button & Secondary Close */}
          <div className="flex flex-col gap-2.5 pb-4">
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onTrackOrder) onTrackOrder();
              }}
              className="w-full h-[52px] rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-extrabold text-[14px] flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99]"
            >
              <span>{trackOrderLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full h-[44px] rounded-full text-[13px] font-bold text-[#5B7186] hover:bg-gray-200/50 transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </AnimatePresence>
  );
};

export default FullScreenSuccess;
