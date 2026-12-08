import React from 'react';
import { CalendarCheck2, ChevronRight, ShieldCheck, Wallet } from 'lucide-react';
import ImageSlot from './ImageSlot';

export interface HeroBannerProps {
  eyebrow?: string;
  headline: string;
  headlineNode?: React.ReactNode;
  subtitle: string;
  ctaLabel: string;
  seasonalLine?: string;
  benefits?: Array<{ key: 'verified' | 'reschedule' | 'pay'; label: string }>;
  language: string;
  onCtaClick: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  eyebrow,
  headline,
  headlineNode,
  subtitle,
  ctaLabel,
  seasonalLine,
  benefits,
  language,
  onCtaClick,
}) => {
  const defaultBenefits: Array<{ key: 'verified' | 'reschedule' | 'pay'; label: string }> =
    language === 'hi'
      ? [
          { key: 'verified', label: 'सत्यापित डॉक्टर' },
          { key: 'reschedule', label: 'मुफ़्त समय बदलाव' },
          { key: 'pay', label: 'ऑनलाइन या क्लिनिक में भुगतान' },
        ]
      : [
          { key: 'verified', label: 'Verified doctors' },
          { key: 'reschedule', label: 'Free rescheduling' },
          { key: 'pay', label: 'Pay online or at clinic' },
        ];

  const items = benefits && benefits.length > 0 ? benefits : defaultBenefits;

  const renderBenefitIcon = (key: 'verified' | 'reschedule' | 'pay') => {
    if (key === 'verified') return <ShieldCheck className="w-4 h-4 shrink-0 text-[#FFFFFF]" />;
    if (key === 'reschedule') return <CalendarCheck2 className="w-4 h-4 shrink-0 text-[#FFFFFF]" />;
    return <Wallet className="w-4 h-4 shrink-0 text-[#FFFFFF]" />;
  };

  return (
    <section
      className="rounded-[24px] p-4 sm:p-5 text-[#FFFFFF] shadow-sm overflow-hidden"
      style={{ background: 'var(--gradient-header)' }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1 flex flex-col items-start">
          {eyebrow && (
            <span className="doc-micro text-[#FFFFFF]/85 block mb-1.5">
              {eyebrow}
            </span>
          )}

          <h2 className="doc-display text-[#FFFFFF] text-[22px] leading-[28px] text-balance">
            {headlineNode || headline}
          </h2>

          <p className="text-[13px] leading-[18px] text-[#FFFFFF]/90 mt-1.5">
            {subtitle}
          </p>

          {seasonalLine && (
            <p className="text-[12px] leading-[16px] text-[#FFFFFF]/85 mt-1">
              {seasonalLine}
            </p>
          )}

          <button
            type="button"
            onClick={onCtaClick}
            className="mt-3.5 min-h-[44px] px-4 rounded-full bg-white text-[#0F5C6B] text-[14px] font-bold inline-flex items-center gap-1.5 cursor-pointer active:scale-[0.98] transition-transform"
          >
            <span>{ctaLabel}</span>
            <ChevronRight className="w-4 h-4 shrink-0 text-[#0F5C6B]" />
          </button>
        </div>

        <div className="w-[96px] sm:w-[104px] shrink-0 self-center rounded-[18px] p-1 bg-white/15">
          <ImageSlot
            slot="hero_match"
            ratio="4:3"
            rounded="md"
            className="w-full"
            alt={ctaLabel}
          />
        </div>
      </div>

      <div className="mt-3.5 pt-3 border-t border-white/15 flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
        {items.map((item) => (
          <div
            key={item.key}
            className="inline-flex items-center gap-1.5 text-[11.5px] leading-[15px] font-medium text-[#FFFFFF]/95"
          >
            {renderBenefitIcon(item.key)}
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default HeroBanner;
