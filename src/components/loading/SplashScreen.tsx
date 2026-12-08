import React, { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { brand } from '../../config/brand';

export interface SplashScreenProps {
  language?: 'en' | 'hi';
}

const S_CURVE_PATH =
  'M46 18C46 8 18 8 18 22C18 36 46 28 46 42C46 56 18 56 18 46';

export const SplashScreen: React.FC<SplashScreenProps> = ({ language = 'en' }) => {
  const shouldReduceMotion = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const strokeGradId = `srotas-splash-stroke-${uid}`;
  const tagline = language === 'hi' ? brand.taglineHi : brand.tagline;

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center p-6 text-center select-none"
      style={{
        background: 'linear-gradient(155deg, #213A58 0%, #0C6478 58%, #09979E 100%)',
      }}
      role="status"
      aria-label={language === 'hi' ? brand.nameHi : brand.name}
    >
      <div className="w-full max-w-[430px] flex flex-col items-center justify-center">
        <div className="flex items-center gap-3.5">
          <svg
            width={56}
            height={56}
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0 overflow-visible"
          >
            <defs>
              <linearGradient
                id={strokeGradId}
                gradientUnits="userSpaceOnUse"
                x1="14"
                y1="56"
                x2="50"
                y2="8"
              >
                <stop offset="0%" stopColor="#9FE9E2" />
                <stop offset="100%" stopColor="#FFFFFF" />
              </linearGradient>
            </defs>

            {shouldReduceMotion ? (
              <>
                <path
                  d={S_CURVE_PATH}
                  fill="none"
                  stroke={`url(#${strokeGradId})`}
                  strokeWidth={7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="46" cy="18" r="5.2" fill="#F2B84B" />
              </>
            ) : (
              <>
                <motion.path
                  d={S_CURVE_PATH}
                  fill="none"
                  stroke={`url(#${strokeGradId})`}
                  strokeWidth={7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="165"
                  initial={{ strokeDashoffset: 165 }}
                  animate={{ strokeDashoffset: 0 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.circle
                  cx="46"
                  cy="18"
                  r="5.2"
                  fill="#F2B84B"
                  style={{ transformOrigin: '46px 18px' }}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: [0, 1.18, 1], opacity: 1 }}
                  transition={{ delay: 0.85, duration: 0.2, ease: 'easeOut' }}
                />
              </>
            )}
          </svg>

          {shouldReduceMotion ? (
            <span
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontWeight: 700,
                letterSpacing: '-0.03em',
                fontSize: '46px',
                lineHeight: 0.92,
                color: '#FFFFFF',
              }}
            >
              {brand.wordmark}
            </span>
          ) : (
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.0, duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontWeight: 700,
                letterSpacing: '-0.03em',
                fontSize: '46px',
                lineHeight: 0.92,
                color: '#FFFFFF',
              }}
            >
              {brand.wordmark}
            </motion.span>
          )}
        </div>

        {shouldReduceMotion ? (
          <p className="mt-4 text-[13px] text-white/85 font-medium tracking-wide">
            {tagline}
          </p>
        ) : (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.12, duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 text-[13px] text-white/85 font-medium tracking-wide"
          >
            {tagline}
          </motion.p>
        )}
      </div>
    </div>
  );
};

export default SplashScreen;
