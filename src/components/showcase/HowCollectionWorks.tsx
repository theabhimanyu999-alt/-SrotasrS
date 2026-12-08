import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useApp } from '../../state/AppContext';
import AssetImage from '../AssetImage';

export interface HowCollectionWorksProps {
  className?: string;
}

export const HowCollectionWorks: React.FC<HowCollectionWorksProps> = ({
  className = '',
}) => {
  const { strings, language, navigate } = useApp();
  const shouldReduceMotion = useReducedMotion();
  const showcaseStrings = strings.showcase || {};

  const steps = [
    {
      num: '1',
      asset: 'step-book' as const,
      title: showcaseStrings.step1Title || 'Book your test',
      desc: showcaseStrings.step1Desc || 'Select individual tests or checkups',
      onClick: () => navigate('tests'),
    },
    {
      num: '2',
      asset: 'step-collector' as const,
      title: showcaseStrings.step2Title || 'Give your sample at home or at a lab',
      desc: showcaseStrings.step2Desc || 'Trained phlebotomist visit or walk-in centre',
      onClick: () => navigate('journeys'),
    },
    {
      num: '3',
      asset: 'step-sample' as const,
      title: showcaseStrings.step3Title || 'Tested at a partner lab',
      desc: showcaseStrings.step3Desc || 'Standardized clinical processing',
      onClick: () => navigate('aboutSubpage', { subpage: 'partnerStandards' }),
    },
    {
      num: '4',
      asset: 'step-report' as const,
      title: showcaseStrings.step4Title || 'Get your report',
      desc: showcaseStrings.step4Desc || 'Shared as soon as analysis is complete',
      onClick: () => navigate('records'),
    },
  ];

  return (
    <div className={`flex flex-col gap-3.5 ${className}`}>
      <div className="px-0.5">
        <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
          {showcaseStrings.howCollectionTitle || (language === 'hi' ? 'कलेक्शन कैसे होता है' : 'How collection works')}
        </h3>
        <span className="text-[12px] text-[#5B7186] block truncate">
          {showcaseStrings.howCollectionSubtitle || (language === 'hi' ? 'चार आसान कदम' : 'Four simple steps')}
        </span>
      </div>

      <div className="bg-white rounded-[24px] p-4.5 border border-[#0C6478]/12 shadow-[0_2px_12px_rgba(12,100,120,0.05)] relative overflow-hidden">
        {/* Animated Connecting Line that draws as it enters the viewport */}
        <div className="relative">
          {/* Track line (hidden on very small stacked, visible on strip) */}
          <div className="hidden sm:block absolute top-7 left-12 right-12 h-0.5 bg-[#EAF6F6] pointer-events-none z-0">
            <motion.div
              initial={{ scaleX: shouldReduceMotion ? 1 : 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: 'left' }}
              className="h-full bg-gradient-to-r from-[#0C6478] via-[#15919B] to-[#46DFB1]"
            />
          </div>

          {/* 4 Steps Horizontal / Grid Layout */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 relative z-1">
            {steps.map((step, idx) => (
              <motion.button
                key={step.num}
                type="button"
                onClick={step.onClick}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: shouldReduceMotion ? 0 : idx * 0.08 }}
                className="flex flex-col items-center text-center p-2 rounded-2xl bg-[#F4FAFA]/60 hover:bg-[#EAF6F6] sm:bg-transparent sm:hover:bg-[#F4FAFA] transition-colors cursor-pointer active:scale-[0.98]"
              >
                {/* Step badge & Asset Image */}
                <div className="relative mb-2">
                  <div className="w-14 h-14 rounded-2xl overflow-hidden border border-[#0C6478]/15 bg-white shadow-2xs">
                    <AssetImage
                      name={step.asset}
                      size={56}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-[#0C6478] text-white text-[11px] font-black flex items-center justify-center font-heading shadow-xs">
                    {step.num}
                  </span>
                </div>

                <h4 className="text-[13px] font-extrabold text-[#213A58] leading-tight font-heading min-h-[32px] flex items-center justify-center">
                  {step.title}
                </h4>
                <p className="text-[11px] text-[#5B7186] mt-1 leading-snug">
                  {step.desc}
                </p>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HowCollectionWorks;
