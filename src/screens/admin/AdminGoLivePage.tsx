import React, { useMemo, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Circle, ShieldCheck } from 'lucide-react';
import { srotasServices } from '../../services';
import { DoctorAvatarChip, getDoctorStatusBadgeMeta, selectClass } from './adminShared';

interface AdminGoLivePageProps {
  doctorId?: string;
  refreshTick: number;
  onSelectDoctorId: (id: string) => void;
  onOpenWizardStep: (doctorId: string, step: 1 | 2 | 3 | 4 | 5) => void;
  onOpenSchedule: (doctorId: string) => void;
  onDataChanged: () => void;
}

export const AdminGoLivePage: React.FC<AdminGoLivePageProps> = ({
  doctorId,
  refreshTick,
  onSelectDoctorId,
  onOpenWizardStep,
  onOpenSchedule,
  onDataChanged,
}) => {
  const [notice, setNotice] = useState<{ tone: 'ok' | 'err'; text: string; missing?: string[] } | null>(
    null
  );
  const showFictional = !srotasServices.admin.getSettings().hideFictionalDoctors;

  const doctors = useMemo(
    () => srotasServices.admin.getAllDoctors(showFictional),
    [showFictional, refreshTick]
  );

  const selectedId = doctorId || doctors.find((d) => !d.registrationVerified)?.id || doctors[0]?.id || '';
  const selectedDoctor = useMemo(
    () => doctors.find((d) => d.id === selectedId) || doctors[0],
    [doctors, selectedId]
  );

  const steps = useMemo(
    () => (selectedDoctor ? srotasServices.admin.getDoctorGoLiveSteps(selectedDoctor) : []),
    [selectedDoctor, refreshTick]
  );
  const publishCheck = useMemo(
    () =>
      selectedDoctor
        ? srotasServices.admin.canPublishDoctor(selectedDoctor)
        : { ok: false, missing: [] },
    [selectedDoctor, refreshTick]
  );

  const handlePublish = () => {
    if (!selectedDoctor) return;
    const res = srotasServices.admin.publishDoctor(selectedDoctor.id);
    if (!res.ok) {
      setNotice({
        tone: 'err',
        text: `Publish blocked for ${selectedDoctor.name}. Complete every item below first.`,
        missing: res.missing || [],
      });
      return;
    }
    setNotice({
      tone: 'ok',
      text: `${selectedDoctor.name} is now live in patient discovery with the Registration verified badge.`,
    });
    onDataChanged();
  };

  const handleJumpForStep = (key: (typeof steps)[number]['key']) => {
    if (!selectedDoctor) return;
    if (key === 'profile') onOpenWizardStep(selectedDoctor.id, 1);
    else if (key === 'consent' || key === 'registration' || key === 'checklist')
      onOpenWizardStep(selectedDoctor.id, 5);
    else if (key === 'schedule') onOpenSchedule(selectedDoctor.id);
    else handlePublish();
  };

  if (!selectedDoctor) {
    return (
      <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-8 text-center">
        <p className="text-[15px] font-bold text-[#0B2B33]">No doctors found</p>
      </div>
    );
  }

  const badge = getDoctorStatusBadgeMeta(srotasServices.admin.getDoctorStatus(selectedDoctor));
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-[19px] font-bold text-[#0B2B33] tracking-tight">
              Doctor Go-Live Checklist
            </h2>
            <p className="text-[13px] text-[#5B7480] mt-0.5">
              6-step release gate from draft profile to live verified clinic discovery.
            </p>
          </div>
          <button
            type="button"
            disabled={!publishCheck.ok}
            onClick={handlePublish}
            className={`min-h-[44px] px-5 rounded-[14px] text-[13.5px] font-semibold inline-flex items-center gap-2 ${
              publishCheck.ok
                ? 'bg-[#0F5C6B] text-white cursor-pointer hover:bg-[#0c4a56]'
                : 'bg-[#F3F9F9] text-[#788F99] border border-[#0B2B33]/12 cursor-not-allowed'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>
              {selectedDoctor.publicationStatus === 'published'
                ? 'Already published'
                : 'Publish doctor'}
            </span>
          </button>
        </div>

        <select
          value={selectedDoctor.id}
          onChange={(e) => onSelectDoctorId(e.target.value)}
          className={selectClass}
          aria-label="Choose doctor for go-live checklist"
        >
          {doctors.map((d) => {
            const st = srotasServices.admin.getDoctorStatus(d);
            return (
              <option key={d.id} value={d.id}>
                {d.name} ({st})
              </option>
            );
          })}
        </select>
      </div>

      {notice && (
        <div
          className={`rounded-[18px] p-4 border flex flex-col gap-1.5 ${
            notice.tone === 'ok'
              ? 'bg-[#EAF7F4] border-[#1E9E6A]/35 text-[#0B2B33]'
              : 'bg-[#FDF0F0] border-[#D64545]/35 text-[#D64545]'
          }`}
        >
          <span className="text-[13.5px] font-semibold">{notice.text}</span>
          {notice.missing && notice.missing.length > 0 && (
            <ul className="list-disc pl-6 text-[12.5px] text-[#0B2B33]">
              {notice.missing.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Summary card */}
      <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <DoctorAvatarChip doctor={selectedDoctor} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[16px] font-bold text-[#0B2B33]">{selectedDoctor.name}</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold border ${badge.bg} ${badge.text} ${badge.border}`}
                >
                  {badge.label}
                </span>
              </div>
              <p className="text-[13px] text-[#5B7480]">
                {selectedDoctor.specialty} · {selectedDoctor.clinicName}
              </p>
            </div>
          </div>
          <span className="text-[14px] font-bold text-[#0F5C6B] tabular-nums">
            {doneCount}/6 done
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {steps.map((st) => (
            <button
              key={st.step}
              type="button"
              onClick={() => handleJumpForStep(st.key)}
              className={`p-4 rounded-[16px] border text-left flex items-center justify-between gap-3 cursor-pointer ${
                st.done
                  ? 'bg-[#EAF7F4] border-[#1E9E6A]/30'
                  : 'bg-[#F3F9F9] border-[#0B2B33]/10 hover:border-[#0F5C6B]/40'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                {st.done ? (
                  <CheckCircle2 className="w-5 h-5 text-[#1E9E6A] shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-[#A86A0A] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <p className="text-[14px] font-bold text-[#0B2B33] tabular-nums">
                    {st.step}. {st.label}
                  </p>
                  <p className="text-[12.5px] text-[#5B7480] mt-0.5">{st.detail}</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#0F5C6B] shrink-0" />
            </button>
          ))}
        </div>

        {!publishCheck.ok && (
          <div className="rounded-[16px] bg-[#FEF6E8] border border-[#A86A0A]/30 p-4 flex flex-col gap-1.5">
            <p className="text-[13px] font-bold text-[#A86A0A] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Blocking publication ({publishCheck.missing.length} items missing)</span>
            </p>
            <ul className="list-disc pl-6 text-[12.5px] text-[#0B2B33] space-y-0.5">
              {publishCheck.missing.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
