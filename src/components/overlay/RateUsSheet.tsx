import React, { useState } from 'react';
import { useApp } from '../../state/AppContext';
import BottomSheet from './BottomSheet';
import { Star, CheckCircle2 } from 'lucide-react';

interface RateUsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: (rating: number) => void;
}

export const RateUsSheet: React.FC<RateUsSheetProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const { strings } = useApp();
  const [rating, setRating] = useState<number>(0);
  const [submitted, setSubmitted] = useState(false);

  const olStrings = strings.overlays?.rateUs || {
    title: 'How was your experience?',
    question: 'How easy was understanding your report story?',
    submit: 'Submit feedback',
    thankYou: 'Thank you for your feedback.',
    close: 'Close',
  };

  const handleSubmit = () => {
    if (rating > 0) {
      if (onSubmit) onSubmit(rating);
      setSubmitted(true);
      setTimeout(() => {
        onClose();
      }, 1200);
    }
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title={olStrings.title}>
      <div className="flex flex-col gap-4 text-center items-center py-2">
        {submitted ? (
          <div className="flex flex-col items-center gap-2 py-4">
            <div className="w-12 h-12 rounded-full bg-[#1E9E6A]/10 text-[#1E9E6A] flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-[#1E9E6A]" />
            </div>
            <p className="font-extrabold text-[15px] text-[#213A58]">
              {olStrings.thankYou}
            </p>
          </div>
        ) : (
          <>
            <p className="text-[14px] font-bold text-[#213A58] leading-relaxed max-w-[280px]">
              {olStrings.question}
            </p>

            {/* 5 Interactive Stars */}
            <div className="flex items-center gap-3 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 text-gray-300 hover:text-amber-400 transition-colors transform active:scale-110"
                  aria-label={`${star} star`}
                >
                  <Star
                    className={`w-9 h-9 ${
                      rating >= star
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>

            {/* 52px Primary Action Button */}
            <div className="w-full flex flex-col gap-2 pt-2">
              <button
                type="button"
                disabled={rating === 0}
                onClick={handleSubmit}
                className="w-full h-[52px] rounded-full bg-[#0C6478] disabled:opacity-40 hover:bg-[#094e5e] text-white font-extrabold text-[14px] shadow-sm transition-all active:scale-[0.99]"
              >
                {olStrings.submit}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-full h-[44px] rounded-full text-[13px] font-bold text-[#5B7186] hover:bg-gray-100 transition-colors"
              >
                {olStrings.close}
              </button>
            </div>
          </>
        )}
      </div>
    </BottomSheet>
  );
};

export default RateUsSheet;
