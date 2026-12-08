import React from 'react';
import type { Clinic, DoctorProfile, DoctorSlot } from '../../services/types';
import {
  getDoctorAvailabilitySummary,
  getDoctorDegreesShort,
  getDoctorDistanceKm,
  getDoctorExpertise,
} from '../../data/doctorsDiscovery';
import { formatPrice } from '../../utils/formatters';

export interface DoctorRowProps {
  doctor: DoctorProfile;
  nextSlot?: DoctorSlot;
  clinics?: Clinic[];
  userPincode?: string;
  savedAddresses?: Array<{ pincode?: string; isDefault?: boolean }>;
  language: string;
  highlighted?: boolean;
  reasonChips?: string[];
  showLanguage?: boolean;
  onOpenProfile: () => void;
  onNotify?: () => void;
}

export const DoctorRow: React.FC<DoctorRowProps> = ({
  doctor,
  clinics = [],
  userPincode,
  savedAddresses,
  language,
  highlighted = false,
  onOpenProfile,
  onNotify,
}) => {
  const degreesShort = getDoctorDegreesShort(doctor);
  const yrsLabel =
    language === 'hi'
      ? `${doctor.experienceYears} वर्ष`
      : `${doctor.experienceYears} yrs`;
  const expertiseLine = getDoctorExpertise(doctor).slice(0, 2).join(' · ');

  const dist = getDoctorDistanceKm(doctor, clinics, userPincode, savedAddresses);
  const locationTail =
    dist.known && dist.label
      ? dist.label
      : language === 'hi'
      ? `${doctor.metro} मेट्रो`
      : `${doctor.metro} Metro`;
  const clinicLine = `${doctor.clinicName} · ${doctor.locality} · ${locationTail}`;

  const availability = getDoctorAvailabilitySummary(doctor.id, language);
  const isFullThisWeek = availability.status === 'full';

  return (
    <div
      onClick={onOpenProfile}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenProfile();
        }
      }}
      className={`w-full min-h-[146px] rounded-[20px] p-3.5 bg-white doc-card-surface text-left cursor-pointer active:scale-[0.99] transition-transform flex flex-col justify-between gap-2.5 ${
        highlighted ? 'border border-[#0F5C6B]/40' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        {/* 64 px photo or mint monogram avatar — NO verified tick, NO rating star */}
        <div className="w-16 h-16 rounded-[16px] bg-[#EAF7F4] shrink-0 flex items-center justify-center overflow-hidden">
          {doctor.photoDataUrl ? (
            <img
              src={doctor.photoDataUrl}
              alt={doctor.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-[20px] font-extrabold text-[#0F5C6B] tracking-tight">
              {doctor.initials}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="doc-card-title text-[#0B2B33]">{doctor.name}</h3>

          <p className="doc-small text-[#5B7480] mt-0.5 tabular-nums">
            {degreesShort} · {yrsLabel}
          </p>

          {expertiseLine && (
            <p className="doc-small text-[#5B7480] mt-0.5">
              {expertiseLine}
            </p>
          )}

          <p className="doc-small text-[#788F99] mt-0.5 tabular-nums">
            {clinicLine}
          </p>
        </div>
      </div>

      <div className="pt-2 border-t border-[#0B2B33]/[0.06] flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 doc-small font-semibold min-w-0 ${
            isFullThisWeek ? 'text-[#5B7480]' : 'text-[#0F5C6B]'
          }`}
        >
          {availability.showGreenDot && (
            <span className="w-2 h-2 rounded-full bg-[#16A34A] shrink-0" aria-hidden="true" />
          )}
          <span>{availability.label}</span>
        </span>

        <div
          className="flex items-center gap-2.5 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="doc-fee text-[#0B2B33]">{formatPrice(doctor.fee)}</span>
          <button
            type="button"
            onClick={isFullThisWeek && onNotify ? onNotify : onOpenProfile}
            className={`min-h-[44px] px-4 rounded-full text-[13px] font-semibold inline-flex items-center justify-center cursor-pointer active:scale-[0.97] ${
              isFullThisWeek
                ? 'bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]/20'
                : 'bg-[#0F5C6B] text-[#FFFFFF]'
            }`}
          >
            {isFullThisWeek
              ? language === 'hi'
                ? 'सूचित करें'
                : 'Notify me'
              : language === 'hi'
              ? 'बुक करें'
              : 'Book'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DoctorRow;
