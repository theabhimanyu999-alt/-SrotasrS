import React from 'react';
import {
  Accessibility,
  Car,
  Clock,
  ExternalLink,
  FlaskConical,
  Pill,
  ShieldCheck,
  Snowflake,
  Train,
} from 'lucide-react';
import type { Clinic } from '../../services/types';
import ImageSlot from './ImageSlot';

export interface ClinicCardProps {
  clinic: Clinic;
  language: string;
  ctaLabel?: string;
  onSelectClinic?: () => void;
  quietClinicLinkLabel?: string;
  onQuietClinicLink?: () => void;
  hideHours?: boolean;
}

const FACILITY_ICONS: Record<string, React.ReactNode> = {
  Parking: <Car className="w-3.5 h-3.5" />,
  'Wheelchair access': <Accessibility className="w-3.5 h-3.5" />,
  'Lab on site': <FlaskConical className="w-3.5 h-3.5" />,
  Pharmacy: <Pill className="w-3.5 h-3.5" />,
  'Women-friendly': <ShieldCheck className="w-3.5 h-3.5" />,
  'AC waiting': <Snowflake className="w-3.5 h-3.5" />,
};

export const ClinicCard: React.FC<ClinicCardProps> = ({
  clinic,
  language,
  ctaLabel,
  onSelectClinic,
  quietClinicLinkLabel,
  onQuietClinicLink,
  hideHours = false,
}) => {
  const mapsUrl = `https://maps.google.com/?q=${encodeURIComponent(
    `${clinic.name}, ${clinic.address}`
  )}`;

  return (
    <div className="rounded-[20px] bg-white doc-card-surface overflow-hidden flex flex-col">
      <div className="relative w-full h-[132px] bg-[#EAF7F4] overflow-hidden border-b border-[#0B2B33]/[0.06]">
        <ImageSlot
          slot="map_card"
          ratio="4:3"
          rounded="none"
          className="w-full h-full"
          alt={clinic.locality}
        />
        <span className="absolute bottom-2.5 left-3 px-2.5 py-1 rounded-full bg-white text-[#0B2B33] doc-small font-semibold border border-[#0B2B33]/[0.08]">
          {clinic.locality}
        </span>
      </div>

      <div className="p-4 flex flex-col gap-3">
        <div className="min-w-0">
          <h3 className="doc-card-title text-[#0B2B33]">{clinic.name}</h3>
          <p className="doc-small text-[#5B7480] mt-0.5">{clinic.address}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[12px] font-medium">
          <span className="inline-flex items-center gap-1.5 text-[#0F5C6B] font-semibold">
            <Train className="w-3.5 h-3.5 shrink-0" />
            <span>
              {clinic.metro} Metro ·{' '}
              {language === 'hi'
                ? `${clinic.walkMinutes} मिनट पैदल`
                : `${clinic.walkMinutes} min walk`}
            </span>
          </span>
          {!hideHours && clinic.hours && (
            <span className="inline-flex items-center gap-1.5 text-[#788F99] tabular-nums">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>{clinic.hours}</span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {clinic.facilities.map((fac) => (
            <span
              key={fac}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EAF7F4] text-[#0F5C6B] doc-small font-medium"
            >
              <span className="text-[#0F5C6B]">{FACILITY_ICONS[fac] || null}</span>
              <span>{fac}</span>
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2 flex-1">
            {onSelectClinic && (
              <button
                type="button"
                onClick={onSelectClinic}
                className="flex-1 min-h-[44px] px-4 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13px] font-semibold cursor-pointer active:scale-[0.98]"
              >
                {ctaLabel || (language === 'hi' ? 'डॉक्टर देखें' : 'View doctors')}
              </button>
            )}
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <span>{language === 'hi' ? 'दिशा-निर्देश' : 'Directions'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {onQuietClinicLink && (
            <button
              type="button"
              onClick={onQuietClinicLink}
              className="min-h-[40px] px-2 text-[#0F5C6B] doc-small font-semibold underline underline-offset-2 cursor-pointer"
            >
              {quietClinicLinkLabel || (language === 'hi' ? 'क्लिनिक देखें' : 'View clinic')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClinicCard;
