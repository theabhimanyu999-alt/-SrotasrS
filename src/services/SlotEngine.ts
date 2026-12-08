import { DayOfWeekKey, DoctorProfile, DoctorSlot } from './types';
import {
  IAdminSettingsRepository,
  IDoctorRepository,
  ISlotRepository,
} from './repository/Repositories';
import { IAuditLogService } from './AuditLogService';

export const SLOT_HOLD_TTL_MS = 5 * 60 * 1000; // 5 minutes
export const DEFAULT_SLOT_WINDOW_DAYS = 14;

export interface SlotHoldResult {
  ok: boolean;
  slot?: DoctorSlot;
  expiresAtISO?: string;
  error?: string;
}

export interface SlotConfirmResult {
  ok: boolean;
  slot?: DoctorSlot;
  error?: string;
}

export interface SlotReleaseResult {
  ok: boolean;
  slot?: DoctorSlot;
  error?: string;
}

export interface SlotRescheduleResult {
  ok: boolean;
  newSlot?: DoctorSlot;
  releasedSlot?: DoctorSlot;
  error?: string;
}

export interface ISlotEngine {
  generateSlotsForDoctor(doctorId: string, fromDate?: Date, days?: number): DoctorSlot[];
  generateAllSlots(fromDate?: Date, days?: number): DoctorSlot[];
  getSlotsForDoctor(
    doctorId: string,
    options?: { dateISO?: string; includeUnavailable?: boolean; autoGenerate?: boolean }
  ): DoctorSlot[];
  getAvailableDatesForDoctor(doctorId: string, days?: number): string[];
  holdSlot(slotId: string, holderId: string, ttlMs?: number): SlotHoldResult;
  confirmSlot(slotId: string, holderId: string, appointmentId: string): SlotConfirmResult;
  releaseSlot(slotId: string, appointmentId?: string): SlotReleaseResult;
  rescheduleSlot(
    oldSlotId: string | undefined,
    newSlotId: string,
    holderId: string,
    appointmentId: string
  ): SlotRescheduleResult;
  expireStaleHolds(nowMs?: number): number;
  addLeaveDate(doctorId: string, dateISO: string): DoctorProfile | undefined;
  removeLeaveDate(doctorId: string, dateISO: string): DoctorProfile | undefined;
}

const DAY_KEYS: DayOfWeekKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

function toISODate(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map((n) => parseInt(n, 10));
  return (h || 0) * 60 + (m || 0);
}

function formatHHMM(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function formatDisplayTime(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h24 = parseInt(hStr, 10);
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${mStr} ${suffix}`;
}

export class SlotEngine implements ISlotEngine {
  private readonly doctorRepo: IDoctorRepository;
  private readonly slotRepo: ISlotRepository;
  private readonly auditLog: IAuditLogService;
  private readonly settingsRepo?: IAdminSettingsRepository;

  constructor(
    doctorRepo: IDoctorRepository,
    slotRepo: ISlotRepository,
    auditLog: IAuditLogService,
    settingsRepo?: IAdminSettingsRepository
  ) {
    this.doctorRepo = doctorRepo;
    this.slotRepo = slotRepo;
    this.auditLog = auditLog;
    this.settingsRepo = settingsRepo;
  }

  private getWindowDays(overrideDays?: number): number {
    if (overrideDays !== undefined && overrideDays > 0) return overrideDays;
    return this.settingsRepo?.get().bookingWindowDays || DEFAULT_SLOT_WINDOW_DAYS;
  }

  expireStaleHolds(nowMs: number = Date.now()): number {
    const allSlots = this.slotRepo.getAll();
    let expiredCount = 0;
    const nowISO = new Date(nowMs).toISOString();

    const updated = allSlots.map((slot) => {
      if (slot.status === 'held' && slot.holdExpiresAt) {
        const expMs = Date.parse(slot.holdExpiresAt);
        if (!Number.isFinite(expMs) || expMs <= nowMs) {
          expiredCount += 1;
          return {
            ...slot,
            status: 'available' as const,
            heldBy: undefined,
            holdExpiresAt: undefined,
            updatedAt: nowISO,
          };
        }
      }
      return slot;
    });

    if (expiredCount > 0) {
      this.slotRepo.replaceAll(updated);
    }
    return expiredCount;
  }

  generateSlotsForDoctor(
    doctorId: string,
    fromDate: Date = new Date(),
    days?: number
  ): DoctorSlot[] {
    const doctor = this.doctorRepo.getById(doctorId);
    if (!doctor) return [];

    this.expireStaleHolds();

    const windowDays = this.getWindowDays(days);
    const existingSlots = this.slotRepo.getByDoctor(doctorId);
    const existingMap = new Map<string, DoctorSlot>(existingSlots.map((s) => [s.id, s]));
    const leaveSet = new Set(doctor.leaveDates || []);
    const duration = doctor.weeklySchedule?.slotDurationMin || 20;
    const breaks = doctor.weeklySchedule?.breaks || [];
    const extraSessionsMap = doctor.weeklySchedule?.extraSessionsByDate || {};
    const nowISO = new Date().toISOString();
    const generated: DoctorSlot[] = [];
    const generatedIds = new Set<string>();
    const protectedByDate = new Map<
      string,
      Array<{ id: string; startMin: number; endMin: number }>
    >();
    for (const s of existingSlots) {
      if (s.status === 'booked' || s.status === 'held') {
        const list = protectedByDate.get(s.dateISO) || [];
        list.push({
          id: s.id,
          startMin: parseMinutes(s.startTime),
          endMin: parseMinutes(s.endTime),
        });
        protectedByDate.set(s.dateISO, list);
      }
    }

    const startDay = new Date(fromDate);
    startDay.setHours(0, 0, 0, 0);
    const todayISO = toISODate(startDay);

    for (let i = 0; i < windowDays; i++) {
      const current = new Date(startDay);
      current.setDate(startDay.getDate() + i);
      const dateISO = toISODate(current);
      const dayKey = DAY_KEYS[current.getDay()];

      if (leaveSet.has(dateISO)) {
        continue;
      }

      const weeklyWindows = doctor.weeklySchedule?.days?.[dayKey] || [];
      const extraWindows = extraSessionsMap[dateISO] || [];
      const windows = [...weeklyWindows, ...extraWindows];
      const dayBreaks = breaks.filter((b) => b.dayKey === 'all' || b.dayKey === dayKey);
      const protectedRanges = protectedByDate.get(dateISO) || [];

      for (const win of windows) {
        const startMin = parseMinutes(win.startTime);
        const endMin = parseMinutes(win.endTime);

        for (let cursor = startMin; cursor + duration <= endMin; cursor += duration) {
          const slotStartMin = cursor;
          const slotEndMin = cursor + duration;
          const overlapsBreak = dayBreaks.some((brk) => {
            const bStart = parseMinutes(brk.startTime);
            const bEnd = parseMinutes(brk.endTime);
            return bEnd > bStart && slotStartMin < bEnd && slotEndMin > bStart;
          });
          if (overlapsBreak) continue;

          const slotStart = formatHHMM(slotStartMin);
          const slotEnd = formatHHMM(slotEndMin);
          const slotId = `${doctor.id}_${dateISO}_${slotStart.replace(':', '')}`;
          if (generatedIds.has(slotId)) continue;

          const existing = existingMap.get(slotId);
          if (
            existing &&
            (existing.status === 'booked' || existing.status === 'held')
          ) {
            generatedIds.add(slotId);
            generated.push(existing);
            continue;
          }

          const overlapsProtected = protectedRanges.some(
            (p) => p.id !== slotId && slotStartMin < p.endMin && slotEndMin > p.startMin
          );
          if (overlapsProtected) continue;

          generatedIds.add(slotId);
          if (
            existing &&
            existing.status === 'available' &&
            existing.clinicId === doctor.clinicId &&
            existing.endTime === slotEnd &&
            existing.session === win.session
          ) {
            generated.push(existing);
          } else {
            const isPresetBookedToday = Boolean(doctor.bookedTodayPreset && dateISO === todayISO);
            generated.push({
              id: slotId,
              doctorId: doctor.id,
              clinicId: doctor.clinicId,
              dateISO,
              startTime: slotStart,
              endTime: slotEnd,
              displayTime: formatDisplayTime(slotStart),
              session: win.session,
              status: isPresetBookedToday ? 'booked' : 'available',
              updatedAt: nowISO,
            });
          }
        }
      }
    }

    // Never drop booked slots or active holds even if schedule windows/slot durations changed or date is outside window
    for (const existing of existingSlots) {
      if (generatedIds.has(existing.id)) continue;
      if (existing.status === 'booked' || existing.status === 'held') {
        generated.push(existing);
        generatedIds.add(existing.id);
      }
    }

    generated.sort((a, b) =>
      `${a.dateISO}_${a.startTime}`.localeCompare(`${b.dateISO}_${b.startTime}`)
    );

    this.slotRepo.replaceForDoctor(doctor.id, generated);
    return generated;
  }

  generateAllSlots(
    fromDate: Date = new Date(),
    days?: number
  ): DoctorSlot[] {
    const windowDays = this.getWindowDays(days);
    const doctors = this.doctorRepo.getAll();
    const all: DoctorSlot[] = [];
    for (const doc of doctors) {
      all.push(...this.generateSlotsForDoctor(doc.id, fromDate, windowDays));
    }
    return all;
  }

  getSlotsForDoctor(
    doctorId: string,
    options: { dateISO?: string; includeUnavailable?: boolean; autoGenerate?: boolean } = {}
  ): DoctorSlot[] {
    const { dateISO, includeUnavailable = false, autoGenerate = true } = options;
    this.expireStaleHolds();

    let slots = this.slotRepo.getByDoctor(doctorId);
    if (slots.length === 0 && autoGenerate) {
      slots = this.generateSlotsForDoctor(doctorId, new Date(), this.getWindowDays());
    }

    const doctor = this.doctorRepo.getById(doctorId);
    const leaveSet = new Set(doctor?.leaveDates || []);
    const cutoff = new Date();
    cutoff.setHours(0, 0, 0, 0);
    cutoff.setDate(cutoff.getDate() + this.getWindowDays());
    const cutoffISO = toISODate(cutoff);

    return slots
      .filter((s) => {
        if (dateISO && s.dateISO !== dateISO) return false;
        if (!includeUnavailable) {
          if (s.dateISO >= cutoffISO) return false;
          if (leaveSet.has(s.dateISO)) return false;
          if (s.status !== 'available') return false;
          const slotMs = Date.parse(`${s.dateISO}T${s.startTime}:00`);
          if (Number.isFinite(slotMs) && slotMs <= Date.now()) return false;
        }
        return true;
      })
      .sort((a, b) => `${a.dateISO}_${a.startTime}`.localeCompare(`${b.dateISO}_${b.startTime}`));
  }

  getAvailableDatesForDoctor(
    doctorId: string,
    days?: number
  ): string[] {
    const windowDays = this.getWindowDays(days);
    const slots = this.getSlotsForDoctor(doctorId, {
      includeUnavailable: false,
      autoGenerate: true,
    });
    const dates = new Set<string>();
    const cutoff = new Date();
    cutoff.setHours(0, 0, 0, 0);
    cutoff.setDate(cutoff.getDate() + windowDays);
    const cutoffISO = toISODate(cutoff);

    for (const s of slots) {
      if (s.dateISO < cutoffISO) {
        dates.add(s.dateISO);
      }
    }
    return Array.from(dates).sort();
  }

  holdSlot(
    slotId: string,
    holderId: string,
    ttlMs: number = SLOT_HOLD_TTL_MS
  ): SlotHoldResult {
    const nowMs = Date.now();
    this.expireStaleHolds(nowMs);

    const slot = this.slotRepo.getById(slotId);
    if (!slot) {
      return { ok: false, error: 'Slot not found' };
    }

    const doctor = this.doctorRepo.getById(slot.doctorId);
    if (doctor?.leaveDates?.includes(slot.dateISO)) {
      return { ok: false, error: 'Doctor is on leave on this date' };
    }

    if (slot.status === 'booked' || slot.status === 'blocked') {
      return { ok: false, error: 'Slot is no longer available' };
    }

    const slotStartMs = Date.parse(`${slot.dateISO}T${slot.startTime}:00`);
    if (Number.isFinite(slotStartMs) && slotStartMs <= nowMs) {
      return { ok: false, error: 'Slot time has already passed' };
    }

    if (slot.status === 'held' && slot.heldBy && slot.heldBy !== holderId) {
      return { ok: false, error: 'Slot is temporarily held by another booking' };
    }

    const expiresAtISO = new Date(nowMs + Math.max(1000, ttlMs)).toISOString();
    const updated = this.slotRepo.update(slot.id, {
      status: 'held',
      heldBy: holderId,
      holdExpiresAt: expiresAtISO,
      updatedAt: new Date(nowMs).toISOString(),
    });

    if (updated) {
      this.auditLog.log({
        actor: holderId,
        action: 'slot.held',
        entityType: 'slot',
        entityId: slot.id,
        summary: `Held slot ${slot.dateISO} ${slot.displayTime} until ${expiresAtISO}`,
        metadata: { doctorId: slot.doctorId, expiresAtISO },
      });
    }

    return { ok: true, slot: updated, expiresAtISO };
  }

  confirmSlot(slotId: string, holderId: string, appointmentId: string): SlotConfirmResult {
    const nowMs = Date.now();
    this.expireStaleHolds(nowMs);

    const slot = this.slotRepo.getById(slotId);
    if (!slot) {
      return { ok: false, error: 'Slot not found' };
    }

    const doctor = this.doctorRepo.getById(slot.doctorId);
    if (doctor?.leaveDates?.includes(slot.dateISO)) {
      return { ok: false, error: 'Doctor is on leave on this date' };
    }

    if (slot.status === 'blocked') {
      return { ok: false, error: 'Slot is blocked' };
    }

    if (slot.status === 'booked') {
      if (slot.appointmentId === appointmentId) {
        return { ok: true, slot };
      }
      return { ok: false, error: 'Slot is already booked' };
    }

    if (slot.status === 'held') {
      if (slot.heldBy !== holderId) {
        return { ok: false, error: 'Slot hold belongs to another session' };
      }
      if (slot.holdExpiresAt && Date.parse(slot.holdExpiresAt) <= nowMs) {
        this.slotRepo.update(slot.id, {
          status: 'available',
          heldBy: undefined,
          holdExpiresAt: undefined,
          updatedAt: new Date(nowMs).toISOString(),
        });
        return { ok: false, error: 'Slot hold has expired' };
      }
    }

    const confirmed = this.slotRepo.update(slot.id, {
      status: 'booked',
      appointmentId,
      heldBy: undefined,
      holdExpiresAt: undefined,
      updatedAt: new Date(nowMs).toISOString(),
    });

    if (confirmed) {
      this.auditLog.log({
        actor: holderId,
        action: 'slot.confirmed',
        entityType: 'slot',
        entityId: slot.id,
        summary: `Confirmed slot ${slot.dateISO} ${slot.displayTime} for appointment ${appointmentId}`,
        metadata: { doctorId: slot.doctorId, appointmentId },
      });
    }

    return { ok: true, slot: confirmed };
  }

  releaseSlot(slotId: string, appointmentId?: string): SlotReleaseResult {
    const slot = this.slotRepo.getById(slotId);
    if (!slot) {
      return { ok: false, error: 'Slot not found' };
    }

    if (appointmentId && slot.appointmentId && slot.appointmentId !== appointmentId) {
      return { ok: false, error: 'Slot belongs to a different appointment' };
    }

    const doctor = this.doctorRepo.getById(slot.doctorId);
    const isLeaveDay = Boolean(doctor?.leaveDates?.includes(slot.dateISO));

    const released = this.slotRepo.update(slot.id, {
      status: isLeaveDay ? 'blocked' : 'available',
      heldBy: undefined,
      holdExpiresAt: undefined,
      appointmentId: undefined,
      updatedAt: new Date().toISOString(),
    });

    if (released) {
      this.auditLog.log({
        actor: appointmentId || 'system',
        action: 'slot.released',
        entityType: 'slot',
        entityId: slot.id,
        summary: `Released slot ${slot.dateISO} ${slot.displayTime} back to ${released.status}`,
        metadata: { doctorId: slot.doctorId, previousAppointmentId: appointmentId },
      });
    }

    return { ok: true, slot: released };
  }

  rescheduleSlot(
    oldSlotId: string | undefined,
    newSlotId: string,
    holderId: string,
    appointmentId: string
  ): SlotRescheduleResult {
    const holdRes = this.holdSlot(newSlotId, holderId, SLOT_HOLD_TTL_MS);
    if (!holdRes.ok) {
      return { ok: false, error: holdRes.error };
    }

    const confirmRes = this.confirmSlot(newSlotId, holderId, appointmentId);
    if (!confirmRes.ok) {
      this.releaseSlot(newSlotId);
      return { ok: false, error: confirmRes.error };
    }

    let releasedSlot: DoctorSlot | undefined;
    if (oldSlotId && oldSlotId !== newSlotId) {
      const rel = this.releaseSlot(oldSlotId, appointmentId);
      releasedSlot = rel.slot;
    }

    return {
      ok: true,
      newSlot: confirmRes.slot,
      releasedSlot,
    };
  }

  addLeaveDate(doctorId: string, dateISO: string): DoctorProfile | undefined {
    const doctor = this.doctorRepo.getById(doctorId);
    if (!doctor) return undefined;
    const nextLeave = Array.from(new Set([...(doctor.leaveDates || []), dateISO])).sort();
    const updated = this.doctorRepo.update(doctorId, { leaveDates: nextLeave });

    // Mark any unbooked slots on that date as blocked
    const slotsOnDate = this.slotRepo.getByDoctorAndDate(doctorId, dateISO);
    for (const s of slotsOnDate) {
      if (s.status === 'available' || s.status === 'held') {
        this.slotRepo.update(s.id, {
          status: 'blocked',
          heldBy: undefined,
          holdExpiresAt: undefined,
          updatedAt: new Date().toISOString(),
        });
      }
    }

    this.auditLog.log({
      actor: 'clinic_admin',
      action: 'doctor.leave_added',
      entityType: 'doctor',
      entityId: doctorId,
      summary: `Marked leave day ${dateISO} for ${doctor.name}`,
    });

    return updated;
  }

  removeLeaveDate(doctorId: string, dateISO: string): DoctorProfile | undefined {
    const doctor = this.doctorRepo.getById(doctorId);
    if (!doctor) return undefined;
    const nextLeave = (doctor.leaveDates || []).filter((d) => d !== dateISO);
    const updated = this.doctorRepo.update(doctorId, { leaveDates: nextLeave });
    this.generateSlotsForDoctor(doctorId, new Date(), this.getWindowDays());
    return updated;
  }
}
