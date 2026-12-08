import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FileText, X, CheckCircle2 } from 'lucide-react';

export interface UploadProgressProps {
  fileName: string;
  fileSize: string;
  progress: number; // 0 to 100
  onCancel: () => void;
  className?: string;
}

export const UploadProgress: React.FC<UploadProgressProps> = ({
  fileName,
  fileSize,
  progress,
  onCancel,
  className = '',
}) => {
  const shouldReduceMotion = useReducedMotion();
  const clampedProgress = Math.min(100, Math.max(0, Math.round(progress)));
  const isComplete = clampedProgress >= 100;

  return (
    <div
      role="region"
      aria-label="Upload Progress"
      className={`bg-white rounded-2xl p-4 border border-[#0C6478]/12 shadow-sm flex flex-col gap-2.5 font-sans ${className}`}
    >
      {/* File Info Row */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
            {isComplete ? (
              <CheckCircle2 className="w-5 h-5 text-[#1E9E6A]" />
            ) : (
              <FileText className="w-5 h-5" />
            )}
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-[#213A58] truncate">
              {fileName}
            </h4>
            <span className="text-[11px] text-[#5B7186]">{fileSize}</span>
          </div>
        </div>

        {/* Cancel Button or Complete Badge */}
        {!isComplete ? (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel upload"
            className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-[#5B7186] hover:text-[#D9534F] flex items-center justify-center transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <span className="text-[11px] font-bold text-[#1E9E6A] bg-[#1E9E6A]/10 px-2 py-0.5 rounded-full">
            Uploaded
          </span>
        )}
      </div>

      {/* Determinate Progress Track and Indicator */}
      <div className="flex items-center gap-3">
        <div
          role="progressbar"
          aria-valuenow={clampedProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="flex-1 h-2 bg-[#0C6478]/10 rounded-full overflow-hidden"
        >
          {shouldReduceMotion ? (
            <div
              className={`h-full transition-all duration-150 ${
                isComplete ? 'bg-[#1E9E6A]' : 'bg-[#0C6478]'
              }`}
              style={{ width: `${clampedProgress}%` }}
            />
          ) : (
            <motion.div
              className={`h-full ${isComplete ? 'bg-[#1E9E6A]' : 'bg-[#0C6478]'}`}
              style={{ width: `${clampedProgress}%` }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
            />
          )}
        </div>

        {/* Honest Percentage Number */}
        <span className="text-xs font-bold text-[#0C6478] tabular-nums shrink-0">
          {clampedProgress}%
        </span>
      </div>
    </div>
  );
};

export default UploadProgress;
