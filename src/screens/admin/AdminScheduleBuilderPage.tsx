import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  Coffee,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { srotasServices } from '../../services';
import type {
  DayOfWeekKey,
  WeeklyBreakWindow,
  WeeklyScheduleTemplate,
  WeeklySessionWindow,
} from '../../services/types';
import {
  formatReadableDate,
  getTodayISO,
  inputClass,
  selectClass,
  WEEKDAYS_ORDERED,
} from './adminShared';

interface AdminScheduleBuilderPageProps {
  doctorId?: string;
  refreshTick: number;
  onSelectDoctorId: (id: string) => void;
  onDataChanged: () => void;
}

export const AdminScheduleBuilderPage: React.FC<AdminScheduleBuilderPageProps> = ({
  doctorId,
  refreshTick,
  onSelectDoctorId,
  onDataChanged,
}) => {
  const showFictional = !srotasServices.admin.getSettings().hideFictionalDoctors;
  const doctors = useMemo(
    () => srotasServices.admin.getAllDoctors(showFictional),
    [showFictional, refreshTick]
  );

  const selectedId = doctorId || doctors[0]?.id || '';
  const doctor = useMemo(
    () => (selectedId ? srotasServices.repositories.doctors.getById(selectedId) : undefined),
    [selectedId, refreshTick]
  );

  const [slotDurationMin, setSlotDurationMin] = useState<number>(20);
  const [days, setDays] = useState<Record<DayOfWeekKey, WeeklySessionWindow[]>>({
    mon: [],
    tue: [],
    wed: [],
    thu: [],
    fri: [],
    sat: [],
    sun: [],
  });
  const [breaks, setBreaks] = useState<WeeklyBreakWindow[]>([]);
  const [leaveDates, setLeaveDates] = useState<string[]>([]);
  const [extraSessionsByDate, setExtraSessionsByDate] = useState<
    Record<string, WeeklySessionWindow[]>
  >({});

  // Inline builders
  const [newBreakDay, setNewBreakDay] = useState<DayOfWeekKey | 'all'>('all');
  const [newBreakStart, setNewBreakStart] = useState('13:00');
  const [newBreakEnd, setNewBreakEnd] = useState('14:00');
  const [newBreakLabel, setNewBreakLabel] = useState('Lunch break');
  const [newLeaveDate, setNewLeaveDate] = useState(getTodayISO());
  const [extraDate, setExtraDate] = useState(getTodayISO());
  const [extraStart, setExtraStart] = useState('16:00');
  const [extraEnd, setExtraEnd] = useState('18:30');
  const [extraSession, setExtraSession] = useState<'morning' | 'afternoon' | 'evening'>('evening');
  const [notice, setNotice] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const [previewTick, setPreviewTick] = useState(0);

  useEffect(() => {
    if (!doctor) return;
    setSlotDurationMin(doctor.weeklySchedule?.slotDurationMin || 20);
    setDays({
      mon: [...(doctor.weeklySchedule?.days?.mon || [])],
      tue: [...(doctor.weeklySchedule?.days?.tue || [])],
      wed: [...(doctor.weeklySchedule?.days?.wed || [])],
      thu: [...(doctor.weeklySchedule?.days?.thu || [])],
      fri: [...(doctor.weeklySchedule?.days?.fri || [])],
      sat: [...(doctor.weeklySchedule?.days?.sat || [])],
      sun: [...(doctor.weeklySchedule?.days?.sun || [])],
    });
    setBreaks([...(doctor.weeklySchedule?.breaks || [])]);
    setLeaveDates([...(doctor.leaveDates || [])]);
    setExtraSessionsByDate({ ...(doctor.weeklySchedule?.extraSessionsByDate || {}) });
    setNotice(null);
  }, [doctor?.id]);

  const previewDays = useMemo(() => {
    if (!selectedId) return [];
    return srotasServices.admin.getSchedulePreview(selectedId, 14);
  }, [selectedId, refreshTick, previewTick]);

  const addDaySession = (dayKey: DayOfWeekKey) => {
    setDays((prev) => ({
      ...prev,
      [dayKey]: [
        ...(prev[dayKey] || []),
        { startTime: '09:30', endTime: '12:30', session: 'morning' },
      ],
    }));
  };

  const updateDaySession = (
    dayKey: DayOfWeekKey,
    idx: number,
    patch: Partial<WeeklySessionWindow>
  ) => {
    setDays((prev) => ({
      ...prev,
      [dayKey]: (prev[dayKey] || []).map((win, i) => (i === idx ? { ...win, ...patch } : win)),
    }));
  };

  const removeDaySession = (dayKey: DayOfWeekKey, idx: number) => {
    setDays((prev) => ({
      ...prev,
      [dayKey]: (prev[dayKey] || []).filter((_, i) => i !== idx),
    }));
  };

  const handleAddBreak = () => {
    if (!newBreakStart || !newBreakEnd || newBreakStart >= newBreakEnd) {
      setNotice({ tone: 'err', text: 'Break end time must be after start time.' });
      return;
    }
    setBreaks((prev) => [
      ...prev,
      {
        id: `brk-${Date.now().toString(36)}`,
        dayKey: newBreakDay,
        startTime: newBreakStart,
        endTime: newBreakEnd,
        label: newBreakLabel.trim() || 'Break',
      },
    ]);
  };

  const handleAddLeave = () => {
    if (!newLeaveDate) return;
    setLeaveDates((prev) => Array.from(new Set([...prev, newLeaveDate])).sort());
  };

  const handleAddExtraSession = () => {
    if (!extraDate || !extraStart || !extraEnd || extraStart >= extraEnd) {
      setNotice({ tone: 'err', text: 'Extra session end time must be after start time.' });
      return;
    }
    setExtraSessionsByDate((prev) => ({
      ...prev,
      [extraDate]: [
        ...(prev[extraDate] || []),
        { startTime: extraStart, endTime: extraEnd, session: extraSession },
      ],
    }));
  };

  const handleSaveSchedule = () => {
    if (!selectedId) return;
    const template: WeeklyScheduleTemplate = {
      slotDurationMin,
      days,
      breaks,
      extraSessionsByDate,
    };
    const res = srotasServices.admin.updateDoctorSchedule(selectedId, template, leaveDates);
    if (!res.ok) {
      setNotice({ tone: 'err', text: res.error || 'Could not update schedule.' });
      return;
    }
    const bookedCount = (res.slots || []).filter((s) => s.status === 'booked').length;
    setPreviewTick((v) => v + 1);
    onDataChanged();
    setNotice({
      tone: 'ok',
      text: `Saved ${slotDurationMin}-minute schedule and regenerated open slots (${bookedCount} booked slot${
        bookedCount === 1 ? '' : 's'
      } preserved untouched).`,
    });
  };

  if (!doctor) {
    return (
      <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-8 text-center">
        <p className="text-[15px] font-bold text-[#0B2B33]">No doctor selected</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Selector + slot duration */}
      <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-[19px] font-bold text-[#0B2B33] tracking-tight">
              Schedule Builder
            </h2>
            <p className="text-[13px] text-[#5B7480] mt-0.5">
              Changes regenerate future free slots only — existing booked and held slots are never
              touched.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSaveSchedule}
            className="min-h-[44px] px-5 rounded-[14px] bg-[#0F5C6B] text-white text-[13.5px] font-semibold cursor-pointer hover:bg-[#0c4a56] shrink-0"
          >
            Save &amp; regenerate slots
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <label className="flex flex-col gap-1.5">
            <span className="text-[12.5px] font-semibold text-[#0B2B33]">Select doctor</span>
            <select
              value={selectedId}
              onChange={(e) => onSelectDoctorId(e.target.value)}
              className={selectClass}
            >
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} · {d.clinicName}
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-col gap-1.5">
            <span className="text-[12.5px] font-semibold text-[#0B2B33]">Slot length</span>
            <div className="flex flex-wrap gap-2">
              {([15, 20, 30] as const).map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setSlotDurationMin(mins)}
                  className={`min-h-[44px] px-4 rounded-full text-[13px] font-semibold border cursor-pointer tabular-nums ${
                    slotDurationMin === mins
                      ? 'bg-[#0F5C6B] text-white border-[#0F5C6B]'
                      : 'bg-[#F3F9F9] text-[#5B7480] border-[#0B2B33]/12'
                  }`}
                >
                  {mins} min
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {notice && (
        <div
          className={`rounded-[16px] px-4 py-3 border text-[13.5px] font-semibold flex items-center justify-between gap-2 ${
            notice.tone === 'ok'
              ? 'bg-[#EAF7F4] border-[#1E9E6A]/35 text-[#0B2B33]'
              : 'bg-[#FDF0F0] border-[#D64545]/35 text-[#D64545]'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-[12px] underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Weekly sessions */}
      <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 sm:p-5 flex flex-col gap-3">
        <h3 className="text-[15.5px] font-bold text-[#0B2B33] flex items-center gap-2">
          <CalendarClock className="w-4 h-4 text-[#0F5C6B]" />
          <span>Weekly template</span>
        </h3>

        <div className="flex flex-col gap-2.5">
          {WEEKDAYS_ORDERED.map((d) => {
            const windows = days[d.key] || [];
            return (
              <div
                key={d.key}
                className="rounded-[16px] bg-[#F3F9F9] border border-[#0B2B33]/8 p-3.5 flex flex-col gap-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-bold text-[#0B2B33]">{d.label}</span>
                  <button
                    type="button"
                    onClick={() => addDaySession(d.key)}
                    className="min-h-[38px] px-3 rounded-full bg-white text-[#0F5C6B] border border-[#0F5C6B]/25 text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add session</span>
                  </button>
                </div>

                {windows.length === 0 ? (
                  <p className="text-[12.5px] text-[#788F99]">Off day — no regular clinics.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {windows.map((win, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center"
                      >
                        <select
                          value={win.session}
                          onChange={(e) =>
                            updateDaySession(d.key, idx, {
                              session: e.target.value as WeeklySessionWindow['session'],
                            })
                          }
                          className={`${selectClass} bg-white`}
                        >
                          <option value="morning">Morning</option>
                          <option value="afternoon">Afternoon</option>
                          <option value="evening">Evening</option>
                        </select>
                        <input
                          type="time"
                          value={win.startTime}
                          onChange={(e) =>
                            updateDaySession(d.key, idx, { startTime: e.target.value })
                          }
                          className={`${inputClass} bg-white tabular-nums`}
                        />
                        <input
                          type="time"
                          value={win.endTime}
                          onChange={(e) =>
                            updateDaySession(d.key, idx, { endTime: e.target.value })
                          }
                          className={`${inputClass} bg-white tabular-nums`}
                        />
                        <button
                          type="button"
                          onClick={() => removeDaySession(d.key, idx)}
                          className="min-h-[44px] px-3 rounded-[12px] bg-[#FDF0F0] text-[#D64545] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Remove</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Breaks + Leave + Extra sessions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Breaks */}
        <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 flex flex-col gap-3">
          <h3 className="text-[15px] font-bold text-[#0B2B33] flex items-center gap-2">
            <Coffee className="w-4 h-4 text-[#0F5C6B]" />
            <span>Breaks</span>
          </h3>
          {breaks.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-[12px] bg-[#F3F9F9] text-[12.5px]"
            >
              <span className="text-[#0B2B33] font-medium tabular-nums">
                {b.dayKey === 'all' ? 'Every day' : b.dayKey.toUpperCase()} · {b.startTime}–
                {b.endTime} ({b.label || 'Break'})
              </span>
              <button
                type="button"
                onClick={() => setBreaks((prev) => prev.filter((x) => x.id !== b.id))}
                className="text-[#D64545] p-1 cursor-pointer"
                aria-label="Remove break"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <div className="flex flex-col gap-2 pt-1 border-t border-[#0B2B33]/[0.06]">
            <select
              value={newBreakDay}
              onChange={(e) => setNewBreakDay(e.target.value as DayOfWeekKey | 'all')}
              className={selectClass}
            >
              <option value="all">Every day</option>
              {WEEKDAYS_ORDERED.map((d) => (
                <option key={d.key} value={d.key}>
                  {d.label}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="time"
                value={newBreakStart}
                onChange={(e) => setNewBreakStart(e.target.value)}
                className={`${inputClass} tabular-nums`}
              />
              <input
                type="time"
                value={newBreakEnd}
                onChange={(e) => setNewBreakEnd(e.target.value)}
                className={`${inputClass} tabular-nums`}
              />
            </div>
            <input
              type="text"
              value={newBreakLabel}
              onChange={(e) => setNewBreakLabel(e.target.value)}
              placeholder="Label (e.g., Lunch)"
              className={inputClass}
            />
            <button
              type="button"
              onClick={handleAddBreak}
              className="min-h-[44px] px-4 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold cursor-pointer"
            >
              Add break window
            </button>
          </div>
        </div>

        {/* Leave dates */}
        <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 flex flex-col gap-3">
          <h3 className="text-[15px] font-bold text-[#0B2B33] flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#0F5C6B]" />
            <span>Leave days</span>
          </h3>
          {leaveDates.length === 0 ? (
            <p className="text-[12.5px] text-[#788F99]">No leave days scheduled.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {leaveDates.map((dt) => (
                <button
                  key={dt}
                  type="button"
                  onClick={() => setLeaveDates((prev) => prev.filter((x) => x !== dt))}
                  className="min-h-[36px] px-3 rounded-full bg-[#FEF6E8] text-[#A86A0A] border border-[#A86A0A]/30 text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer tabular-nums"
                >
                  <span>{formatReadableDate(dt)}</span>
                  <span>×</span>
                </button>
              ))}
            </div>
          )}
          <div className="flex gap-2 mt-auto pt-2 border-t border-[#0B2B33]/[0.06]">
            <input
              type="date"
              value={newLeaveDate}
              onChange={(e) => setNewLeaveDate(e.target.value)}
              className={`${inputClass} flex-1 tabular-nums`}
            />
            <button
              type="button"
              onClick={handleAddLeave}
              className="min-h-[44px] px-4 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold cursor-pointer shrink-0"
            >
              Add leave
            </button>
          </div>
        </div>

        {/* Extra sessions */}
        <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 flex flex-col gap-3">
          <h3 className="text-[15px] font-bold text-[#0B2B33] flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#0F5C6B]" />
            <span>Extra sessions by date</span>
          </h3>
          {Object.entries(extraSessionsByDate).map(([dateISO, wins]) =>
            (wins || []).map((win, idx) => (
              <div
                key={`${dateISO}-${idx}`}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-[12px] bg-[#EAF7F4] text-[12.5px]"
              >
                <span className="text-[#0B2B33] font-medium tabular-nums">
                  {formatReadableDate(dateISO)} · {win.startTime}–{win.endTime} ({win.session})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setExtraSessionsByDate((prev) => {
                      const nextList = (prev[dateISO] || []).filter((_, i) => i !== idx);
                      const copy = { ...prev };
                      if (nextList.length === 0) delete copy[dateISO];
                      else copy[dateISO] = nextList;
                      return copy;
                    })
                  }
                  className="text-[#D64545] p-1 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
          <div className="flex flex-col gap-2 pt-1 border-t border-[#0B2B33]/[0.06]">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={extraDate}
                onChange={(e) => setExtraDate(e.target.value)}
                className={`${inputClass} tabular-nums`}
              />
              <select
                value={extraSession}
                onChange={(e) =>
                  setExtraSession(e.target.value as WeeklySessionWindow['session'])
                }
                className={selectClass}
              >
                <option value="morning">Morning</option>
                <option value="afternoon">Afternoon</option>
                <option value="evening">Evening</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="time"
                value={extraStart}
                onChange={(e) => setExtraStart(e.target.value)}
                className={`${inputClass} tabular-nums`}
              />
              <input
                type="time"
                value={extraEnd}
                onChange={(e) => setExtraEnd(e.target.value)}
                className={`${inputClass} tabular-nums`}
              />
            </div>
            <button
              type="button"
              onClick={handleAddExtraSession}
              className="min-h-[44px] px-4 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold cursor-pointer"
            >
              Add extra session
            </button>
          </div>
        </div>
      </div>

      {/* Live 14-day SlotEngine Preview */}
      <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-[16px] font-bold text-[#0B2B33] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0F5C6B]" />
              <span>14-day SlotEngine preview</span>
            </h3>
            <p className="text-[12.5px] text-[#5B7480] mt-0.5">
              Click "Save &amp; regenerate slots" above after edits to update this preview.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {previewDays.map((day) => (
            <div
              key={day.dateISO}
              className={`rounded-[14px] p-3 border flex flex-col gap-1.5 ${
                day.isLeave
                  ? 'bg-[#FEF6E8] border-[#A86A0A]/30'
                  : day.availableCount > 0 || day.bookedCount > 0
                  ? 'bg-[#F3F9F9] border-[#0B2B33]/10'
                  : 'bg-white border-[#0B2B33]/8'
              }`}
            >
              <span className="text-[12.5px] font-bold text-[#0B2B33] tabular-nums">
                {formatReadableDate(day.dateISO)}
              </span>
              {day.isLeave ? (
                <span className="text-[12px] font-semibold text-[#A86A0A]">On leave</span>
              ) : (
                <div className="flex flex-col gap-0.5 text-[11.5px] tabular-nums">
                  <span className="text-[#1E9E6A] font-semibold">
                    {day.availableCount} open
                  </span>
                  {day.bookedCount > 0 && (
                    <span className="text-[#0F5C6B] font-bold">
                      {day.bookedCount} booked (safe)
                    </span>
                  )}
                  {day.heldCount > 0 && (
                    <span className="text-[#A86A0A] font-semibold">
                      {day.heldCount} held
                    </span>
                  )}
                  {day.availableCount === 0 && day.bookedCount === 0 && (
                    <span className="text-[#788F99]">Off</span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
