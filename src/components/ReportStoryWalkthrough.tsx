import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X, ArrowRight, Stethoscope } from 'lucide-react';
import { useApp } from '../state/AppContext';
import { AssetImage } from './AssetImage';
import { AssetKey } from '../assets/manifest';
import { openDoctorMatch } from '../data/doctorsDiscovery';

interface ReportStoryWalkthroughProps {
  isOpen: boolean;
  onClose: () => void;
  onBookTest?: () => void;
}

interface StorySlide {
  asset: AssetKey;
  titleEn: string;
  titleHi: string;
  subEn: string;
  subHi: string;
}

const slides: StorySlide[] = [
  {
    asset: 'onboarding-3-report',
    titleEn: 'See where you stand',
    titleHi: 'देखें आप कहाँ हैं',
    subEn: "Every result against the lab's own range, at a glance.",
    subHi: 'हर नतीजा, लैब की अपनी सीमा के साथ, एक नज़र में।',
  },
  {
    asset: 'hero-understand-reports',
    titleEn: 'Know what it means',
    titleHi: 'समझें इसका मतलब',
    subEn: 'Plain words for every number.',
    subHi: 'हर आँकड़े के लिए सरल शब्द।',
  },
  {
    asset: 'step-report',
    titleEn: 'Watch it change',
    titleHi: 'बदलाव देखें',
    subEn: 'Your results over time, test after test.',
    subHi: 'समय के साथ आपके नतीजे, हर जाँच के बाद।',
  },
];

export const ReportStoryWalkthrough: React.FC<ReportStoryWalkthroughProps> = ({
  isOpen,
  onClose,
  onBookTest,
}) => {
  const { language, strings, uploadedRecords } = useApp();
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  // Reset to first slide when opened
  useEffect(() => {
    if (isOpen) {
      setCurrentSlideIndex(0);
    }
  }, [isOpen]);

  const handleNext = useCallback(() => {
    setCurrentSlideIndex((prev) => {
      if (prev < slides.length - 1) return prev + 1;
      return prev;
    });
  }, []);

  const handlePrev = useCallback(() => {
    setCurrentSlideIndex((prev) => {
      if (prev > 0) return prev - 1;
      return prev;
    });
  }, []);

  // Keyboard navigation (Escape, ArrowLeft, ArrowRight)
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, handleNext, handlePrev]);

  // Touch gesture support
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (diff > 50) {
      handlePrev();
    } else if (diff < -50) {
      handleNext();
    }
    setTouchStartX(null);
  };

  if (!isOpen) return null;

  const currentSlide = slides[currentSlideIndex];
  const isLastSlide = currentSlideIndex === slides.length - 1;

  const title = language === 'hi' ? currentSlide.titleHi : currentSlide.titleEn;
  const subtitle = language === 'hi' ? currentSlide.subHi : currentSlide.subEn;
  const rs = (strings as any).reportStory || {};
  const bookButtonText = rs.bookATest || (language === 'hi' ? 'जाँच बुक करें' : 'Book a test');
  const closeButtonText = rs.close || (language === 'hi' ? 'बंद करें' : 'Close');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm select-none">
      <motion.div
        initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
        className="relative w-full max-w-[430px] h-full sm:h-[92vh] sm:max-h-[820px] bg-[#152332] sm:rounded-[32px] overflow-hidden flex flex-col justify-between shadow-2xl"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Top Header: Progress Segments & Close Button */}
        <div className="relative z-30 px-5 pt-4 pb-2 flex flex-col gap-3">
          {/* Story Progress Dots / Segments */}
          <div className="grid grid-cols-3 gap-1.5 w-full">
            {slides.map((_, idx) => (
              <div
                key={idx}
                className="h-1 rounded-full bg-white/20 overflow-hidden"
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    idx < currentSlideIndex
                      ? 'w-full bg-[#80EE98]'
                      : idx === currentSlideIndex
                      ? 'w-full bg-white shadow-[0_0_8px_rgba(128,238,152,0.8)]'
                      : 'w-0'
                  }`}
                />
              </div>
            ))}
          </div>

          {/* Close X Button */}
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-extrabold text-white/70 uppercase tracking-wider">
              {strings.home?.reportStoryTitle || (language === 'hi' ? 'रिपोर्ट स्टोरी' : 'Report Story')}
            </span>

            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-black/30 backdrop-blur-md text-white/90 hover:text-white flex items-center justify-center cursor-pointer hover:bg-black/45 active:scale-95 transition-all shadow-sm"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Story Visual Area with Gradient Fallback */}
        <div className="relative flex-1 w-full overflow-hidden flex items-center justify-center min-h-[300px]">
          {/* Gradient Background Fallback */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at 50% 40%, rgba(21,145,155,0.4) 0%, rgba(12,100,120,0.2) 50%, rgba(21,35,50,0.9) 100%)',
            }}
          />

          {/* Slide Image */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.asset}
              initial={{ opacity: 0, x: shouldReduceMotion ? 0 : 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: shouldReduceMotion ? 0 : -30 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
              className="relative z-10 w-full h-full max-h-[460px] p-6 flex items-center justify-center pointer-events-none"
            >
              <div className="relative w-full h-full rounded-[24px] overflow-hidden border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.4)] flex items-center justify-center bg-gradient-to-b from-[#0C6478]/40 to-[#213A58]/60">
                <AssetImage
                  name={currentSlide.asset}
                  className="w-full h-full object-cover"
                />
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Invisible Left and Right Tap Zones */}
          <div className="absolute inset-0 z-20 flex">
            {/* Left 35% taps to Previous Slide */}
            <div
              onClick={handlePrev}
              className="w-[35%] h-full cursor-pointer"
              aria-label="Previous slide"
            />
            {/* Right 65% taps to Next Slide */}
            <div
              onClick={() => {
                if (!isLastSlide) {
                  handleNext();
                }
              }}
              className="w-[65%] h-full cursor-pointer"
              aria-label="Next slide"
            />
          </div>
        </div>

        {/* Bottom Card: Titles & Actions */}
        <div className="relative z-30 p-6 pt-2 bg-gradient-to-t from-[#152332] via-[#152332]/95 to-transparent flex flex-col gap-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={`text-${currentSlideIndex}`}
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -10 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
              className="text-left"
            >
              <h2 className="text-[22px] sm:text-[24px] font-black text-white font-heading leading-tight tracking-tight">
                {title}
              </h2>
              <p className="text-[14px] text-white/80 mt-1.5 leading-relaxed font-medium">
                {subtitle}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Action Row */}
          {isLastSlide ? (
            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onBookTest) onBookTest();
                }}
                className="w-full h-12 rounded-full bg-[#80EE98] hover:bg-[#68d882] text-[#213A58] font-extrabold text-[14px] shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all"
              >
                <span>{bookButtonText}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  openDoctorMatch(uploadedRecords[0]?.id || 'rec-1');
                }}
                className="w-full h-11 rounded-full bg-white/15 hover:bg-white/25 text-white font-bold text-[13.5px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Stethoscope className="w-4 h-4" />
                <span>
                  {(strings as any).doctorsSection?.discussWithDoctorBtn ||
                    (language === 'hi' ? 'डॉक्टर से चर्चा करें' : 'Discuss with a doctor')}
                </span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 text-center text-xs font-bold text-white/70 hover:text-white cursor-pointer transition-colors"
              >
                {closeButtonText}
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-bold text-white/60 hover:text-white cursor-pointer px-2 py-1 transition-colors"
              >
                {closeButtonText}
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="h-10 px-5 rounded-full bg-white/20 hover:bg-white/30 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
              >
                <span>{language === 'hi' ? 'आगे' : 'Next'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default ReportStoryWalkthrough;
