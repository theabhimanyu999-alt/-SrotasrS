import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';

export type OverlayComponentType =
  | 'language'
  | 'locationPriming'
  | 'notificationPriming'
  | 'pincodeResult'
  | 'addToCartToast'
  | 'fastingConflict'
  | 'paymentFailed'
  | 'bookingSuccess'
  | 'collectorArrivingBanner'
  | 'reportReadyBanner'
  | 'followUpCard'
  | 'whatsAppOptIn'
  | 'rateUs'
  | 'callBack'
  | 'emergencyNotice'
  | 'offlineBanner'
  | 'cancellation'
  | 'removeMultiPatient'
  | 'compareLimitToast'
  | 'custom';

export interface OverlayOptions {
  id: string;
  type: 'sheet' | 'dialog' | 'toast' | 'banner' | 'fullScreen';
  componentType: OverlayComponentType;
  title?: string;
  props?: Record<string, any>;
  maxPerSession?: number;
  bypassTenSecondRule?: boolean;
  autoDismissDuration?: number;
  onDismiss?: () => void;
}

interface OverlayContextType {
  activeOverlay: OverlayOptions | null;
  queueOverlay: (options: OverlayOptions) => void;
  dismissActive: () => void;
  dismissOverlay: (id?: string) => void;
  isPastTenSeconds: boolean;

  // Convenience triggers
  showAddToCartToast: (name: string, onUndo?: () => void) => void;
  showCompareLimitToast: () => void;
  showFastingConflict: (tests: string[], onPickMorning: () => void, onKeepSlot: () => void) => void;
  showPaymentFailed: (onRetry: () => void, onPayLater: () => void) => void;
  showBookingSuccess: (orderId: string, onTrackOrder: () => void) => void;
  showNotificationPriming: (onAllow?: () => void) => void;
  showWhatsAppOptIn: (onTurnOn?: () => void) => void;
  showRateUs: (onSubmit?: (rating: number) => void) => void;
  showCallBack: () => void;
  showCancellation: (bookingId: string, onConfirm: () => void) => void;
  showRemoveMultiPatient: (testName: string, patientName: string, onConfirmRemove: () => void) => void;
  showPincodeResult: (pincode: string, isServiceable: boolean) => void;
  showFollowUp: (onViewDetails?: () => void) => void;
}

const OverlayContext = createContext<OverlayContextType | undefined>(undefined);

export const OverlayProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [queue, setQueue] = useState<OverlayOptions[]>([]);
  const [activeOverlay, setActiveOverlay] = useState<OverlayOptions | null>(null);
  const [isPastTenSeconds, setIsPastTenSeconds] = useState(false);

  // In-memory session tracking
  const appStartTimeRef = useRef(Date.now());
  const shownCountsRef = useRef<Record<string, number>>({});
  const activeOverlayRef = useRef<OverlayOptions | null>(null);
  activeOverlayRef.current = activeOverlay;

  // 10-second timer
  useEffect(() => {
    const elapsed = Date.now() - appStartTimeRef.current;
    const remaining = Math.max(0, 10000 - elapsed);
    const timer = setTimeout(() => {
      setIsPastTenSeconds(true);
    }, remaining);
    return () => clearTimeout(timer);
  }, []);

  // Process queue whenever activeOverlay is cleared, or isPastTenSeconds changes, or queue changes
  const processQueue = useCallback(() => {
    if (activeOverlayRef.current !== null) return; // Only ONE overlay at a time!

    setQueue((prevQueue) => {
      if (prevQueue.length === 0) return prevQueue;

      const elapsed = Date.now() - appStartTimeRef.current;
      const allowedToRunNonBypass = elapsed >= 10000;

      // Find first item that is allowed to show right now
      const eligibleIndex = prevQueue.findIndex((item) => {
        if (item.bypassTenSecondRule) return true;
        return allowedToRunNonBypass;
      });

      if (eligibleIndex === -1) {
        return prevQueue; // Keep waiting in queue
      }

      const nextOverlay = prevQueue[eligibleIndex];
      const remainingQueue = [
        ...prevQueue.slice(0, eligibleIndex),
        ...prevQueue.slice(eligibleIndex + 1),
      ];

      // Track session display count
      const currentCount = shownCountsRef.current[nextOverlay.id] || 0;
      shownCountsRef.current[nextOverlay.id] = currentCount + 1;

      setActiveOverlay(nextOverlay);
      return remainingQueue;
    });
  }, []);

  useEffect(() => {
    processQueue();
  }, [activeOverlay, isPastTenSeconds, processQueue]);

  // Queue an overlay with frequency rules
  const queueOverlay = useCallback((options: OverlayOptions) => {
    const currentCount = shownCountsRef.current[options.id] || 0;
    if (options.maxPerSession !== undefined && currentCount >= options.maxPerSession) {
      return; // Cap reached for this session
    }

    setQueue((prev) => {
      // Don't add duplicate if already in queue
      if (prev.some((item) => item.id === options.id)) {
        return prev;
      }
      return [...prev, options];
    });
  }, []);

  const dismissOverlay = useCallback((id?: string) => {
    setActiveOverlay((current) => {
      if (!current) return null;
      if (id && current.id !== id) return current;
      if (current.onDismiss) {
        try {
          current.onDismiss();
        } catch {
          // ignore
        }
      }
      return null;
    });
  }, []);

  const dismissActive = useCallback(() => {
    dismissOverlay();
  }, [dismissOverlay]);

  // Note: Location, Language, Callback, PaymentFailed, BookingConfirmed, Cancellation are now full-page routes (Phase 0).

  // Convenience helper methods
  const showAddToCartToast = useCallback(
    (name: string, onUndo?: () => void) => {
      queueOverlay({
        id: `toast-add-to-cart-${Date.now()}`,
        type: 'toast',
        componentType: 'addToCartToast',
        title: 'Item added',
        props: { name, onUndo },
        autoDismissDuration: 3000,
        bypassTenSecondRule: true, // User explicit action toast
      });
    },
    [queueOverlay]
  );

  const showCompareLimitToast = useCallback(() => {
    queueOverlay({
      id: `toast-compare-limit-${Date.now()}`,
      type: 'toast',
      componentType: 'compareLimitToast',
      title: 'Comparison updated',
      autoDismissDuration: 3000,
      bypassTenSecondRule: true, // User explicit action toast
    });
  }, [queueOverlay]);

  // Listen for global user events from cart or compare package actions
  useEffect(() => {
    const handleAdd = (e: any) => {
      const item = e.detail;
      if (item) {
        showAddToCartToast(item.name, () => {
          try {
            window.dispatchEvent(
              new CustomEvent('srotas:remove-from-cart', { detail: { id: item.id } })
            );
          } catch {
            // ignore
          }
        });
      }
    };
    const handleCompare = () => {
      showCompareLimitToast();
    };

    window.addEventListener('srotas:add-to-cart', handleAdd);
    window.addEventListener('srotas:compare-replaced', handleCompare);
    return () => {
      window.removeEventListener('srotas:add-to-cart', handleAdd);
      window.removeEventListener('srotas:compare-replaced', handleCompare);
    };
  }, [showAddToCartToast, showCompareLimitToast]);

  const showFastingConflict = useCallback(
    (tests: string[], onPickMorning: () => void, onKeepSlot: () => void) => {
      queueOverlay({
        id: 'fasting-conflict-sheet',
        type: 'sheet',
        componentType: 'fastingConflict',
        title: 'Fasting guidance for your tests',
        props: { tests, onPickMorning, onKeepSlot },
        bypassTenSecondRule: false,
      });
    },
    [queueOverlay]
  );

  const showPaymentFailed = useCallback(
    (onRetry: () => void, onPayLater: () => void) => {
      queueOverlay({
        id: 'payment-failed-sheet',
        type: 'sheet',
        componentType: 'paymentFailed',
        title: 'Payment could not be completed',
        props: { onRetry, onPayLater },
        bypassTenSecondRule: false,
      });
    },
    [queueOverlay]
  );

  const showBookingSuccess = useCallback(
    (orderId: string, onTrackOrder: () => void) => {
      queueOverlay({
        id: `booking-success-${orderId}`,
        type: 'fullScreen',
        componentType: 'bookingSuccess',
        title: 'Booking Confirmed',
        props: { orderId, onTrackOrder },
        bypassTenSecondRule: false,
      });
    },
    [queueOverlay]
  );

  const showNotificationPriming = useCallback(
    (onAllow?: () => void) => {
      queueOverlay({
        id: 'notification-priming',
        type: 'sheet',
        componentType: 'notificationPriming',
        title: 'Get sample and report updates',
        props: { onAllow },
        maxPerSession: 1,
        bypassTenSecondRule: false,
      });
    },
    [queueOverlay]
  );

  const showWhatsAppOptIn = useCallback(
    (onTurnOn?: () => void) => {
      queueOverlay({
        id: 'whatsapp-optin',
        type: 'sheet',
        componentType: 'whatsAppOptIn',
        title: 'Get updates on WhatsApp',
        props: { onTurnOn },
        maxPerSession: 1,
        bypassTenSecondRule: false,
      });
    },
    [queueOverlay]
  );

  const showRateUs = useCallback(
    (onSubmit?: (rating: number) => void) => {
      queueOverlay({
        id: 'rate-us-sheet',
        type: 'sheet',
        componentType: 'rateUs',
        title: 'How was your experience?',
        props: { onSubmit },
        maxPerSession: 1,
        bypassTenSecondRule: false,
      });
    },
    [queueOverlay]
  );

  const showCallBack = useCallback(() => {
    queueOverlay({
      id: 'call-back-sheet',
      type: 'sheet',
      componentType: 'callBack',
      title: 'Request a Call Back',
      bypassTenSecondRule: false,
    });
  }, [queueOverlay]);

  const showCancellation = useCallback(
    (bookingId: string, onConfirm: () => void) => {
      queueOverlay({
        id: `cancellation-${bookingId}`,
        type: 'sheet',
        componentType: 'cancellation',
        title: 'Cancel Booking',
        props: { bookingId, onConfirm },
        bypassTenSecondRule: false,
      });
    },
    [queueOverlay]
  );

  const showRemoveMultiPatient = useCallback(
    (testName: string, patientName: string, onConfirmRemove: () => void) => {
      queueOverlay({
        id: `remove-multi-patient-${Date.now()}`,
        type: 'dialog',
        componentType: 'removeMultiPatient',
        title: 'Remove test from cart',
        props: { testName, patientName, onConfirmRemove },
        bypassTenSecondRule: false,
      });
    },
    [queueOverlay]
  );

  const showPincodeResult = useCallback(
    (pincode: string, isServiceable: boolean) => {
      queueOverlay({
        id: `pincode-result-${pincode}`,
        type: 'sheet',
        componentType: 'pincodeResult',
        title: 'Serviceable Area Check',
        props: { pincode, isServiceable },
        bypassTenSecondRule: false,
      });
    },
    [queueOverlay]
  );

  const showFollowUp = useCallback(
    (onViewDetails?: () => void) => {
      queueOverlay({
        id: 'doctor-followup-card',
        type: 'sheet',
        componentType: 'followUpCard',
        title: 'Doctor follow-up',
        props: { onViewDetails },
        maxPerSession: 1,
        bypassTenSecondRule: false,
      });
    },
    [queueOverlay]
  );

  return (
    <OverlayContext.Provider
      value={{
        activeOverlay,
        queueOverlay,
        dismissActive,
        dismissOverlay,
        isPastTenSeconds,
        showAddToCartToast,
        showCompareLimitToast,
        showFastingConflict,
        showPaymentFailed,
        showBookingSuccess,
        showNotificationPriming,
        showWhatsAppOptIn,
        showRateUs,
        showCallBack,
        showCancellation,
        showRemoveMultiPatient,
        showPincodeResult,
        showFollowUp,
      }}
    >
      {children}
    </OverlayContext.Provider>
  );
};

export const useOverlay = () => {
  const context = useContext(OverlayContext);
  if (!context) {
    throw new Error('useOverlay must be used within an OverlayProvider');
  }
  return context;
};

export default OverlayContext;
