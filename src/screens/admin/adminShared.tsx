import React from 'react';
import type {
  AppointmentRecord,
  DayOfWeekKey,
  DoctorProfile,
  DoctorPublicationStatus,
} from '../../services/types';

export type AdminSectionId =
  | 'desk'
  | 'doctors'
  | 'wizard'
  | 'schedule'
  | 'golive'
  | 'reviews'
  | 'refunds'
  | 'settings';

export const WEEKDAYS_ORDERED: Array<{ key: DayOfWeekKey; short: string; label: string }> = [
  { key: 'mon', short: 'Mon', label: 'Monday' },
  { key: 'tue', short: 'Tue', label: 'Tuesday' },
  { key: 'wed', short: 'Wed', label: 'Wednesday' },
  { key: 'thu', short: 'Thu', label: 'Thursday' },
  { key: 'fri', short: 'Fri', label: 'Friday' },
  { key: 'sat', short: 'Sat', label: 'Saturday' },
  { key: 'sun', short: 'Sun', label: 'Sunday' },
];

export function getTodayISO(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function formatReadableDate(dateISO?: string): string {
  if (!dateISO) return '—';
  const parsed = new Date(`${dateISO}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateISO;
  return parsed.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function getDoctorStatusBadgeMeta(status: DoctorPublicationStatus): {
  label: string;
  bg: string;
  text: string;
  border: string;
} {
  switch (status) {
    case 'published':
      return {
        label: 'Published',
        bg: 'bg-[#EAF7F4]',
        text: 'text-[#1E9E6A]',
        border: 'border-[#1E9E6A]/30',
      };
    case 'verification_pending':
      return {
        label: 'Verification pending',
        bg: 'bg-[#FEF6E8]',
        text: 'text-[#A86A0A]',
        border: 'border-[#A86A0A]/30',
      };
    case 'hidden':
      return {
        label: 'Hidden',
        bg: 'bg-[#F3F9F9]',
        text: 'text-[#5B7480]',
        border: 'border-[#0B2B33]/15',
      };
    default:
      return {
        label: 'Draft',
        bg: 'bg-white',
        text: 'text-[#5B7480]',
        border: 'border-[#0B2B33]/15',
      };
  }
}

export function getAppointmentStateMeta(appt: AppointmentRecord): {
  label: string;
  bg: string;
  text: string;
  border: string;
} {
  switch (appt.lifecycleState) {
    case 'checked_in':
      return {
        label: 'Arrived',
        bg: 'bg-[#EAF7F4]',
        text: 'text-[#0F5C6B]',
        border: 'border-[#0F5C6B]/30',
      };
    case 'in_consultation':
      return {
        label: 'With doctor',
        bg: 'bg-[#0F5C6B]',
        text: 'text-white',
        border: 'border-[#0F5C6B]',
      };
    case 'completed':
      return {
        label: 'Completed',
        bg: 'bg-[#EAF7F4]',
        text: 'text-[#1E9E6A]',
        border: 'border-[#1E9E6A]/30',
      };
    case 'cancelled':
      return {
        label: 'Cancelled',
        bg: 'bg-[#FDF0F0]',
        text: 'text-[#D64545]',
        border: 'border-[#D64545]/30',
      };
    case 'no_show':
      return {
        label: 'No-show',
        bg: 'bg-[#FEF6E8]',
        text: 'text-[#A86A0A]',
        border: 'border-[#A86A0A]/30',
      };
    default:
      return {
        label: 'Confirmed',
        bg: 'bg-white',
        text: 'text-[#0F5C6B]',
        border: 'border-[#0F5C6B]/25',
      };
  }
}

export const AdminField: React.FC<{
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}> = ({ label, required, hint, children }) => (
  <label className="flex flex-col gap-1.5 text-left">
    <span className="text-[12.5px] font-semibold text-[#0B2B33] flex items-center gap-1">
      <span>{label}</span>
      {required && <span className="text-[#D64545]">*</span>}
    </span>
    {children}
    {hint && <span className="text-[11.5px] text-[#788F99]">{hint}</span>}
  </label>
);

export const inputClass =
  'w-full min-h-[44px] px-3.5 py-2.5 rounded-[14px] bg-[#F3F9F9] border border-[#0B2B33]/12 text-[14px] text-[#0B2B33] placeholder:text-[#788F99] focus:outline-none focus:border-[#0F5C6B] focus:bg-white';

export const selectClass =
  'w-full min-h-[44px] px-3.5 py-2.5 rounded-[14px] bg-[#F3F9F9] border border-[#0B2B33]/12 text-[14px] text-[#0B2B33] focus:outline-none focus:border-[#0F5C6B] focus:bg-white';

export const DoctorAvatarChip: React.FC<{ doctor: Pick<DoctorProfile, 'name' | 'photoDataUrl' | 'initials'> }> = ({
  doctor,
}) => {
  if (doctor.photoDataUrl) {
    return (
      <img
        src={doctor.photoDataUrl}
        alt={doctor.name}
        className="w-11 h-11 rounded-[14px] object-cover border border-[#0B2B33]/10 shrink-0"
      />
    );
  }
  return (
    <div className="w-11 h-11 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]/15 flex items-center justify-center text-[14px] font-bold shrink-0">
      {doctor.initials}
    </div>
  );
};
