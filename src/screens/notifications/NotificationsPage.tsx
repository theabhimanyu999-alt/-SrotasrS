import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CalendarClock,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  FileText,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { AppNotification, useApp } from '../../state/AppContext';
import { srotasServices } from '../../services';
import { shouldShowStillComingPrompt } from '../../services/BookingService';
import { openDoctorMatch } from '../../data/doctorsDiscovery';
import {
  AdvisorBanner,
  EmptyState,
  Header,
  Tabs,
} from '../../components/ui';

type NotificationTab = 'all' | 'orders' | 'reports' | 'offers';

export const NotificationsPage: React.FC = () => {
  const {
    language,
    strings,
    navigate,
    popNav,
    pushNav,
    appNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    refreshAppointments,
    refreshNotifications,
    openHelp,
  } = useApp();

  const docCopy = (strings.doctorsSection || {}) as any;
  const [tab, setTab] = useState<NotificationTab>('all');

  const filtered = useMemo(() => {
    if (tab === 'all') return appNotifications;
    if (tab === 'orders') {
      return appNotifications.filter(
        (n) => n.type === 'order_update' || n.type === 'rx_tests_found' || n.type === 'reminder'
      );
    }
    if (tab === 'reports') {
      return appNotifications.filter((n) => n.type === 'report_ready');
    }
    return appNotifications.filter((n) => n.type === 'offer' || n.type === 'blog' || n.type === 'advisory');
  }, [appNotifications, tab]);

  const unreadCount = appNotifications.filter((n) => !n.read).length;

  const handleNotificationClick = (n: AppNotification) => {
    markNotificationRead(n.id);
    if (n.type === 'rx_tests_found' && n.rxId) {
      navigate('prescriptionStatus', { recordId: n.rxId, focusSection: 'tests' });
      return;
    }
    if (n.type === 'report_ready' && n.recordId) {
      navigate('recordDetail', { recordId: n.recordId });
      return;
    }
    if (n.actionType === 'priority_rebook') {
      const linked = n.appointmentId
        ? srotasServices.repositories.appointments.getById(n.appointmentId)
        : undefined;
      const targetDoctorId = n.doctorId || linked?.doctorId;
      if (targetDoctorId) {
        pushNav({ type: 'doctorBooking', doctorId: targetDoctorId, step: 2 });
        return;
      }
    }
    if (n.appointmentId) {
      pushNav({ type: 'doctorVisitDetail', appointmentId: n.appointmentId });
      return;
    }
    if (n.type === 'order_update') {
      if (n.orderId) {
        navigate('orderDetail', { orderId: n.orderId });
      } else {
        pushNav({ type: 'bookingsPage' });
      }
    }
  };

  const handleStillComingAction = (
    e: React.MouseEvent,
    n: AppNotification,
    stillComing: boolean
  ) => {
    e.stopPropagation();
    if (!n.appointmentId) return;
    srotasServices.booking.handleStillComingResponse(n.appointmentId, stillComing);
    markNotificationRead(n.id);
    refreshAppointments();
    refreshNotifications();
  };

  const renderIcon = (n: AppNotification) => {
    if (n.type === 'rx_tests_found') {
      return (
        <div className="w-10 h-10 rounded-[14px] bg-[#1E9E6A]/15 text-[#1E9E6A] flex items-center justify-center shrink-0">
          <FileText className="w-5 h-5" />
        </div>
      );
    }
    if (n.type === 'reminder' && n.appointmentId) {
      return (
        <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
          <CalendarClock className="w-5 h-5" />
        </div>
      );
    }
    if (n.type === 'report_ready' || n.type === 'order_update') {
      return (
        <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>
      );
    }
    if (n.id === 'notif-fasting') {
      return (
        <div className="w-10 h-10 rounded-[14px] bg-[#F4A62A]/20 text-[#0B2B33] flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
      );
    }
    return (
      <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
        <ShieldCheck className="w-5 h-5" />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
      <Header
        variant="plain"
        title={language === 'hi' ? 'सूचनाएं' : 'Notifications'}
        subtitle={unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
        onBack={popNav}
        rightAction={
          unreadCount > 0 ? (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="text-[12px] font-bold text-[#0F5C6B] inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#EAF7F4] cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all read</span>
            </button>
          ) : undefined
        }
      />

      <div className="px-4 py-4 flex flex-col gap-4">
        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            { id: 'all', label: 'All', count: appNotifications.length },
            { id: 'orders', label: 'Orders' },
            { id: 'reports', label: 'Reports' },
            { id: 'offers', label: 'Offers' },
          ]}
        />

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Bell className="w-6 h-6" />}
            title="No notifications in this tab"
            description="Booking updates, report alerts, and important prep reminders appear here."
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {filtered.map((n) => {
              const title = language === 'hi' ? n.titleHi : n.titleEn;
              const message = language === 'hi' ? n.bodyHi : n.bodyEn;
              const timeLabel = language === 'hi' ? n.timeHi : n.timeEn;
              const linkedAppt = n.appointmentId
                ? srotasServices.repositories.appointments.getById(n.appointmentId)
                : undefined;
              const showStillComingActions =
                (n.actionType === 'still_coming_prompt' || n.reminderType === 'still_coming_2h') &&
                linkedAppt &&
                shouldShowStillComingPrompt(linkedAppt);
              const showDiscussReport =
                Boolean(n.recordId) &&
                (n.actionType === 'discuss_report' || n.type === 'report_ready');

              const showPriorityRebook =
                n.actionType === 'priority_rebook' &&
                Boolean(n.doctorId || linkedAppt?.doctorId);

              const isActionable =
                n.type === 'rx_tests_found' ||
                n.type === 'report_ready' ||
                n.type === 'order_update' ||
                Boolean(n.appointmentId) ||
                showPriorityRebook;

              return (
                <div
                  key={n.id}
                  onClick={() => handleNotificationClick(n)}
                  role={isActionable ? 'button' : undefined}
                  tabIndex={isActionable ? 0 : undefined}
                  className={`p-3.5 rounded-[18px] border flex flex-col gap-2.5 transition-all ${
                    !n.read
                      ? 'bg-[#EAF7F4]/70 border-[#7EE0C3]/60'
                      : 'bg-white border-[#DCE8EA]'
                  } ${isActionable ? 'cursor-pointer hover:border-[#138A94]' : ''}`}
                >
                  <div className="flex items-start gap-3">
                    {renderIcon(n)}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13.5px] font-bold text-[#0B2B33] flex items-center gap-1.5">
                          {!n.read && (
                            <span className="w-2 h-2 rounded-full bg-[#E8503A] shrink-0" />
                          )}
                          <span className="truncate">{title}</span>
                        </span>
                        <span className="text-[11px] font-medium text-[#5B7480] shrink-0">
                          {timeLabel}
                        </span>
                      </div>
                      <p className="text-[12.5px] text-[#5B7480] mt-1 leading-snug">{message}</p>
                    </div>
                    {isActionable && (
                      <ChevronRight className="w-4 h-4 text-[#0F5C6B] shrink-0 mt-1" />
                    )}
                  </div>

                  {showStillComingActions && (
                    <div className="grid grid-cols-2 gap-2 pl-[52px]">
                      <button
                        type="button"
                        onClick={(e) => handleStillComingAction(e, n, true)}
                        className="min-h-[44px] px-3 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13px] font-semibold cursor-pointer"
                      >
                        {docCopy.yesComingBtn || 'Yes'}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleStillComingAction(e, n, false)}
                        className="min-h-[44px] px-3 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold cursor-pointer"
                      >
                        {docCopy.noCancelBtn || 'No'}
                      </button>
                    </div>
                  )}

                  {showPriorityRebook && (
                    <div className="pl-[52px]">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          markNotificationRead(n.id);
                          const targetDocId = n.doctorId || linkedAppt?.doctorId;
                          if (targetDocId) {
                            pushNav({
                              type: 'doctorBooking',
                              doctorId: targetDocId,
                              step: 2,
                            });
                          }
                        }}
                        className="min-h-[44px] px-4 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <CalendarClock className="w-4 h-4 shrink-0" />
                        <span>
                          {language === 'hi'
                            ? 'प्राथमिकता स्लॉट बुक करें'
                            : 'Book priority slot'}
                        </span>
                      </button>
                    </div>
                  )}

                  {showDiscussReport && n.recordId && (
                    <div className="pl-[52px]">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          markNotificationRead(n.id);
                          openDoctorMatch(n.recordId!);
                        }}
                        className="min-h-[44px] px-4 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Stethoscope className="w-4 h-4 shrink-0" />
                        <span>
                          {docCopy.discussWithDoctorBtn || 'Discuss with a doctor'}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <AdvisorBanner
          title="Need to check a booking or report?"
          onCall={() => openHelp({ context: 'Notifications', preselected: 'call' })}
          onCallback={() => pushNav({ type: 'callbackPage' })}
        />
      </div>
    </div>
  );
};

export default NotificationsPage;
