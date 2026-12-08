import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Plus,
  Search,
  Stethoscope,
  Trash2,
  UserCheck,
  UserX,
  XCircle,
} from 'lucide-react';
import dataService, { TestItem } from '../../data/dataService';
import { srotasServices } from '../../services';
import type {
  AdvisedTestRef,
  AppointmentRecord,
  PaymentMethod,
  PrescribedMedication,
} from '../../services/types';
import {
  getAppointmentStateMeta,
  getTodayISO,
  inputClass,
  selectClass,
} from './adminShared';

type DeskTab = 'today' | 'upcoming' | 'completed' | 'cancelled';

interface AdminClinicDeskPageProps {
  refreshTick: number;
  onDataChanged: () => void;
}

export const AdminClinicDeskPage: React.FC<AdminClinicDeskPageProps> = ({
  refreshTick,
  onDataChanged,
}) => {
  const [tab, setTab] = useState<DeskTab>('today');
  const [clinicFilter, setClinicFilter] = useState<string>('all');
  const [doctorFilter, setDoctorFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [notice, setNotice] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);

  // Active inline panels per appointment
  const [activeCompleteId, setActiveCompleteId] = useState<string | null>(null);
  const [activeDelayId, setActiveDelayId] = useState<string | null>(null);
  const [activeCancelId, setActiveCancelId] = useState<string | null>(null);
  const [activeNoShowConfirmId, setActiveNoShowConfirmId] = useState<string | null>(null);
  const [activePayId, setActivePayId] = useState<string | null>(null);

  // Completion form state
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [diagnosisSummary, setDiagnosisSummary] = useState('');
  const [prescriptionFileName, setPrescriptionFileName] = useState('');
  const [followUpInDays, setFollowUpInDays] = useState('14');
  const [followUpNotes, setFollowUpNotes] = useState('');
  const [testSearch, setTestSearch] = useState('');
  const [advisedTests, setAdvisedTests] = useState<AdvisedTestRef[]>([]);
  const [medications, setMedications] = useState<PrescribedMedication[]>([]);
  const [medDraft, setMedDraft] = useState<PrescribedMedication>({
    name: '',
    dosage: '',
    frequency: 'Once daily',
    duration: '7 days',
  });

  // Other inline action states
  const [customDelayMins, setCustomDelayMins] = useState('15');
  const [cancelReason, setCancelReason] = useState('');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('upi');

  const todayISO = getTodayISO();
  const allTests = useMemo(() => dataService.getTests(), []);
  const clinics = useMemo(() => srotasServices.admin.getAllClinics(), [refreshTick]);
  const doctors = useMemo(() => srotasServices.admin.getAllDoctors(true), [refreshTick]);

  const appointments = useMemo(() => {
    return srotasServices.repositories.appointments
      .getAll()
      .slice()
      .sort((a, b) => {
        const da = a.scheduledAtISO || a.dateISO || a.date || '';
        const db = b.scheduledAtISO || b.dateISO || b.date || '';
        return da.localeCompare(db);
      });
  }, [refreshTick]);

  const tabCounts = useMemo(() => {
    let today = 0;
    let upcoming = 0;
    let completed = 0;
    let cancelled = 0;

    for (const a of appointments) {
      const dateStr = a.dateISO || a.date || '';
      const active =
        a.lifecycleState !== 'completed' &&
        a.lifecycleState !== 'cancelled' &&
        a.lifecycleState !== 'no_show';
      if (a.lifecycleState === 'completed') {
        completed += 1;
      } else if (a.lifecycleState === 'cancelled' || a.lifecycleState === 'no_show') {
        cancelled += 1;
      } else if (active && dateStr === todayISO) {
        today += 1;
      } else if (active) {
        upcoming += 1;
      }
    }
    return { today, upcoming, completed, cancelled };
  }, [appointments, todayISO]);

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return appointments.filter((a) => {
      const dateStr = a.dateISO || a.date || '';
      const active =
        a.lifecycleState !== 'completed' &&
        a.lifecycleState !== 'cancelled' &&
        a.lifecycleState !== 'no_show';

      if (tab === 'today') {
        if (!active || dateStr !== todayISO) return false;
      } else if (tab === 'upcoming') {
        if (!active || dateStr === todayISO) return false;
      } else if (tab === 'completed') {
        if (a.lifecycleState !== 'completed') return false;
      } else if (tab === 'cancelled') {
        if (a.lifecycleState !== 'cancelled' && a.lifecycleState !== 'no_show') return false;
      }

      if (clinicFilter !== 'all' && a.clinicId !== clinicFilter && a.clinic !== clinicFilter) {
        return false;
      }
      if (doctorFilter !== 'all' && a.doctorId !== doctorFilter) {
        return false;
      }
      if (q) {
        const hay = `${a.id} ${a.patientName} ${a.doctorName} ${a.clinic} ${a.slot}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [appointments, tab, clinicFilter, doctorFilter, searchQuery, todayISO]);

  const matchingTests = useMemo(() => {
    const q = testSearch.trim().toLowerCase();
    if (!q) return allTests.slice(0, 6);
    return allTests
      .filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          (t.alsoKnownAs || []).some((alias) => alias.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [allTests, testSearch]);

  const closeAllPanels = () => {
    setActiveCompleteId(null);
    setActiveDelayId(null);
    setActiveCancelId(null);
    setActiveNoShowConfirmId(null);
    setActivePayId(null);
  };

  const openCompleteForm = (appt: AppointmentRecord) => {
    closeAllPanels();
    setActiveCompleteId(appt.id);
    setClinicalNotes(appt.notes || '');
    setDiagnosisSummary('');
    setPrescriptionFileName('');
    setFollowUpInDays('14');
    setFollowUpNotes('');
    setAdvisedTests(appt.testsAdvised ? [...appt.testsAdvised] : []);
    setMedications([]);
    setTestSearch('');
  };

  const toggleAdvisedTest = (test: TestItem) => {
    setAdvisedTests((prev) => {
      if (prev.some((x) => x.id === test.id)) {
        return prev.filter((x) => x.id !== test.id);
      }
      return [
        ...prev,
        {
          id: test.id,
          name: test.name,
          price: test.price,
          reportHours: test.reportHours,
          fasting: test.fasting,
        },
      ];
    });
  };

  const handleAddMedication = () => {
    if (!medDraft.name.trim()) return;
    setMedications((prev) => [
      ...prev,
      {
        name: medDraft.name.trim(),
        dosage: medDraft.dosage.trim() || '1 tab',
        frequency: medDraft.frequency.trim() || 'Once daily',
        duration: medDraft.duration.trim() || '5 days',
      },
    ]);
    setMedDraft({
      name: '',
      dosage: '',
      frequency: 'Once daily',
      duration: '7 days',
    });
  };

  const handleCheckIn = (appt: AppointmentRecord) => {
    const res = srotasServices.booking.checkInAppointment(appt.id);
    if (!res.ok) {
      setNotice({ tone: 'err', text: res.error || 'Could not mark arrived.' });
      return;
    }
    setNotice({ tone: 'ok', text: `${appt.patientName} marked as Arrived.` });
    onDataChanged();
  };

  const handleStartConsultation = (appt: AppointmentRecord) => {
    const res = srotasServices.booking.startConsultation(appt.id);
    if (!res.ok) {
      setNotice({ tone: 'err', text: res.error || 'Could not move visit to With doctor.' });
      return;
    }
    setNotice({ tone: 'ok', text: `${appt.patientName} is now marked With doctor.` });
    onDataChanged();
  };

  const handleCompleteSubmit = (appt: AppointmentRecord) => {
    if (!clinicalNotes.trim()) {
      setNotice({ tone: 'err', text: 'Please enter visit notes or clinical advice before completing.' });
      return;
    }
    const parsedDays = Number(followUpInDays);
    const res = srotasServices.booking.completeConsultation({
      appointmentId: appt.id,
      clinicalNotes: clinicalNotes.trim(),
      diagnosisSummary: diagnosisSummary.trim() || undefined,
      prescriptionFileName: prescriptionFileName.trim() || undefined,
      prescriptionDate: prescriptionFileName.trim() ? todayISO : undefined,
      advisedTests,
      prescribedMedications: medications,
      followUpInDays: Number.isFinite(parsedDays) && parsedDays > 0 ? parsedDays : undefined,
      followUpNotes: followUpNotes.trim() || undefined,
    });
    if (!res.ok) {
      setNotice({ tone: 'err', text: res.error || 'Could not save visit summary.' });
      return;
    }
    setActiveCompleteId(null);
    setNotice({
      tone: 'ok',
      text: `Visit summary saved for ${appt.patientName}. Patient notification and Visit Summary updated.`,
    });
    onDataChanged();
  };

  const handleSetDelay = (appt: AppointmentRecord, minutes?: number) => {
    const res = srotasServices.booking.setClinicDelay(appt.id, minutes, true);
    if (!res.ok) {
      setNotice({ tone: 'err', text: res.error || 'Could not update delay.' });
      return;
    }
    setActiveDelayId(null);
    setNotice({
      tone: 'ok',
      text:
        minutes && minutes > 0
          ? `Set ${minutes}-minute clinic delay for ${appt.patientName} and sent delay alert.`
          : `Cleared clinic delay for ${appt.patientName}.`,
    });
    onDataChanged();
  };

  const handleCollectPayAtClinic = (appt: AppointmentRecord) => {
    const res = srotasServices.booking.collectPayAtClinic(appt.id, payMethod);
    if (!res.ok) {
      setNotice({ tone: 'err', text: res.error || 'Could not record payment.' });
      return;
    }
    setActivePayId(null);
    setNotice({
      tone: 'ok',
      text: `Recorded ₹${appt.payableAmount ?? appt.fee} paid at clinic via ${payMethod.toUpperCase()} for ${appt.patientName}.`,
    });
    onDataChanged();
  };

  const handleCancelByClinic = (appt: AppointmentRecord) => {
    if (!cancelReason.trim()) {
      setNotice({ tone: 'err', text: 'Please enter a clinic cancellation reason.' });
      return;
    }
    const res = srotasServices.booking.cancelAppointmentByClinic(appt.id, cancelReason.trim());
    if (!res.ok) {
      setNotice({ tone: 'err', text: res.error || 'Could not cancel visit.' });
      return;
    }
    setActiveCancelId(null);
    setCancelReason('');
    setNotice({
      tone: 'ok',
      text: `Cancelled ${appt.id}. Slot released, priority rebook alert sent${
        res.payment ? ', and online refund queued' : ''
      }.`,
    });
    onDataChanged();
  };

  const handleNoShowClick = (appt: AppointmentRecord) => {
    const check = srotasServices.admin.canMarkNoShow(appt);
    if (check.allowed) {
      const res = srotasServices.admin.markNoShowEnforced(appt.id, false);
      if (res.ok) {
        setNotice({ tone: 'ok', text: `${appt.patientName} marked No-show.` });
        onDataChanged();
      } else {
        setNotice({ tone: 'err', text: res.error || 'Could not mark No-show.' });
      }
      return;
    }
    closeAllPanels();
    setActiveNoShowConfirmId(appt.id);
  };

  const handleConfirmNoShowOverride = (appt: AppointmentRecord) => {
    const res = srotasServices.admin.markNoShowEnforced(appt.id, true);
    if (!res.ok) {
      setNotice({ tone: 'err', text: res.error || 'Could not mark No-show.' });
      return;
    }
    setActiveNoShowConfirmId(null);
    setNotice({
      tone: 'ok',
      text: `${appt.patientName} marked No-show (cutoff override logged).`,
    });
    onDataChanged();
  };

  const settings = srotasServices.admin.getSettings();

  return (
    <div className="flex flex-col gap-5">
      {/* Header & filters */}
      <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-[19px] font-bold text-[#0B2B33] tracking-tight">Clinic Desk</h2>
            <p className="text-[13px] text-[#5B7480] mt-0.5">
              Live visit check-in, delays, pay-at-clinic collection, completion &amp; cancellations.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'today', label: 'Today', count: tabCounts.today },
                { id: 'upcoming', label: 'Upcoming', count: tabCounts.upcoming },
                { id: 'completed', label: 'Completed', count: tabCounts.completed },
                { id: 'cancelled', label: 'Cancelled / Missed', count: tabCounts.cancelled },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`min-h-[44px] px-3.5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer tabular-nums border ${
                    active
                      ? 'bg-[#0F5C6B] text-white border-[#0F5C6B]'
                      : 'bg-[#F3F9F9] text-[#5B7480] border-[#0B2B33]/10 hover:bg-[#EAF7F4]'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="opacity-85">({item.count})</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#788F99] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search patient, booking ID, doctor..."
              className={`${inputClass} pl-10`}
            />
          </div>
          <select
            value={clinicFilter}
            onChange={(e) => setClinicFilter(e.target.value)}
            className={selectClass}
            aria-label="Filter by clinic"
          >
            <option value="all">All clinics</option>
            {clinics.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.locality})
              </option>
            ))}
          </select>
          <select
            value={doctorFilter}
            onChange={(e) => setDoctorFilter(e.target.value)}
            className={selectClass}
            aria-label="Filter by doctor"
          >
            <option value="all">All doctors</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {notice && (
        <div
          className={`rounded-[16px] px-4 py-3 border text-[13.5px] font-medium flex items-center justify-between gap-3 ${
            notice.tone === 'ok'
              ? 'bg-[#EAF7F4] border-[#1E9E6A]/35 text-[#0B2B33]'
              : 'bg-[#FDF0F0] border-[#D64545]/35 text-[#D64545]'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-[12px] font-semibold underline shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {filteredAppointments.length === 0 ? (
        <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-8 text-center flex flex-col items-center gap-2">
          <Calendar className="w-8 h-8 text-[#0F5C6B]/60" />
          <p className="text-[15px] font-bold text-[#0B2B33]">No appointments in this view</p>
          <p className="text-[13px] text-[#5B7480]">
            Switch tabs above or clear search and clinic filters to view other bookings.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          {filteredAppointments.map((appt) => {
            const stateMeta = getAppointmentStateMeta(appt);
            const isActive =
              appt.lifecycleState !== 'completed' &&
              appt.lifecycleState !== 'cancelled' &&
              appt.lifecycleState !== 'no_show';
            const isPayAtClinicDue =
              appt.paymentMode === 'pay_at_clinic' && appt.paymentState !== 'paid';
            const noShowCheck = srotasServices.admin.canMarkNoShow(appt);

            return (
              <div
                key={appt.id}
                className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 sm:p-5 flex flex-col gap-4"
              >
                {/* Row header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[15.5px] font-bold text-[#0B2B33]">
                        {appt.patientName}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold border ${stateMeta.bg} ${stateMeta.text} ${stateMeta.border}`}
                      >
                        {stateMeta.label}
                      </span>
                      <span className="text-[12px] font-semibold text-[#5B7480] tabular-nums">
                        {appt.id}
                      </span>
                      {appt.checkInToken && (
                        <span className="text-[12px] font-semibold text-[#0F5C6B] bg-[#EAF7F4] px-2.5 py-0.5 rounded-full tabular-nums">
                          Token {appt.checkInToken}
                        </span>
                      )}
                    </div>
                    <p className="text-[13.5px] text-[#0B2B33] font-medium">
                      {appt.doctorName} · <span className="text-[#5B7480]">{appt.specialty}</span>
                    </p>
                    <p className="text-[13px] text-[#5B7480] tabular-nums">
                      {appt.slot} · {appt.clinic}
                    </p>
                  </div>

                  <div className="flex flex-row sm:flex-col sm:items-end justify-between gap-1.5 shrink-0">
                    <span className="text-[15px] font-bold text-[#0B2B33] tabular-nums">
                      ₹{appt.payableAmount ?? appt.fee}
                    </span>
                    <span
                      className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full ${
                        appt.paymentState === 'paid'
                          ? 'bg-[#EAF7F4] text-[#1E9E6A]'
                          : appt.paymentState === 'refunded' || appt.paymentState === 'refund_pending'
                          ? 'bg-[#FEF6E8] text-[#A86A0A]'
                          : 'bg-[#F3F9F9] text-[#5B7480]'
                      }`}
                    >
                      {appt.paymentState === 'paid'
                        ? `Paid (${(appt.paymentMethod || 'online').toUpperCase()})`
                        : appt.paymentState === 'refunded'
                        ? 'Refund queued / done'
                        : 'Pay at clinic due'}
                    </span>
                  </div>
                </div>

                {/* Live operational tags */}
                <div className="flex flex-wrap gap-2 text-[12px]">
                  {appt.clinicDelayMinutes && appt.clinicDelayMinutes > 0 && (
                    <span className="px-2.5 py-1 rounded-[10px] bg-[#FEF6E8] text-[#A86A0A] border border-[#A86A0A]/30 font-semibold tabular-nums">
                      Running {appt.clinicDelayMinutes} mins late
                    </span>
                  )}
                  {appt.stillComingConfirmed === true && (
                    <span className="px-2.5 py-1 rounded-[10px] bg-[#EAF7F4] text-[#1E9E6A] font-semibold">
                      Patient confirmed coming
                    </span>
                  )}
                  {appt.sharedReports && appt.sharedReports.length > 0 && (
                    <span className="px-2.5 py-1 rounded-[10px] bg-[#F3F9F9] text-[#0F5C6B] font-semibold tabular-nums">
                      {appt.sharedReports.length} shared report
                      {appt.sharedReports.length > 1 ? 's' : ''}
                    </span>
                  )}
                  {appt.cancellationReason && (
                    <span className="px-2.5 py-1 rounded-[10px] bg-[#FDF0F0] text-[#D64545] font-medium">
                      Reason: {appt.cancellationReason}
                    </span>
                  )}
                </div>

                {/* Large touch-friendly action bar */}
                {isActive && (
                  <div className="flex flex-wrap gap-2 pt-1 border-t border-[#0B2B33]/[0.06]">
                    {appt.lifecycleState === 'confirmed' && (
                      <button
                        type="button"
                        onClick={() => handleCheckIn(appt)}
                        className="min-h-[44px] px-4 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]/25 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#d9f0ea]"
                      >
                        <UserCheck className="w-4 h-4 shrink-0" />
                        <span>Arrived</span>
                      </button>
                    )}

                    {(appt.lifecycleState === 'confirmed' || appt.lifecycleState === 'checked_in') && (
                      <button
                        type="button"
                        onClick={() => handleStartConsultation(appt)}
                        className="min-h-[44px] px-4 rounded-[14px] bg-[#0F5C6B] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#0c4a56]"
                      >
                        <Stethoscope className="w-4 h-4 shrink-0" />
                        <span>With doctor</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        activeCompleteId === appt.id
                          ? setActiveCompleteId(null)
                          : openCompleteForm(appt)
                      }
                      className="min-h-[44px] px-4 rounded-[14px] bg-[#1E9E6A] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-95"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Completed</span>
                    </button>

                    {isPayAtClinicDue && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = activePayId === appt.id ? null : appt.id;
                          closeAllPanels();
                          setActivePayId(next);
                        }}
                        className="min-h-[44px] px-4 rounded-[14px] bg-white text-[#0F5C6B] border border-[#0F5C6B]/30 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#F3F9F9]"
                      >
                        <Banknote className="w-4 h-4 shrink-0" />
                        <span>Paid at clinic</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        const next = activeDelayId === appt.id ? null : appt.id;
                        closeAllPanels();
                        setActiveDelayId(next);
                      }}
                      className="min-h-[44px] px-4 rounded-[14px] bg-[#FEF6E8] text-[#A86A0A] border border-[#A86A0A]/30 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Clock className="w-4 h-4 shrink-0" />
                      <span>Running late</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const next = activeCancelId === appt.id ? null : appt.id;
                        closeAllPanels();
                        setActiveCancelId(next);
                        setCancelReason('');
                      }}
                      className="min-h-[44px] px-4 rounded-[14px] bg-[#FDF0F0] text-[#D64545] border border-[#D64545]/25 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-4 h-4 shrink-0" />
                      <span>Cancel by clinic</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNoShowClick(appt)}
                      className="min-h-[44px] px-4 rounded-[14px] bg-[#F3F9F9] text-[#5B7480] border border-[#0B2B33]/12 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <UserX className="w-4 h-4 shrink-0" />
                      <span>No-show</span>
                    </button>
                  </div>
                )}

                {/* Pay at clinic inline collector */}
                {activePayId === appt.id && (
                  <div className="rounded-[16px] bg-[#F3F9F9] border border-[#0B2B33]/10 p-4 flex flex-col gap-3">
                    <p className="text-[13.5px] font-bold text-[#0B2B33]">
                      Collect ₹{appt.payableAmount ?? appt.fee} at clinic
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(['upi', 'cash', 'card'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setPayMethod(m)}
                          className={`min-h-[44px] px-4 rounded-full text-[13px] font-semibold border cursor-pointer ${
                            payMethod === m
                              ? 'bg-[#0F5C6B] text-white border-[#0F5C6B]'
                              : 'bg-white text-[#5B7480] border-[#0B2B33]/12'
                          }`}
                        >
                          {m.toUpperCase()}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleCollectPayAtClinic(appt)}
                        className="min-h-[44px] px-4 rounded-[14px] bg-[#0F5C6B] text-white text-[13px] font-semibold cursor-pointer"
                      >
                        Confirm payment received
                      </button>
                      <button
                        type="button"
                        onClick={() => setActivePayId(null)}
                        className="min-h-[44px] px-4 rounded-[14px] bg-white text-[#5B7480] border border-[#0B2B33]/12 text-[13px] font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Running late inline form */}
                {activeDelayId === appt.id && (
                  <div className="rounded-[16px] bg-[#FEF6E8] border border-[#A86A0A]/25 p-4 flex flex-col gap-3">
                    <p className="text-[13.5px] font-bold text-[#0B2B33]">
                      Set clinic delay for {appt.patientName}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[10, 20, 30].map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => handleSetDelay(appt, mins)}
                          className="min-h-[44px] px-4 rounded-full bg-white text-[#A86A0A] border border-[#A86A0A]/30 text-[13px] font-semibold cursor-pointer tabular-nums"
                        >
                          +{mins} mins
                        </button>
                      ))}
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={5}
                          max={120}
                          value={customDelayMins}
                          onChange={(e) => setCustomDelayMins(e.target.value)}
                          className="w-24 min-h-[44px] px-3 rounded-[12px] bg-white border border-[#A86A0A]/30 text-[13.5px] text-[#0B2B33] tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => handleSetDelay(appt, Math.max(5, Number(customDelayMins) || 15))}
                          className="min-h-[44px] px-4 rounded-[12px] bg-[#A86A0A] text-white text-[13px] font-semibold cursor-pointer"
                        >
                          Notify
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSetDelay(appt, 0)}
                        className="min-h-[44px] px-4 rounded-full bg-white text-[#5B7480] border border-[#0B2B33]/12 text-[13px] font-semibold cursor-pointer"
                      >
                        Clear delay
                      </button>
                    </div>
                  </div>
                )}

                {/* Cancel by clinic inline form */}
                {activeCancelId === appt.id && (
                  <div className="rounded-[16px] bg-[#FDF0F0] border border-[#D64545]/25 p-4 flex flex-col gap-3">
                    <p className="text-[13.5px] font-bold text-[#D64545]">
                      Cancel visit by clinic
                    </p>
                    <p className="text-[12.5px] text-[#5B7480]">
                      Releasing this slot will trigger a priority rebook notification for{' '}
                      {appt.patientName} and queue a full refund if paid online.
                    </p>
                    <input
                      type="text"
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder="Required reason (e.g., Doctor called into emergency surgery)"
                      className={`${inputClass} bg-white`}
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleCancelByClinic(appt)}
                        className="min-h-[44px] px-4 rounded-[14px] bg-[#D64545] text-white text-[13px] font-semibold cursor-pointer"
                      >
                        Confirm clinic cancellation
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveCancelId(null)}
                        className="min-h-[44px] px-4 rounded-[14px] bg-white text-[#5B7480] border border-[#0B2B33]/12 text-[13px] font-semibold cursor-pointer"
                      >
                        Keep visit
                      </button>
                    </div>
                  </div>
                )}

                {/* No-show rule warning & inline override */}
                {activeNoShowConfirmId === appt.id && (
                  <div className="rounded-[16px] bg-[#FEF6E8] border border-[#A86A0A]/30 p-4 flex flex-col gap-3">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="w-5 h-5 text-[#A86A0A] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[13.5px] font-bold text-[#0B2B33]">
                          Within {settings.noShowCutoffMinutes}-minute no-show grace window
                        </p>
                        <p className="text-[12.5px] text-[#5B7480] mt-0.5 tabular-nums">
                          Currently {noShowCheck.minutesPastSlot} minutes past slot time. Standard
                          policy waits {noShowCheck.cutoffMinutes} minutes.
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleConfirmNoShowOverride(appt)}
                        className="min-h-[44px] px-4 rounded-[14px] bg-[#A86A0A] text-white text-[13px] font-semibold cursor-pointer"
                      >
                        Override rule &amp; mark no-show
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveNoShowConfirmId(null)}
                        className="min-h-[44px] px-4 rounded-[14px] bg-white text-[#5B7480] border border-[#0B2B33]/12 text-[13px] font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Complete consultation inline form */}
                {activeCompleteId === appt.id && (
                  <div className="rounded-[18px] bg-[#F3F9F9] border border-[#0F5C6B]/20 p-4 flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[15px] font-bold text-[#0B2B33] flex items-center gap-2">
                        <FileText className="w-4 h-4 text-[#0F5C6B]" />
                        <span>Complete visit &amp; issue summary</span>
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveCompleteId(null)}
                        className="text-[12.5px] font-semibold text-[#5B7480] underline cursor-pointer"
                      >
                        Close
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="flex flex-col gap-1">
                        <span className="text-[12px] font-semibold text-[#0B2B33]">
                          Diagnosis summary
                        </span>
                        <input
                          type="text"
                          value={diagnosisSummary}
                          onChange={(e) => setDiagnosisSummary(e.target.value)}
                          placeholder="e.g., Controlled HbA1c, mild Vitamin D low"
                          className={`${inputClass} bg-white`}
                        />
                      </label>

                      <label className="flex flex-col gap-1">
                        <span className="text-[12px] font-semibold text-[#0B2B33]">
                          Prescription file / Rx reference
                        </span>
                        <input
                          type="text"
                          value={prescriptionFileName}
                          onChange={(e) => setPrescriptionFileName(e.target.value)}
                          placeholder="e.g., Rx_DrMehta_Visit.pdf"
                          className={`${inputClass} bg-white`}
                        />
                      </label>
                    </div>

                    <label className="flex flex-col gap-1">
                      <span className="text-[12px] font-semibold text-[#0B2B33]">
                        Clinical advice &amp; instructions *
                      </span>
                      <textarea
                        rows={3}
                        value={clinicalNotes}
                        onChange={(e) => setClinicalNotes(e.target.value)}
                        placeholder="Summarize exam findings, diet/lifestyle advice, and next steps..."
                        className="w-full px-3.5 py-2.5 rounded-[14px] bg-white border border-[#0B2B33]/12 text-[14px] text-[#0B2B33] focus:outline-none focus:border-[#0F5C6B]"
                      />
                    </label>

                    {/* Advised tests picker */}
                    <div className="flex flex-col gap-2">
                      <span className="text-[12px] font-semibold text-[#0B2B33]">
                        Tag suggested lab tests ({advisedTests.length} selected)
                      </span>
                      {advisedTests.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {advisedTests.map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() =>
                                setAdvisedTests((prev) => prev.filter((x) => x.id !== t.id))
                              }
                              className="min-h-[36px] px-3 rounded-full bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]/25 text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <span>{t.name}</span>
                              <span className="text-[#D64545]">×</span>
                            </button>
                          ))}
                        </div>
                      )}
                      <input
                        type="text"
                        value={testSearch}
                        onChange={(e) => setTestSearch(e.target.value)}
                        placeholder="Search catalogue tests (e.g., HbA1c, CBC, Thyroid)..."
                        className={`${inputClass} bg-white`}
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {matchingTests.map((t) => {
                          const picked = advisedTests.some((x) => x.id === t.id);
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => toggleAdvisedTest(t)}
                              className={`min-h-[36px] px-3 rounded-full text-[12px] font-medium border cursor-pointer tabular-nums ${
                                picked
                                  ? 'bg-[#0F5C6B] text-white border-[#0F5C6B]'
                                  : 'bg-white text-[#5B7480] border-[#0B2B33]/12 hover:bg-[#EAF7F4]'
                              }`}
                            >
                              {picked ? '✓ ' : '+ '}
                              {t.name} (₹{t.price})
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Prescribed medications */}
                    <div className="flex flex-col gap-2">
                      <span className="text-[12px] font-semibold text-[#0B2B33]">
                        Prescribed medicines ({medications.length})
                      </span>
                      {medications.length > 0 && (
                        <div className="flex flex-col gap-1.5">
                          {medications.map((m, idx) => (
                            <div
                              key={`${m.name}-${idx}`}
                              className="flex items-center justify-between gap-2 px-3 py-2 rounded-[12px] bg-white border border-[#0B2B33]/10 text-[12.5px]"
                            >
                              <span className="text-[#0B2B33] font-medium">
                                {m.name} · {m.dosage} · {m.frequency} · {m.duration}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setMedications((prev) => prev.filter((_, i) => i !== idx))
                                }
                                className="text-[#D64545] p-1 cursor-pointer"
                                aria-label="Remove medicine"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                        <input
                          type="text"
                          value={medDraft.name}
                          onChange={(e) => setMedDraft({ ...medDraft, name: e.target.value })}
                          placeholder="Medicine name"
                          className={`${inputClass} bg-white sm:col-span-2`}
                        />
                        <input
                          type="text"
                          value={medDraft.dosage}
                          onChange={(e) => setMedDraft({ ...medDraft, dosage: e.target.value })}
                          placeholder="Dosage (500 mg)"
                          className={`${inputClass} bg-white`}
                        />
                        <input
                          type="text"
                          value={medDraft.frequency}
                          onChange={(e) =>
                            setMedDraft({ ...medDraft, frequency: e.target.value })
                          }
                          placeholder="Frequency"
                          className={`${inputClass} bg-white`}
                        />
                        <button
                          type="button"
                          onClick={handleAddMedication}
                          className="min-h-[44px] px-3 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]/25 text-[13px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add med</span>
                        </button>
                      </div>
                    </div>

                    {/* Follow-up */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <label className="flex flex-col gap-1">
                        <span className="text-[12px] font-semibold text-[#0B2B33]">
                          Follow-up window (days)
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={180}
                          value={followUpInDays}
                          onChange={(e) => setFollowUpInDays(e.target.value)}
                          className={`${inputClass} bg-white tabular-nums`}
                        />
                      </label>
                      <label className="flex flex-col gap-1 sm:col-span-2">
                        <span className="text-[12px] font-semibold text-[#0B2B33]">
                          Follow-up guidance
                        </span>
                        <input
                          type="text"
                          value={followUpNotes}
                          onChange={(e) => setFollowUpNotes(e.target.value)}
                          placeholder="e.g., Bring fasting sugar report on follow-up"
                          className={`${inputClass} bg-white`}
                        />
                      </label>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleCompleteSubmit(appt)}
                        className="min-h-[44px] px-5 rounded-[14px] bg-[#0F5C6B] text-white text-[13.5px] font-semibold cursor-pointer"
                      >
                        Save visit summary &amp; complete
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveCompleteId(null)}
                        className="min-h-[44px] px-4 rounded-[14px] bg-white text-[#5B7480] border border-[#0B2B33]/12 text-[13.5px] font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
