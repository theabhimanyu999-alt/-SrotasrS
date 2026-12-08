import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Inbox,
  RefreshCw,
  WifiOff,
  X,
} from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

/* =========================================================================
 * 1. SKELETON (Section 5 & Phase 0 Item 5)
 * ========================================================================= */
export interface SkeletonProps {
  variant?: 'block' | 'card' | 'list' | 'detail' | 'hub';
  count?: number;
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'block',
  count = 3,
  className = '',
}) => {
  if (variant === 'block') {
    return (
      <div
        aria-hidden="true"
        className={`srotas-skeleton-shimmer rounded-[14px] ${className || 'h-5 w-full'}`}
      />
    );
  }

  if (variant === 'detail') {
    return (
      <div className="flex flex-col gap-4 p-4 select-none" aria-busy="true" aria-label="Loading">
        <div className="srotas-skeleton-shimmer h-44 rounded-[28px]" />
        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex flex-col gap-3">
          <div className="srotas-skeleton-shimmer h-6 w-3/4 rounded-lg" />
          <div className="flex gap-2">
            <div className="srotas-skeleton-shimmer h-6 w-24 rounded-full" />
            <div className="srotas-skeleton-shimmer h-6 w-24 rounded-full" />
          </div>
          <div className="srotas-skeleton-shimmer h-4 w-full rounded-md" />
          <div className="srotas-skeleton-shimmer h-4 w-5/6 rounded-md" />
        </div>
        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] h-28 srotas-skeleton-shimmer" />
      </div>
    );
  }

  if (variant === 'hub') {
    return (
      <div className="flex flex-col gap-4 p-4 select-none" aria-busy="true" aria-label="Loading">
        <div className="srotas-skeleton-shimmer h-36 rounded-[28px]" />
        <div className="grid grid-cols-2 gap-3">
          <div className="srotas-skeleton-shimmer h-28 rounded-[18px]" />
          <div className="srotas-skeleton-shimmer h-28 rounded-[18px]" />
        </div>
        <div className="srotas-skeleton-shimmer h-24 rounded-[18px]" />
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col gap-3 ${className}`}
      aria-busy="true"
      aria-label="Loading"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex items-center gap-3"
        >
          <div className="srotas-skeleton-shimmer w-12 h-12 rounded-[16px] shrink-0" />
          <div className="flex-1 flex flex-col gap-2">
            <div className="srotas-skeleton-shimmer h-4 w-3/4 rounded-md" />
            <div className="srotas-skeleton-shimmer h-3 w-1/2 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
};

/* =========================================================================
 * 2. EMPTY STATE (Section 5 & Phase 0 Item 5)
 * ========================================================================= */
export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondaryAction,
  className = '',
}) => (
  <div
    className={`bg-white rounded-[18px] p-6 border border-[#DCE8EA] shadow-[var(--shadow-e1)] text-center flex flex-col items-center gap-3 ${className}`}
  >
    <div className="w-14 h-14 rounded-[16px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center">
      {icon || <Inbox className="w-6 h-6" strokeWidth={1.75} />}
    </div>
    <div className="flex flex-col gap-1 max-w-[290px]">
      <h3 className="text-[16px] font-semibold text-[#0B2B33] leading-[22px] font-heading">
        {title}
      </h3>
      {description && (
        <p className="text-[13px] font-medium text-[#5B7480] leading-[20px]">
          {description}
        </p>
      )}
    </div>
    {(actionLabel || secondaryLabel) && (
      <div className="flex flex-col gap-2 w-full max-w-[240px] mt-1">
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="min-h-[44px] px-5 rounded-[14px] bg-[#0F5C6B] hover:bg-[#0B3C49] text-white text-[14px] font-semibold transition-transform active:scale-[0.97] cursor-pointer"
          >
            {actionLabel}
          </button>
        )}
        {secondaryLabel && onSecondaryAction && (
          <button
            type="button"
            onClick={onSecondaryAction}
            className="min-h-[44px] px-5 rounded-[14px] bg-[#EAF7F4] text-[#0B3C49] text-[13px] font-semibold transition-transform active:scale-[0.97] cursor-pointer"
          >
            {secondaryLabel}
          </button>
        )}
      </div>
    )}
  </div>
);

/* =========================================================================
 * 3. ERROR STATE (Section 5 & Phase 0 Item 5)
 * ========================================================================= */
export interface ErrorStateProps {
  title?: string;
  message?: string;
  retryLabel?: string;
  onRetry?: () => void;
  goHomeLabel?: string;
  onGoHome?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message = 'We could not load this section right now. Please try again.',
  retryLabel = 'Try again',
  onRetry,
  goHomeLabel = 'Go Home',
  onGoHome,
  className = '',
}) => (
  <div
    role="alert"
    className={`bg-white rounded-[18px] p-6 border border-[#D64545]/25 shadow-[var(--shadow-e1)] text-center flex flex-col items-center gap-3 ${className}`}
  >
    <div className="w-14 h-14 rounded-[16px] bg-[#D64545]/10 text-[#D64545] flex items-center justify-center">
      <AlertTriangle className="w-6 h-6" strokeWidth={1.75} />
    </div>
    <div className="flex flex-col gap-1 max-w-[290px]">
      <h3 className="text-[16px] font-semibold text-[#0B2B33] leading-[22px] font-heading">
        {title}
      </h3>
      <p className="text-[13px] font-medium text-[#5B7480] leading-[20px]">
        {message}
      </p>
    </div>
    {(onRetry || onGoHome) && (
      <div className="flex flex-wrap items-center justify-center gap-2.5 mt-1">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[44px] px-5 rounded-[14px] bg-[#0F5C6B] hover:bg-[#0B3C49] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-transform active:scale-[0.97] cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{retryLabel}</span>
          </button>
        )}
        {onGoHome && (
          <button
            type="button"
            onClick={onGoHome}
            className="min-h-[44px] px-5 rounded-[14px] bg-[#EAF7F4] hover:bg-[#D6F3EA] text-[#0B3C49] text-[14px] font-semibold inline-flex items-center justify-center transition-transform active:scale-[0.97] cursor-pointer"
          >
            {goHomeLabel}
          </button>
        )}
      </div>
    )}
  </div>
);

export interface PageErrorBoundaryProps {
  children: React.ReactNode;
  resetKey?: string;
  language?: string;
  onGoHome?: () => void;
}

interface PageErrorBoundaryState {
  hasError: boolean;
}

export class PageErrorBoundary extends React.Component<
  PageErrorBoundaryProps,
  PageErrorBoundaryState
> {
  constructor(props: PageErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): PageErrorBoundaryState {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: PageErrorBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      const isHi = this.props.language === 'hi';
      return (
        <div className="min-h-screen bg-[var(--srotas-bg)] flex items-center justify-center p-4 pb-36">
          <ErrorState
            title={isHi ? 'कुछ गड़बड़ हो गई' : 'Something went wrong'}
            message={
              isHi
                ? 'यह पेज अभी लोड नहीं हो सका। कृपया पुनः प्रयास करें या होम पर जाएँ।'
                : 'We could not load this page right now. Please try again or return Home.'
            }
            retryLabel={isHi ? 'पुनः प्रयास करें' : 'Try again'}
            onRetry={() => this.setState({ hasError: false })}
            goHomeLabel={isHi ? 'होम पर जाएँ' : 'Go Home'}
            onGoHome={this.props.onGoHome}
            className="w-full max-w-[380px]"
          />
        </div>
      );
    }
    return this.props.children;
  }
}

/* =========================================================================
 * 4. OFFLINE BANNER (Phase 0 Item 5)
 * ========================================================================= */
export interface OfflineBannerProps {
  forceShow?: boolean;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({
  forceShow = false,
  message = 'You are offline. Showing saved information where available.',
  onRetry,
  className = '',
}) => {
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const onOffline = () => setIsOffline(true);
    const onOnline = () => setIsOffline(false);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  if (!forceShow && !isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`w-full bg-[#072F3A] text-white px-4 py-2.5 flex items-center justify-between gap-3 text-[12px] font-medium border-b border-[#7EE0C3]/20 ${className}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <WifiOff className="w-4 h-4 text-[#F4A62A] shrink-0" strokeWidth={1.75} />
        <span className="truncate">{message}</span>
      </div>
      <button
        type="button"
        onClick={() => {
          if (onRetry) {
            onRetry();
          } else if (typeof navigator !== 'undefined') {
            setIsOffline(!navigator.onLine);
          }
        }}
        className="shrink-0 px-3 py-1 rounded-full bg-[#EAF7F4] text-[#0B3C49] text-[11px] font-bold cursor-pointer"
      >
        Retry
      </button>
    </div>
  );
};

/* =========================================================================
 * 5. TOAST (Section 5 & Phase 0 Item 5)
 * ========================================================================= */
export interface ToastProps {
  isOpen: boolean;
  message: string;
  onClose: () => void;
  actionLabel?: string;
  onAction?: () => void;
  duration?: number;
  tone?: 'default' | 'success' | 'danger';
}

export const Toast: React.FC<ToastProps> = ({
  isOpen,
  message,
  onClose,
  actionLabel,
  onAction,
  duration = 3000,
  tone = 'success',
}) => {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen || duration <= 0) return;
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
  }, [isOpen, duration, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed bottom-[100px] left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
          <motion.div
            role="status"
            aria-live="polite"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto w-full max-w-[448px] bg-[#072F3A] text-white rounded-[14px] px-4 py-3 shadow-[var(--shadow-e3)] flex items-center justify-between gap-3 border border-[#7EE0C3]/20"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {tone === 'danger' ? (
                <AlertTriangle className="w-4 h-4 text-[#E8503A] shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#7EE0C3] shrink-0" />
              )}
              <span className="text-[13px] font-medium leading-[18px] truncate">
                {message}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {actionLabel && onAction && (
                <button
                  type="button"
                  onClick={() => {
                    onAction();
                    onClose();
                  }}
                  className="px-2.5 py-1 rounded-full bg-[#EAF7F4] text-[#0B3C49] text-[12px] font-bold cursor-pointer"
                >
                  {actionLabel}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Dismiss"
                className="p-1 text-white/75 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
