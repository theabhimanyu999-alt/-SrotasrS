import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  ClipboardCheck,
  KeyRound,
  ListChecks,
  Lock,
  MessageSquare,
  PlusCircle,
  Receipt,
  Settings,
  Stethoscope,
  Users,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { srotasServices } from '../../services';
import { AdminClinicDeskPage } from './AdminClinicDeskPage';
import { AdminDoctorsListPage } from './AdminDoctorsListPage';
import { AdminDoctorWizardPage } from './AdminDoctorWizardPage';
import { AdminGoLivePage } from './AdminGoLivePage';
import { AdminRefundsPage } from './AdminRefundsPage';
import { AdminReviewsPage } from './AdminReviewsPage';
import { AdminScheduleBuilderPage } from './AdminScheduleBuilderPage';
import { AdminSettingsPage } from './AdminSettingsPage';
import { AdminSectionId, getTodayISO, inputClass } from './adminShared';

const ADMIN_UNLOCK_KEY = 'srotas_admin_unlocked_v1';

interface AdminPortalProps {
  initialSection?: AdminSectionId;
  initialDoctorId?: string;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({
  initialSection = 'desk',
  initialDoctorId,
}) => {
  const { resetNav, setActiveTab, refreshAppointments, refreshNotifications } = useApp();

  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && window.sessionStorage.getItem(ADMIN_UNLOCK_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  const [section, setSection] = useState<AdminSectionId>(initialSection);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | undefined>(initialDoctorId);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [refreshTick, setRefreshTick] = useState(0);

  const handleDataChanged = () => {
    refreshAppointments();
    refreshNotifications();
    setRefreshTick((v) => v + 1);
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!srotasServices.admin.verifyPin(pinInput)) {
      setPinError('Incorrect PIN. Please check the clinic admin PIN and try again.');
      return;
    }
    setPinError(null);
    setUnlocked(true);
    try {
      window.sessionStorage.setItem(ADMIN_UNLOCK_KEY, '1');
    } catch {
      // ignore
    }
  };

  const handleLock = () => {
    setUnlocked(false);
    setPinInput('');
    try {
      window.sessionStorage.removeItem(ADMIN_UNLOCK_KEY);
    } catch {
      // ignore
    }
  };

  const handleExitToPatientApp = () => {
    resetNav();
    setActiveTab('home');
    try {
      window.history.replaceState(null, '', '#/h1/home');
    } catch {
      // ignore
    }
  };

  const kpis = useMemo(() => {
    const todayISO = getTodayISO();
    const appts = srotasServices.repositories.appointments.getAll();
    const todayVisits = appts.filter(
      (a) =>
        (a.dateISO || a.date) === todayISO &&
        a.lifecycleState !== 'cancelled' &&
        a.lifecycleState !== 'no_show'
    ).length;
    const publishedDoctors = srotasServices.admin.getPublishedDoctors().length;
    const allDocs = srotasServices.admin.getAllDoctors(true);
    const pendingGoLive = allDocs.filter((d) => {
      const st = srotasServices.admin.getDoctorStatus(d);
      return st === 'draft' || st === 'verification_pending';
    }).length;
    const pendingRefunds = srotasServices.admin
      .getRefundsQueue()
      .filter((r) => r.payoutStatus === 'pending').length;
    const reportedReviews = srotasServices.admin
      .getAllDoctorReviews()
      .filter((r) => r.reported).length;

    return {
      todayVisits,
      publishedDoctors,
      pendingGoLive,
      pendingRefunds,
      reportedReviews,
    };
  }, [refreshTick]);

  const navItems: Array<{
    id: AdminSectionId;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    {
      id: 'desk',
      label: 'Clinic Desk',
      icon: <ClipboardCheck className="w-4 h-4 shrink-0" />,
      badge: kpis.todayVisits,
    },
    {
      id: 'doctors',
      label: 'Doctors',
      icon: <Users className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'wizard',
      label: 'Add / Edit Doctor',
      icon: <PlusCircle className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'schedule',
      label: 'Schedule Builder',
      icon: <CalendarClock className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'golive',
      label: 'Go-Live Checklist',
      icon: <ListChecks className="w-4 h-4 shrink-0" />,
      badge: kpis.pendingGoLive > 0 ? kpis.pendingGoLive : undefined,
    },
    {
      id: 'reviews',
      label: 'Reviews',
      icon: <MessageSquare className="w-4 h-4 shrink-0" />,
      badge: kpis.reportedReviews > 0 ? kpis.reportedReviews : undefined,
    },
    {
      id: 'refunds',
      label: 'Refunds & Audit',
      icon: <Receipt className="w-4 h-4 shrink-0" />,
      badge: kpis.pendingRefunds > 0 ? kpis.pendingRefunds : undefined,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <Settings className="w-4 h-4 shrink-0" />,
    },
  ];

  // PIN GATE
  if (!unlocked) {
    return (
      <div className="min-h-screen w-full bg-[#F3F9F9] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-[420px] bg-white rounded-[24px] border border-[#0B2B33]/[0.08] p-6 sm:p-7 flex flex-col gap-5 shadow-[0_8px_32px_rgba(11,43,51,0.06)]">
          <div className="flex items-center justify-between">
            <div className="w-11 h-11 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <button
              type="button"
              onClick={handleExitToPatientApp}
              className="min-h-[44px] px-3 rounded-full text-[13px] font-semibold text-[#0F5C6B] hover:bg-[#EAF7F4] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Patient app</span>
            </button>
          </div>

          <div>
            <h1 className="text-[21px] font-bold text-[#0B2B33] tracking-tight">
              Clinic &amp; Doctor Admin
            </h1>
            <p className="text-[13.5px] text-[#5B7480] mt-1">
              Enter your 4-digit clinic PIN to manage onboarding, schedules, Clinic Desk, and
              settings.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="flex flex-col gap-3.5">
            <input
              type="password"
              inputMode="numeric"
              autoFocus
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter clinic PIN (default 2468)"
              className={`${inputClass} tracking-widest text-center text-[17px] font-bold tabular-nums`}
            />
            {pinError && (
              <p className="text-[12.5px] font-semibold text-[#D64545]">{pinError}</p>
            )}
            <button
              type="submit"
              className="min-h-[46px] w-full rounded-[14px] bg-[#0F5C6B] text-white text-[14.5px] font-semibold cursor-pointer hover:bg-[#0c4a56]"
            >
              Unlock Admin Console
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#F3F9F9] flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-[260px] shrink-0 bg-white border-r border-[#0B2B33]/[0.08] flex-col justify-between p-4 sticky top-0 h-screen">
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-2.5 px-2 pt-1">
            <div className="w-9 h-9 rounded-[12px] bg-[#0F5C6B] text-white flex items-center justify-center shrink-0">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[15px] font-bold text-[#0B2B33] truncate">Srotas Admin</p>
              <p className="text-[11.5px] text-[#5B7480] truncate">Clinic &amp; Onboarding</p>
            </div>
          </div>

          <nav className="flex flex-col gap-1" aria-label="Admin sections">
            {navItems.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'wizard' && section !== 'wizard') {
                      setWizardStep(1);
                    }
                    setSection(item.id);
                  }}
                  className={`min-h-[44px] px-3.5 rounded-[14px] text-[13.5px] font-semibold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]/25'
                      : 'text-[#5B7480] hover:bg-[#F3F9F9] hover:text-[#0B2B33] border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2.5 whitespace-nowrap">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="px-2 py-0.5 rounded-full bg-white text-[#0F5C6B] border border-[#0F5C6B]/20 text-[11.5px] font-bold tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-2 pt-4 border-t border-[#0B2B33]/[0.08]">
          <button
            type="button"
            onClick={handleExitToPatientApp}
            className="min-h-[44px] px-3.5 rounded-[14px] bg-[#F3F9F9] text-[#0B2B33] text-[13px] font-semibold flex items-center gap-2 cursor-pointer hover:bg-[#EAF7F4]"
          >
            <ArrowLeft className="w-4 h-4 text-[#0F5C6B]" />
            <span className="whitespace-nowrap">Back to patient app</span>
          </button>
          <button
            type="button"
            onClick={handleLock}
            className="min-h-[44px] px-3.5 rounded-[14px] bg-white text-[#5B7480] border border-[#0B2B33]/10 text-[13px] font-semibold flex items-center gap-2 cursor-pointer hover:text-[#0B2B33]"
          >
            <Lock className="w-4 h-4" />
            <span className="whitespace-nowrap">Lock admin</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Mobile + Desktop Header */}
        <header className="bg-white border-b border-[#0B2B33]/[0.08] px-4 sm:px-6 py-3 flex flex-col gap-3 sticky top-0 z-20">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 md:hidden">
              <div className="w-8 h-8 rounded-[10px] bg-[#0F5C6B] text-white flex items-center justify-center shrink-0">
                <Stethoscope className="w-4 h-4" />
              </div>
              <span className="text-[15.5px] font-bold text-[#0B2B33] whitespace-nowrap">
                Srotas Admin
              </span>
            </div>

            <div className="hidden md:block">
              <p className="text-[12.5px] font-semibold text-[#5B7480]">
                Live operations · Changes propagate immediately to patient screens
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExitToPatientApp}
                className="md:hidden min-h-[44px] px-3 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[12.5px] font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>App</span>
              </button>
              <button
                type="button"
                onClick={handleLock}
                className="md:hidden min-h-[44px] px-3 rounded-full bg-[#F3F9F9] text-[#5B7480] text-[12.5px] font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Lock</span>
              </button>
            </div>
          </div>

          {/* Mobile horizontal nav */}
          <div className="flex md:hidden gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {navItems.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'wizard' && section !== 'wizard') {
                      setWizardStep(1);
                    }
                    setSection(item.id);
                  }}
                  className={`min-h-[44px] px-3.5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border cursor-pointer ${
                    active
                      ? 'bg-[#0F5C6B] text-white border-[#0F5C6B]'
                      : 'bg-[#F3F9F9] text-[#5B7480] border-[#0B2B33]/10'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="opacity-85 tabular-nums">({item.badge})</span>
                  )}
                </button>
              );
            })}
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-5 flex flex-col gap-5">
          {/* Top KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Today visits', value: kpis.todayVisits, target: 'desk' as const },
              {
                label: 'Published doctors',
                value: kpis.publishedDoctors,
                target: 'doctors' as const,
              },
              {
                label: 'Pending go-live',
                value: kpis.pendingGoLive,
                target: 'golive' as const,
              },
              {
                label: 'Pending refunds',
                value: kpis.pendingRefunds,
                target: 'refunds' as const,
              },
              {
                label: 'Reported reviews',
                value: kpis.reportedReviews,
                target: 'reviews' as const,
              },
            ].map((kpi) => (
              <button
                key={kpi.label}
                type="button"
                onClick={() => setSection(kpi.target)}
                className="bg-white rounded-[16px] border border-[#0B2B33]/[0.08] p-3.5 text-left hover:border-[#0F5C6B]/30 cursor-pointer"
              >
                <span className="text-[11.5px] font-semibold text-[#5B7480] block">
                  {kpi.label}
                </span>
                <span className="text-[22px] font-bold text-[#0B2B33] tabular-nums mt-0.5 block">
                  {kpi.value}
                </span>
              </button>
            ))}
          </div>

          {section === 'desk' && (
            <AdminClinicDeskPage refreshTick={refreshTick} onDataChanged={handleDataChanged} />
          )}

          {section === 'doctors' && (
            <AdminDoctorsListPage
              refreshTick={refreshTick}
              onDataChanged={handleDataChanged}
              onAddDoctor={() => {
                setSelectedDoctorId(undefined);
                setWizardStep(1);
                setSection('wizard');
              }}
              onEditDoctor={(id) => {
                setSelectedDoctorId(id);
                setWizardStep(1);
                setSection('wizard');
              }}
              onOpenSchedule={(id) => {
                setSelectedDoctorId(id);
                setSection('schedule');
              }}
              onOpenGoLive={(id) => {
                setSelectedDoctorId(id);
                setSection('golive');
              }}
            />
          )}

          {section === 'wizard' && (
            <AdminDoctorWizardPage
              doctorId={selectedDoctorId}
              initialStep={wizardStep}
              onDataChanged={handleDataChanged}
              onSavedDoctor={(id) => setSelectedDoctorId(id)}
              onOpenScheduleBuilder={(id) => {
                setSelectedDoctorId(id);
                setSection('schedule');
              }}
              onPublished={() => setSection('doctors')}
            />
          )}

          {section === 'schedule' && (
            <AdminScheduleBuilderPage
              doctorId={selectedDoctorId}
              refreshTick={refreshTick}
              onSelectDoctorId={(id) => setSelectedDoctorId(id)}
              onDataChanged={handleDataChanged}
            />
          )}

          {section === 'golive' && (
            <AdminGoLivePage
              doctorId={selectedDoctorId}
              refreshTick={refreshTick}
              onSelectDoctorId={(id) => setSelectedDoctorId(id)}
              onOpenWizardStep={(id, st) => {
                setSelectedDoctorId(id);
                setWizardStep(st);
                setSection('wizard');
              }}
              onOpenSchedule={(id) => {
                setSelectedDoctorId(id);
                setSection('schedule');
              }}
              onDataChanged={handleDataChanged}
            />
          )}

          {section === 'reviews' && (
            <AdminReviewsPage refreshTick={refreshTick} onDataChanged={handleDataChanged} />
          )}

          {section === 'refunds' && (
            <AdminRefundsPage refreshTick={refreshTick} onDataChanged={handleDataChanged} />
          )}

          {section === 'settings' && (
            <AdminSettingsPage refreshTick={refreshTick} onDataChanged={handleDataChanged} />
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminPortal;
