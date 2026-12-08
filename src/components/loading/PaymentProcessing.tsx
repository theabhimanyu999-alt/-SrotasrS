import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { PhoneCall, ShieldCheck } from 'lucide-react';
import BrandLoader from './BrandLoader';
import { useApp } from '../../state/AppContext';
import { AssetImage } from '../AssetImage';

export interface PaymentProcessingProps {
  onComplete: () => void;
  amount?: number;
  duration?: number; // total duration in ms, defaults to 4800ms
}

export const PaymentProcessing: React.FC<PaymentProcessingProps> = ({
  onComplete,
  amount,
  duration = 4800,
}) => {
  const { strings } = useApp();
  const shouldReduceMotion = useReducedMotion();

  const statusLines = [
    (strings as any).payment?.contactingBank || 'Contacting your bank',
    (strings as any).payment?.confirmingPayment || 'Confirming your payment',
    (strings as any).payment?.bookingSlot || 'Booking your slot',
  ];

  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [showCallSupport, setShowCallSupport] = useState(false);

  // Cycle status lines every 1.5s
  useEffect(() => {
    const statusInterval = setInterval(() => {
      setCurrentLineIndex((prev) => (prev + 1) % statusLines.length);
    }, 1500);

    // Show "Taking longer than usual? Call us" after 8 seconds
    const supportTimer = setTimeout(() => {
      setShowCallSupport(true);
    }, 8000);

    // Complete callback
    const completionTimer = setTimeout(() => {
      onComplete();
    }, duration);

    return () => {
      clearInterval(statusInterval);
      clearTimeout(supportTimer);
      clearTimeout(completionTimer);
    };
  }, [duration, onComplete, statusLines.length]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Payment Processing"
      className="fixed inset-0 z-50 bg-[#F4FAFA] flex flex-col items-center justify-between p-6 select-none font-sans overflow-hidden"
    >
      {/* Top Security Header */}
      <div className="w-full max-w-[390px] pt-4 flex items-center justify-center gap-1.5 text-xs text-[#0C6478] font-bold">
        <ShieldCheck className="w-4 h-4 text-[#1E9E6A]" />
        <span>End-to-End Encrypted Healthcare Checkout</span>
      </div>

      {/* Center Brand Animation & Tube Filling */}
      <div className="flex flex-col items-center justify-center gap-6 my-auto max-w-[360px] text-center">
        {/* BrandLoader (120) */}
        <BrandLoader size={120} />

        {/* Looping illustration of a test tube filling */}
        <div className="relative w-28 h-28 flex items-center justify-center">
          <svg viewBox="0 0 100 100" className="w-24 h-24" aria-hidden="true">
            <defs>
              <linearGradient id="tubeFluid" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#0C6478" />
                <stop offset="60%" stopColor="#09D1C7" />
                <stop offset="100%" stopColor="#46DFB1" />
              </linearGradient>
              <clipPath id="tubeInnerClip">
                {/* Test tube inner shape */}
                <path d="M 40 18 L 40 70 A 10 10 0 0 0 60 70 L 60 18 Z" />
              </clipPath>
            </defs>

            {/* Tube Rim & Glass Body */}
            <path
              d="M 36 16 L 64 16 M 38 18 L 40 18 L 40 70 A 10 10 0 0 0 60 70 L 60 18 L 62 18"
              fill="none"
              stroke="#213A58"
              strokeWidth="3"
              strokeLinecap="round"
            />

            {/* Measurement tick marks */}
            <line x1="40" y1="32" x2="46" y2="32" stroke="#5B7186" strokeWidth="2" strokeLinecap="round" />
            <line x1="40" y1="44" x2="48" y2="44" stroke="#5B7186" strokeWidth="2" strokeLinecap="round" />
            <line x1="40" y1="56" x2="46" y2="56" stroke="#5B7186" strokeWidth="2" strokeLinecap="round" />

            {/* Rising Fluid inside Tube */}
            <g clipPath="url(#tubeInnerClip)">
              {shouldReduceMotion ? (
                <rect x="36" y="40" width="28" height="42" fill="url(#tubeFluid)" opacity="0.8" />
              ) : (
                <motion.rect
                  x="36"
                  width="28"
                  fill="url(#tubeFluid)"
                  initial={{ y: 80, height: 0 }}
                  animate={{
                    y: [80, 30, 30, 80],
                    height: [0, 52, 52, 0],
                  }}
                  transition={{
                    duration: 1.8,
                    repeat: Infinity,
                    ease: [0.22, 1, 0.36, 1],
                    times: [0, 0.7, 0.85, 1],
                  }}
                />
              )}
            </g>

            {/* Surface bubble highlight */}
            <circle cx="50" cy="62" r="2" fill="#FFFFFF" opacity="0.6" />
            <circle cx="46" cy="50" r="1.5" fill="#FFFFFF" opacity="0.5" />
          </svg>
        </div>

        {/* Amount line (if passed) */}
        {amount && (
          <div className="text-sm font-extrabold text-[#213A58] font-heading tabular-nums">
            ₹{amount.toLocaleString('en-IN')}
          </div>
        )}

        {/* Real Status Lines (NO percentage, NO progress bar) */}
        <div className="h-8 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={currentLineIndex}
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="text-[15px] font-bold text-[#0C6478]"
            >
              {statusLines[currentLineIndex]}
            </motion.p>
          </AnimatePresence>
        </div>

        <p className="text-xs text-[#5B7186] max-w-[280px]">
          Please keep this window open while we secure your Delhi lab booking.
        </p>
      </div>

      {/* Support link after 8 seconds */}
      <div className="w-full max-w-[390px] pb-4 flex flex-col items-center">
        {showCallSupport && (
          <motion.a
            href="tel:+911140001234"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0C6478] bg-[#EAF6F6] px-4 py-2 rounded-full border border-[#0C6478]/15 hover:bg-[#0C6478] hover:text-white transition-all shadow-2xs"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Taking longer than usual? Call us</span>
          </motion.a>
        )}
      </div>
    </div>
  );
};

export default PaymentProcessing;
