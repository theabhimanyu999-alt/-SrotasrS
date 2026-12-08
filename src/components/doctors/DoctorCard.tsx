import React from 'react';
import type { DoctorProfile, DoctorSlot } from '../../services/types';
import {
  getDoctorAvailabilitySummary,
  getDoctorExpertise,
  getSpecialityMeta,
} from '../../data/doctorsDiscovery';
import { formatPrice } from '../../utils/formatters';

export interface DoctorCardProps {
  doctor: DoctorProfile;
  nextSlot?: DoctorSlot;
  variant?: 'default' | 'similar';
  language: string;
  onClick: () => void;
}

export const DoctorCard: React.FC<DoctorCardProps> = ({
  doctor,
  variant = 'default',
  language,
  onClick,
}) => {
  const spec = getSpecialityMeta(doctor.specialty);
  const specLabel = language === 'hi' ? spec.nameHi : spec.name;
  const isSimilar = variant === 'similar';
  const availability = isSimilar
    ? null
    : getDoctorAvailabilitySummary(doctor.id, language);
  const expertiseLine = isSimilar
    ? ''
    : getDoctorExpertise(doctor).slice(0, 2).join(' · ');
  const experienceLine =
    language === 'hi'
      ? `${doctor.experienceYears} वर्ष का अनुभव`
      : `${doctor.experienceYears} years experience`;

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-[160px] min-h-[208px] shrink-0 rounded-[20px] p-3 bg-white doc-card-surface text-left flex flex-col justify-between cursor-pointer active:scale-[0.98] transition-transform"
    >
      <div>
        <div className="relative h-[100px] w-full rounded-[16px] bg-[#EAF7F4] flex items-center justify-center overflow-hidden">
          {doctor.photoDataUrl ? (
            <img
              src={doctor.photoDataUrl}
              alt={doctor.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-[28px] font-extrabold text-[#0F5C6B] tracking-tight">
              {doctor.initials}
            </span>
          )}
        </div>

        <h3 className="doc-card-title text-[#0B2B33] text-[15px] leading-[20px] mt-2.5">
          {doctor.name}
        </h3>
        <p className="doc-small text-[#5B7480] mt-0.5">{specLabel}</p>
        {isSimilar ? (
          <p className="doc-small text-[#788F99] mt-1 tabular-nums">
            {experienceLine}
          </p>
        ) : (
          expertiseLine && (
            <p className="doc-small text-[#788F99] mt-1 leading-[16px]">
              {expertiseLine}
            </p>
          )
        )}
      </div>

      <div className="mt-2.5 pt-2 border-t border-[#0B2B33]/[0.06] flex flex-col gap-0.5">
        {availability && (
          <span className="inline-flex items-start gap-1.5 doc-small font-semibold text-[#0F5C6B]">
            {availability.showGreenDot && (
              <span
                className="w-1.5 h-1.5 rounded-full bg-[#16A34A] shrink-0 mt-[5px]"
                aria-hidden="true"
              />
            )}
            <span>{availability.label}</span>
          </span>
        )}
        <span className="doc-fee text-[15px] text-[#0B2B33]">
          {formatPrice(doctor.fee)}
        </span>
      </div>
    </button>
  );
};

export default DoctorCard;
