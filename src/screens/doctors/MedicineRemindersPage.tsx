import React, { useMemo, useState } from 'react';
import { ArrowLeft, Bell, BellOff, Check, Pill } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { srotasServices } from '../../services';
import type { PrescribedMedication } from '../../services/types';
import { formatUiDate } from '../../utils/formatters';
import { DoctorPageShell } from '../../components/doctors';

export interface MedicineRemindersPageProps {
  appointmentId?: string;
}

interface StoredReminderState {
  remindersEnabled: Record<string, boolean>;
  takenDates: Record<string, string[]>;
}

const REMINDER_STATE_KEY = 'srotas_medicine_reminders_v1';

interface PrescribedMedEntry {
  key: string;
  appointmentId: string;
  doctorName: string;
  visitDate: string;
  med: PrescribedMedication;
}

export const MedicineRemindersPage: React.FC<MedicineRemindersPageProps> = ({
  appointmentId,
}) => {
  const { language, strings, appointments, popNav, navigate } = useApp();
  const docCopy = (strings.doctorsSection || {}) as any;

  const todayISO = new Date().toISOString().slice(0, 10);

  const [reminderState, setReminderState] = useState<StoredReminderState>(() => {
    try {
      const raw = srotasServices.storage.getItem(REMINDER_STATE_KEY);
      if (raw) {
        return JSON.parse(raw) as StoredReminderState;
      }
    } catch {
      // ignore parse fallback
    }
    return {
      remindersEnabled: {},
      takenDates: {},
    };
  });

  const updateStored = (next: StoredReminderState) => {
    setReminderState(next);
    srotasServices.storage.setItem(REMINDER_STATE_KEY, JSON.stringify(next));
  };

  const entries = useMemo<PrescribedMedEntry[]>(() => {
    void appointments;
    const apptsById = new Map(
      srotasServices.repositories.appointments.getAll().map((a) => [a.id, a])
    );
    const summaries = srotasServices.repositories.visitSummaries
      .getAll()
      .filter((vs) => (!appointmentId || vs.appointmentId === appointmentId) && vs.prescribedMedications.length > 0);

    const rows: PrescribedMedEntry[] = [];
    for (const vs of summaries) {
      const apt = apptsById.get(vs.appointmentId);
      vs.prescribedMedications.forEach((med, idx) => {
        rows.push({
          key: `${vs.appointmentId}::${idx}::${med.name}`,
          appointmentId: vs.appointmentId,
          doctorName: apt?.doctorName || (language === 'hi' ? 'क्लिनिक डॉक्टर' : 'Clinic doctor'),
          visitDate: apt?.date || apt?.dateISO || vs.updatedAt.slice(0, 10),
          med,
        });
      });
    }
    return rows;
  }, [appointmentId, appointments, language]);

  const toggleReminder = (key: string) => {
    const current = reminderState.remindersEnabled[key] ?? true;
    updateStored({
      ...reminderState,
      remindersEnabled: {
        ...reminderState.remindersEnabled,
        [key]: !current,
      },
    });
  };

  const toggleTakenToday = (key: string) => {
    const existingDates = reminderState.takenDates[key] || [];
    const alreadyTaken = existingDates.includes(todayISO);
    const updatedDates = alreadyTaken
      ? existingDates.filter((d) => d !== todayISO)
      : [...existingDates, todayISO];

    updateStored({
      ...reminderState,
      takenDates: {
        ...reminderState.takenDates,
        [key]: updatedDates,
      },
    });
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
      <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-2.5 flex items-center gap-3">
        <button
          type="button"
          onClick={popNav}
          aria-label={language === 'hi' ? 'वापस' : 'Back'}
          className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/[0.08] flex items-center justify-center text-[#0B2B33] cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="doc-title text-[19px] leading-[24px] text-[#0B2B33]">
          {docCopy.medicineRemindersTitle || 'Medicine reminders'}
        </h1>
      </header>

      <DoctorPageShell
        language={language}
        empty={
          entries.length === 0
            ? {
                slot: 'empty_no_visits',
                title: language === 'hi' ? 'अभी कोई दवा रिमाइंडर नहीं' : 'No medicines prescribed yet',
                subtitle:
                  language === 'hi'
                    ? 'जब क्लिनिक विज़िट के सारांश में दवाइयाँ जोड़ी जाएँगी, तो वे यहाँ दिखेंगी।'
                    : 'Medicines from a completed clinic visit summary appear here.',
                primaryLabel: docCopy.allVisitsBtn || 'All visits',
                onPrimary: () => navigate('doctorVisits'),
              }
            : undefined
        }
      >
        <div className="px-4 pt-4 flex flex-col gap-3">
          {entries.map((entry) => {
            const reminderOn = reminderState.remindersEnabled[entry.key] ?? true;
            const takenToday = (reminderState.takenDates[entry.key] || []).includes(todayISO);

            return (
              <div
                key={entry.key}
                className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                      <Pill className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="doc-card-title text-[#0B2B33]">
                        {entry.med.name} {entry.med.dosage ? `· ${entry.med.dosage}` : ''}
                      </h2>
                      <p className="doc-small text-[#5B7480] mt-0.5">
                        {entry.med.frequency} · {entry.med.duration}
                      </p>
                      <p className="doc-small text-[#788F99] mt-0.5 tabular-nums">
                        {entry.doctorName} · {formatUiDate(entry.visitDate)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1 border-t border-[#0B2B33]/[0.06]">
                  <button
                    type="button"
                    onClick={() => toggleReminder(entry.key)}
                    className={`min-h-[44px] px-3.5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                      reminderOn
                        ? 'bg-[#EAF7F4] text-[#0F5C6B]'
                        : 'bg-white border border-[#0B2B33]/12 text-[#5B7480]'
                    }`}
                  >
                    {reminderOn ? (
                      <Bell className="w-4 h-4 shrink-0" />
                    ) : (
                      <BellOff className="w-4 h-4 shrink-0" />
                    )}
                    <span>
                      {reminderOn
                        ? language === 'hi'
                          ? 'रिमाइंडर चालू'
                          : 'Reminder on'
                        : language === 'hi'
                        ? 'रिमाइंडर बंद'
                        : 'Reminder off'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleTakenToday(entry.key)}
                    className={`flex-1 min-h-[44px] px-3.5 rounded-full text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      takenToday
                        ? 'bg-[#0F5C6B] text-[#FFFFFF]'
                        : 'bg-white border border-[#0B2B33]/15 text-[#0B2B33]'
                    }`}
                  >
                    {takenToday && <Check className="w-4 h-4 shrink-0" />}
                    <span>
                      {takenToday
                        ? docCopy.takenTodayLabel || 'Taken today'
                        : docCopy.markTakenBtn || 'Mark taken'}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </DoctorPageShell>
    </div>
  );
};

export default MedicineRemindersPage;
