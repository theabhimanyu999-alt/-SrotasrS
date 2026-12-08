import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import AssetImage from '../AssetImage';

export interface BehindYourReportProps {
  className?: string;
  titleOverride?: string;
}

export const BehindYourReport: React.FC<BehindYourReportProps> = ({
  className = '',
  titleOverride,
}) => {
  const { strings, language, openReportStory } = useApp();
  const shouldReduceMotion = useReducedMotion();
  const showcaseStrings = strings.showcase || {};

  const scenes = [
    {
      id: 'transit',
      asset: 'scene-sample-transit' as const,
      title: showcaseStrings.sceneTransit || 'Temperature-monitored sample transit',
      desc: showcaseStrings.sceneTransitDesc || 'Sealed cold-chain transport directly to the testing laboratory',
    },
    {
      id: 'processing',
      asset: 'scene-lab-processing' as const,
      title: showcaseStrings.sceneProcessing || 'Automated barcode processing',
      desc: showcaseStrings.sceneProcessingDesc || 'Barcoded tubes scanned and analyzed with clinical protocols',
    },
    {
      id: 'ready',
      asset: 'scene-report-ready' as const,
      title: showcaseStrings.sceneReady || 'Double-check pathologist sign-off',
      desc: showcaseStrings.sceneReadyDesc || 'Every parameter reviewed by clinical pathologists before release',
    },
  ];

  return (
    <div className={`flex flex-col gap-3.5 ${className}`}>
      <div className="px-0.5">
        <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
          {titleOverride || showcaseStrings.behindReportTitle || 'Behind your report'}
        </h3>
        <span className="text-[12px] text-[#5B7186] block">
          {showcaseStrings.behindReportSubtitle || 'How your sample travels through our care chain'}
        </span>
      </div>

      {/* 3 Scene Cards with horizontal snap carousel on mobile */}
      <div className="flex gap-3.5 overflow-x-auto pb-1 no-scrollbar snap-x">
        {scenes.map((scene, idx) => (
          <motion.button
            key={scene.id}
            type="button"
            onClick={openReportStory}
            initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: shouldReduceMotion ? 0 : idx * 0.08 }}
            className="snap-start shrink-0 w-[270px] relative rounded-[24px] overflow-hidden border border-[#0C6478]/15 hover:border-[#0C6478]/40 shadow-[0_4px_16px_rgba(12,100,120,0.06)] bg-[#213A58] aspect-[4/3] flex flex-col justify-end text-left cursor-pointer active:scale-[0.99] group"
          >
            {/* Background Image */}
            <div className="absolute inset-0">
              <AssetImage
                name={scene.asset}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Scrim Bottom (Gradient from transparent to deep dark teal) */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E2E]/90 via-[#0B1E2E]/40 to-transparent pointer-events-none" />

            {/* Glass Chip Caption */}
            <div className="relative z-10 p-3.5 m-2.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 text-white shadow-sm flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-extrabold tracking-wider uppercase text-[#80EE98] font-heading">
                  {language === 'hi' ? `चरण ${idx + 1}` : `Stage 0${idx + 1}`}
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-white/80 group-hover:translate-x-0.5 transition-transform" />
              </div>
              <h4 className="text-[13px] font-bold leading-tight font-heading text-white line-clamp-1">
                {scene.title}
              </h4>
              <p className="text-[11px] text-white/90 leading-tight line-clamp-2">
                {scene.desc}
              </p>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default BehindYourReport;
