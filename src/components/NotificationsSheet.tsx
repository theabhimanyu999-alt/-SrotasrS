import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { X, Bell, CheckCircle2, AlertTriangle, ShieldCheck, FileText, ChevronRight } from 'lucide-react';
import { useApp, AppNotification } from '../state/AppContext';

interface NotificationsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onViewJourneys: () => void;
}

export const NotificationsSheet: React.FC<NotificationsSheetProps> = ({
  isOpen,
  onClose,
  onViewJourneys,
}) => {
  const {
    language,
    navigate,
    appNotifications,
    markNotificationRead,
  } = useApp();
  const shouldReduceMotion = useReducedMotion();

  if (!isOpen) return null;

  const handleNotificationClick = (n: AppNotification) => {
    markNotificationRead(n.id);
    if (n.type === 'rx_tests_found' && n.rxId) {
      onClose();
      navigate('prescriptionStatus', { recordId: n.rxId, focusSection: 'tests' });
      return;
    }
    if (n.type === 'report_ready' && n.recordId) {
      onClose();
      navigate('recordDetail', { recordId: n.recordId });
      return;
    }
    if (n.type === 'order_update') {
      onClose();
      if (n.orderId) {
        navigate('orderDetail', { orderId: n.orderId });
      } else {
        onViewJourneys();
      }
    }
  };

  const renderIcon = (n: AppNotification) => {
    if (n.type === 'rx_tests_found') {
      return (
        <div className="w-8 h-8 rounded-full bg-[#1E9E6A]/15 text-[#1E9E6A] flex items-center justify-center shrink-0 mt-0.5">
          <FileText className="w-4 h-4" />
        </div>
      );
    }
    if (n.type === 'report_ready') {
      return (
        <div className="w-8 h-8 rounded-full bg-[#1E9E6A]/15 text-[#1E9E6A] flex items-center justify-center shrink-0 mt-0.5">
          <CheckCircle2 className="w-4 h-4" />
        </div>
      );
    }
    if (n.type === 'order_update') {
      return (
        <div className="w-8 h-8 rounded-full bg-[#46DFB1]/30 text-[#0C6478] flex items-center justify-center shrink-0 mt-0.5">
          <CheckCircle2 className="w-4 h-4" />
        </div>
      );
    }
    if (n.id === 'notif-fasting') {
      return (
        <div className="w-8 h-8 rounded-full bg-[#E8A317]/15 text-[#E8A317] flex items-center justify-center shrink-0 mt-0.5">
          <AlertTriangle className="w-4 h-4" />
        </div>
      );
    }
    return (
      <div className="w-8 h-8 rounded-full bg-[#FF8FA3]/20 text-[#0C6478] flex items-center justify-center shrink-0 mt-0.5">
        <ShieldCheck className="w-4 h-4 text-[#0C6478]" />
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-xs">
      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { y: '100%' }}
        animate={shouldReduceMotion ? { opacity: 1 } : { y: 0 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { y: '100%' }}
        transition={
          shouldReduceMotion
            ? { duration: 0.15 }
            : { type: 'spring', stiffness: 300, damping: 30 }
        }
        className="w-full max-w-[430px] bg-white rounded-t-[28px] p-5 shadow-2xl flex flex-col gap-4 max-h-[75vh]"
      >
        <div className="flex items-center justify-between pb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#213A58] font-heading">
              {language === 'hi' ? 'सूचनाएं' : 'Notifications'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
            aria-label={language === 'hi' ? 'बंद करें' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notifications list */}
        <div className="flex flex-col gap-2.5 overflow-y-auto pr-0.5">
          {appNotifications.map((n) => {
            const isActionable =
              n.type === 'rx_tests_found' ||
              n.type === 'report_ready' ||
              n.type === 'order_update';

            const title = language === 'hi' ? n.titleHi : n.titleEn;
            const message = language === 'hi' ? n.bodyHi : n.bodyEn;
            const timeLabel = language === 'hi' ? n.timeHi : n.timeEn;

            const cardBg =
              n.type === 'rx_tests_found'
                ? 'bg-[#EAF6F6] border-[#0C6478]/25'
                : n.type === 'report_ready'
                ? 'bg-white border-[#1E9E6A]/30 shadow-2xs'
                : n.type === 'order_update'
                ? 'bg-[#EAF6F6] border-[#0C6478]/15'
                : 'bg-white border-gray-200';

            const titleColor =
              n.type === 'rx_tests_found' || n.type === 'order_update'
                ? 'text-[#0C6478]'
                : n.type === 'report_ready'
                ? 'text-[#1E9E6A]'
                : 'text-[#213A58]';

            if (isActionable) {
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => handleNotificationClick(n)}
                  className={`w-full text-left p-3.5 rounded-2xl border flex items-start gap-3 cursor-pointer hover:opacity-95 transition-all ${cardBg}`}
                >
                  {renderIcon(n)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-bold flex items-center gap-1.5 ${titleColor}`}>
                        {!n.read && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#FF8FA3] shrink-0" />
                        )}
                        <span>{title}</span>
                      </span>
                      <span className="text-[10px] text-[#5B7186] shrink-0">
                        {timeLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#213A58] mt-1 leading-snug break-words">
                      {message}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#0C6478]/60 shrink-0 mt-1" />
                </button>
              );
            }

            return (
              <div
                key={n.id}
                className={`p-3.5 rounded-2xl border flex items-start gap-3 ${cardBg}`}
              >
                {renderIcon(n)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-bold ${titleColor}`}>
                      {title}
                    </span>
                    <span className="text-[10px] text-[#5B7186] shrink-0">
                      {timeLabel}
                    </span>
                  </div>
                  <p className="text-xs text-[#5B7186] mt-1 leading-snug break-words">
                    {message}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};

export default NotificationsSheet;
