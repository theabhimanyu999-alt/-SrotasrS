import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { getSpecialityMeta } from '../../data/doctorsDiscovery';

export interface VisitPassProps {
  appointmentId: string;
  checkInToken?: string;
  doctorName: string;
  specialty: string;
  clinicName: string;
  dateLabel: string;
  timeLabel: string;
  patientName?: string;
  statusLabel?: string;
  statusTone?: 'mint' | 'teal' | 'amber' | 'danger';
  size?: 'compact' | 'large';
  language?: string;
  onClick?: () => void;
}

function parseDayAndMonth(dateLabel: string): { day: string; month: string } {
  const match = dateLabel.match(/(\d{1,2})\s+([A-Za-z]+)/);
  if (match) {
    return { day: match[1], month: match[2].slice(0, 3).toUpperCase() };
  }
  const isoMatch = dateLabel.match(/\d{4}-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const m = parseInt(isoMatch[1], 10) - 1;
    return { day: String(parseInt(isoMatch[2], 10)), month: months[m] || '' };
  }
  const d = new Date();
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  return { day: String(d.getDate()), month: months[d.getMonth()] };
}

export const VisitPass: React.FC<VisitPassProps> = ({
  appointmentId,
  checkInToken,
  doctorName,
  specialty,
  clinicName,
  dateLabel,
  timeLabel,
  patientName,
  statusLabel,
  statusTone = 'mint',
  size = 'compact',
  language = 'en',
  onClick,
}) => {
  const spec = getSpecialityMeta(specialty);
  const { day, month } = parseDayAndMonth(dateLabel);
  const displayToken = checkInToken || `CHK-${appointmentId}`;
  const qrPayload = JSON.stringify({
    appointmentId,
    checkInToken: displayToken,
  });

  const badgeToneClass =
    statusTone === 'teal'
      ? 'bg-[#0F5C6B] text-[#FFFFFF]'
      : statusTone === 'amber'
      ? 'bg-white border border-[#A86A0A]/40 text-[#A86A0A]'
      : statusTone === 'danger'
      ? 'bg-white border border-[#D64545]/40 text-[#D64545]'
      : 'bg-[#EAF7F4] text-[#0F5C6B]';

  if (size === 'large') {
    return (
      <div className="rounded-[20px] bg-white doc-card-surface overflow-hidden flex flex-col">
        <div className="bg-[#EAF7F4] px-4 py-3.5 border-b border-dashed border-[#0B2B33]/12 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="doc-micro text-[#0F5C6B] block">
              {language === 'hi' ? 'विज़िट पास' : 'VISIT PASS'}
            </span>
            <p className="doc-card-title text-[#0B2B33] mt-0.5">
              {doctorName}
            </p>
            <p className="doc-small text-[#5B7480]">
              {language === 'hi' ? spec.nameHi : spec.name} · {clinicName}
            </p>
          </div>
          {statusLabel && (
            <span
              className={`px-3 py-1 rounded-full text-[11.5px] font-semibold shrink-0 ${badgeToneClass}`}
            >
              {statusLabel}
            </span>
          )}
        </div>

        <div className="p-5 flex flex-col items-center text-center gap-3.5">
          <div className="p-3 rounded-[16px] bg-white border border-[#0B2B33]/[0.08]">
            <QRCodeSVG
              value={qrPayload}
              size={148}
              bgColor="#FFFFFF"
              fgColor="#0B2B33"
              level="M"
            />
          </div>

          <div className="px-3.5 py-1.5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] font-mono text-[12px] font-semibold tracking-wider tabular-nums">
            {displayToken}
          </div>

          <p className="doc-small text-[#5B7480] max-w-[260px]">
            {language === 'hi'
              ? 'क्लिनिक रिसेप्शन डेस्क पर यह कोड दिखाएँ।'
              : 'Show this code at the clinic reception desk.'}
          </p>
        </div>

        <div className="grid grid-cols-3 border-t border-dashed border-[#0B2B33]/12 bg-[#F3F9F9]/60 divide-x divide-[#0B2B33]/10">
          <div className="px-3 py-2.5 text-center">
            <span className="doc-micro text-[#788F99] block">
              {language === 'hi' ? 'तारीख' : 'DATE'}
            </span>
            <span className="doc-small font-semibold text-[#0B2B33] tabular-nums block mt-0.5">
              {dateLabel}
            </span>
          </div>
          <div className="px-3 py-2.5 text-center">
            <span className="doc-micro text-[#788F99] block">
              {language === 'hi' ? 'समय' : 'TIME'}
            </span>
            <span className="doc-small font-semibold text-[#0F5C6B] tabular-nums block mt-0.5">
              {timeLabel}
            </span>
          </div>
          <div className="px-3 py-2.5 text-center">
            <span className="doc-micro text-[#788F99] block">
              {language === 'hi' ? 'मरीज़' : 'PATIENT'}
            </span>
            <span className="doc-small font-semibold text-[#0B2B33] block mt-0.5">
              {patientName || 'Self'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`rounded-[20px] bg-white doc-card-surface overflow-hidden flex items-stretch ${
        onClick ? 'cursor-pointer active:scale-[0.985] transition-transform' : ''
      }`}
    >
      <div className="w-[74px] shrink-0 bg-[#EAF7F4] text-[#0F5C6B] flex flex-col items-center justify-center p-2.5 text-center border-r border-dashed border-[#0B2B33]/12">
        <span className="text-[24px] font-extrabold leading-none tabular-nums">
          {day}
        </span>
        <span className="doc-micro mt-1 text-[#0F5C6B]">{month}</span>
      </div>

      <div className="flex-1 min-w-0 py-3 px-3.5 flex flex-col justify-center">
        <div className="flex items-center justify-between gap-2">
          <span className="doc-micro text-[#0F5C6B]">
            {statusLabel || (language === 'hi' ? 'आगामी विज़िट' : 'UPCOMING VISIT')}
          </span>
        </div>
        <h3 className="doc-card-title text-[#0B2B33] mt-0.5">
          {doctorName}
        </h3>
        <p className="doc-small text-[#5B7480]">
          {language === 'hi' ? spec.nameHi : spec.name} · {clinicName}
        </p>
        <p className="doc-small font-semibold text-[#0F5C6B] tabular-nums mt-1">
          {timeLabel}
        </p>
      </div>

      <div className="shrink-0 p-3 flex items-center justify-center border-l border-dashed border-[#0B2B33]/12">
        <div className="p-1.5 rounded-[12px] bg-white border border-[#0B2B33]/[0.06]">
          <QRCodeSVG
            value={qrPayload}
            size={54}
            bgColor="#FFFFFF"
            fgColor="#0B2B33"
            level="M"
          />
        </div>
      </div>
    </div>
  );
};

export default VisitPass;
