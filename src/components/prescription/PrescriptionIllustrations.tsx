import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface SampleProps {
  labels: {
    doctor: string;
    date: string;
    patient: string;
    tests: string;
  };
}

export const ValidPrescriptionSample: React.FC<SampleProps> = ({ labels }) => {
  return (
    <div className="rounded-2xl bg-[#E8F6F6] border border-[#0C6478]/15 p-3">
      <div className="bg-white rounded-xl border border-[#0C6478]/12 p-3 shadow-xs relative overflow-hidden">
        {/* Decorative top accent */}
        <div className="h-1 w-full bg-gradient-to-r from-[#0C6478] via-[#15919B] to-[#80EE98] rounded-full mb-2.5" />

        {/* Header Row: 1 Doctor + 2 Date */}
        <div className="flex items-start justify-between gap-2 pb-2 border-b border-dashed border-[#0C6478]/15">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#EAF6F6] text-[#0C6478] text-[9.5px] font-extrabold mb-1">
              <span>1</span>
              <span className="truncate">{labels.doctor}</span>
            </div>
            <div className="h-2.5 w-28 rounded bg-[#213A58]/15" />
            <div className="h-2 w-20 rounded bg-[#5B7186]/15 mt-1" />
          </div>
          <div className="text-right shrink-0">
            <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#EAF6F6] text-[#0C6478] text-[9.5px] font-extrabold mb-1">
              <span>2</span>
              <span>{labels.date}</span>
            </div>
            <div className="h-2.5 w-14 rounded bg-[#213A58]/15 ml-auto" />
          </div>
        </div>

        {/* Patient Row: 3 */}
        <div className="py-2 border-b border-dashed border-[#0C6478]/15 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#EAF6F6] text-[#0C6478] text-[9.5px] font-extrabold shrink-0">
            <span>3</span>
            <span>{labels.patient}</span>
          </div>
          <div className="h-2.5 flex-1 max-w-[120px] rounded bg-[#213A58]/12" />
        </div>

        {/* Rx Section: 4 Advised tests */}
        <div className="pt-2.5 flex items-start gap-2.5">
          <span className="text-[16px] font-black text-[#0C6478] leading-none font-serif shrink-0">
            Rx
          </span>
          <div className="flex-1 min-w-0">
            <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#1E9E6A]/12 text-[#1E9E6A] text-[9.5px] font-extrabold mb-1.5">
              <span>4</span>
              <span>{labels.tests}</span>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0C6478]" />
                <span className="text-[11px] font-bold text-[#213A58] font-mono">CBC, HbA1c</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0C6478]" />
                <span className="text-[11px] font-bold text-[#213A58] font-mono">Thyroid Profile (TFT)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ExamplesProps {
  goodLabel: string;
  badLabel: string;
  items: Array<{
    kind: 'good' | 'cropped' | 'blurry' | 'glare';
    title: string;
    desc: string;
  }>;
}

export const PhotoQualityExamples: React.FC<ExamplesProps> = ({ goodLabel, badLabel, items }) => {
  return (
    <div className="grid grid-cols-2 gap-2">
      {items.map((item) => {
        const isGood = item.kind === 'good';
        return (
          <div
            key={item.kind}
            className={`rounded-xl p-2.5 border text-left flex flex-col gap-1.5 ${
              isGood
                ? 'bg-[#1E9E6A]/6 border-[#1E9E6A]/30'
                : 'bg-rose-50/70 border-rose-200/80'
            }`}
          >
            {/* Visual Mini Preview */}
            <div className="h-14 rounded-lg bg-white border border-black/8 relative overflow-hidden flex items-center justify-center p-1.5">
              {item.kind === 'good' && (
                <svg viewBox="0 0 80 48" className="w-full h-full" aria-hidden="true">
                  <rect x="8" y="4" width="64" height="40" rx="4" fill="#F4FAFA" stroke="#0C6478" strokeWidth="1.4" />
                  <line x1="14" y1="12" x2="40" y2="12" stroke="#0C6478" strokeWidth="2" strokeLinecap="round" />
                  <line x1="14" y1="20" x2="60" y2="20" stroke="#213A58" strokeWidth="1.6" strokeLinecap="round" />
                  <line x1="14" y1="27" x2="54" y2="27" stroke="#213A58" strokeWidth="1.6" strokeLinecap="round" />
                  <line x1="14" y1="34" x2="48" y2="34" stroke="#1E9E6A" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              )}
              {item.kind === 'cropped' && (
                <svg viewBox="0 0 80 48" className="w-full h-full" aria-hidden="true">
                  <rect x="28" y="10" width="60" height="44" rx="4" fill="#FFF5F5" stroke="#E8503A" strokeWidth="1.4" strokeDasharray="3 2" />
                  <line x1="34" y1="20" x2="78" y2="20" stroke="#213A58" strokeWidth="1.6" />
                  <line x1="34" y1="28" x2="78" y2="28" stroke="#E8503A" strokeWidth="1.6" />
                </svg>
              )}
              {item.kind === 'blurry' && (
                <svg viewBox="0 0 80 48" className="w-full h-full opacity-55" aria-hidden="true">
                  <rect x="8" y="4" width="64" height="40" rx="4" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.2" />
                  <line x1="14" y1="15" x2="56" y2="15" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
                  <line x1="14" y1="25" x2="62" y2="25" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
                  <line x1="14" y1="35" x2="48" y2="35" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
                </svg>
              )}
              {item.kind === 'glare' && (
                <svg viewBox="0 0 80 48" className="w-full h-full" aria-hidden="true">
                  <rect x="8" y="4" width="64" height="40" rx="4" fill="#F4FAFA" stroke="#0C6478" strokeWidth="1.2" />
                  <line x1="14" y1="16" x2="58" y2="16" stroke="#213A58" strokeWidth="1.6" />
                  <line x1="14" y1="28" x2="58" y2="28" stroke="#213A58" strokeWidth="1.6" />
                  <circle cx="44" cy="24" r="14" fill="#FFFFFF" fillOpacity="0.92" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="2 2" />
                </svg>
              )}
              <span
                className={`absolute top-1 right-1 px-1.5 py-0.5 rounded text-[8.5px] font-black uppercase ${
                  isGood ? 'bg-[#1E9E6A] text-white' : 'bg-[#E8503A] text-white'
                }`}
              >
                {isGood ? goodLabel : badLabel}
              </span>
            </div>
            <div>
              <div className="text-[11.5px] font-extrabold text-[#213A58] leading-tight">
                {item.title}
              </div>
              <div className="text-[10px] text-[#5B7186] leading-snug mt-0.5">{item.desc}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const ScanningDocumentIllustration: React.FC<{ previewUrl?: string }> = ({ previewUrl }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="relative w-48 h-60 mx-auto rounded-3xl bg-white border-2 border-[#0C6478]/20 shadow-[0_14px_38px_rgba(12,100,120,0.14)] overflow-hidden flex items-center justify-center">
      {previewUrl ? (
        <img
          src={previewUrl}
          alt=""
          className="w-full h-full object-cover opacity-85"
        />
      ) : (
        <svg viewBox="0 0 180 230" className="w-full h-full p-4" aria-hidden="true">
          <rect x="8" y="8" width="164" height="214" rx="14" fill="#F4FAFA" stroke="#0C6478" strokeOpacity="0.2" strokeWidth="2" />
          <rect x="24" y="26" width="84" height="10" rx="5" fill="#0C6478" fillOpacity="0.3" />
          <rect x="24" y="44" width="54" height="7" rx="3.5" fill="#5B7186" fillOpacity="0.25" />
          <line x1="24" y1="68" x2="156" y2="68" stroke="#0C6478" strokeOpacity="0.18" strokeDasharray="4 4" />
          <rect x="24" y="86" width="120" height="11" rx="5.5" fill="#213A58" fillOpacity="0.2" />
          <rect x="24" y="110" width="98" height="11" rx="5.5" fill="#213A58" fillOpacity="0.2" />
          <rect x="24" y="134" width="112" height="11" rx="5.5" fill="#15919B" fillOpacity="0.28" />
          <rect x="24" y="158" width="82" height="11" rx="5.5" fill="#213A58" fillOpacity="0.18" />
          <circle cx="136" cy="190" r="14" stroke="#0C6478" strokeOpacity="0.35" strokeWidth="2" fill="none" />
        </svg>
      )}

      {/* Animated teal scan beam using ONLY transform & opacity */}
      <motion.div
        aria-hidden="true"
        animate={
          shouldReduceMotion
            ? { opacity: 0.7 }
            : {
                transform: ['translateY(-110px)', 'translateY(110px)', 'translateY(-110px)'],
                opacity: [0.45, 0.95, 0.45],
              }
        }
        transition={{
          duration: 2.4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute inset-x-0 h-10 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(21,145,155,0) 0%, rgba(128,238,152,0.45) 50%, rgba(12,100,120,0) 100%)',
          borderTop: '2px solid #0C6478',
        }}
      />
    </div>
  );
};

export const SuccessStampIllustration: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 1.35, rotate: -12 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
      className="w-24 h-24 mx-auto flex items-center justify-center"
      aria-hidden="true"
    >
      <svg viewBox="0 0 96 96" className="w-full h-full">
        <circle cx="48" cy="48" r="42" fill="#E8F9F0" stroke="#1E9E6A" strokeWidth="3" strokeDasharray="5 3" />
        <circle cx="48" cy="48" r="33" fill="#1E9E6A" />
        <path
          d="M34 49L44 59L63 39"
          stroke="#FFFFFF"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    </motion.div>
  );
};

export const AdvisorIllustration: React.FC = () => (
  <div className="w-20 h-20 mx-auto flex items-center justify-center" aria-hidden="true">
    <svg viewBox="0 0 80 80" className="w-full h-full">
      <circle cx="40" cy="40" r="36" fill="#EAF6F6" stroke="#0C6478" strokeOpacity="0.2" strokeWidth="2" />
      <circle cx="40" cy="31" r="11" fill="#0C6478" />
      <path d="M22 57C24 47 56 47 58 57" fill="#15919B" />
      <path d="M25 32C25 22 55 22 55 32" stroke="#213A58" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      <rect x="22" y="29" width="5" height="9" rx="2.5" fill="#213A58" />
      <rect x="53" y="29" width="5" height="9" rx="2.5" fill="#213A58" />
      <path d="M55 37C55 43 49 44 45 44" stroke="#213A58" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  </div>
);
