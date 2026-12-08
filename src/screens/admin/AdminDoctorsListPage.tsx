import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Eye,
  EyeOff,
  ListChecks,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { SPECIALITY_TAXONOMY } from '../../data/doctorsDiscovery';
import { srotasServices } from '../../services';
import type { DoctorProfile, DoctorPublicationStatus } from '../../services/types';
import {
  DoctorAvatarChip,
  getDoctorStatusBadgeMeta,
  inputClass,
  selectClass,
} from './adminShared';

interface AdminDoctorsListPageProps {
  refreshTick: number;
  onDataChanged: () => void;
  onAddDoctor: () => void;
  onEditDoctor: (doctorId: string) => void;
  onOpenSchedule: (doctorId: string) => void;
  onOpenGoLive: (doctorId: string) => void;
}

export const AdminDoctorsListPage: React.FC<AdminDoctorsListPageProps> = ({
  refreshTick,
  onDataChanged,
  onAddDoctor,
  onEditDoctor,
  onOpenSchedule,
  onOpenGoLive,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('all');
  const [clinicFilter, setClinicFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | DoctorPublicationStatus>('all');
  const [publishFeedback, setPublishFeedback] = useState<{
    doctorId: string;
    doctorName: string;
    ok: boolean;
    message: string;
    missing?: string[];
  } | null>(null);

  const settings = srotasServices.admin.getSettings();
  const showFictional = !settings.hideFictionalDoctors;
  const clinics = useMemo(() => srotasServices.admin.getAllClinics(), [refreshTick]);
  const allDoctors = useMemo(
    () => srotasServices.admin.getAllDoctors(showFictional),
    [showFictional, refreshTick]
  );

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allDoctors.filter((doc) => {
      const status = srotasServices.admin.getDoctorStatus(doc);
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      if (specialtyFilter !== 'all' && doc.specialty !== specialtyFilter) return false;
      if (clinicFilter !== 'all' && doc.clinicId !== clinicFilter) return false;
      if (q) {
        const hay = `${doc.name} ${doc.specialty} ${doc.clinicalSpecialty} ${doc.clinicName} ${doc.locality}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allDoctors, statusFilter, specialtyFilter, clinicFilter, searchQuery]);

  const handleToggleShowFictional = () => {
    srotasServices.admin.updateSettings({
      hideFictionalDoctors: !settings.hideFictionalDoctors,
    });
    onDataChanged();
  };

  const handlePublish = (doc: DoctorProfile) => {
    const res = srotasServices.admin.publishDoctor(doc.id);
    if (!res.ok) {
      setPublishFeedback({
        doctorId: doc.id,
        doctorName: doc.name,
        ok: false,
        message: 'Publishing blocked until every checklist item and required field is complete.',
        missing: res.missing || [],
      });
      return;
    }
    setPublishFeedback({
      doctorId: doc.id,
      doctorName: doc.name,
      ok: true,
      message: `${doc.name} is now published in patient discovery with the verified badge.`,
    });
    onDataChanged();
  };

  const handleSetHidden = (doc: DoctorProfile, hidden: boolean) => {
    const nextStatus: DoctorPublicationStatus = hidden ? 'hidden' : 'published';
    const res = srotasServices.admin.setDoctorPublicationStatus(doc.id, nextStatus);
    if (!res.ok) {
      setPublishFeedback({
        doctorId: doc.id,
        doctorName: doc.name,
        ok: false,
        message: 'Cannot re-publish until every verification requirement is satisfied.',
        missing: res.missing,
      });
      return;
    }
    setPublishFeedback({
      doctorId: doc.id,
      doctorName: doc.name,
      ok: true,
      message: hidden
        ? `${doc.name} hidden from patient discovery.`
        : `${doc.name} restored to published discovery.`,
    });
    onDataChanged();
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-[19px] font-bold text-[#0B2B33] tracking-tight">Doctors</h2>
            <p className="text-[13px] text-[#5B7480] mt-0.5 tabular-nums">
              Showing {filteredDoctors.length} of {allDoctors.length} doctors.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              role="switch"
              aria-checked={showFictional}
              onClick={handleToggleShowFictional}
              className={`min-h-[44px] px-3.5 rounded-full text-[13px] font-semibold border inline-flex items-center gap-2 cursor-pointer ${
                showFictional
                  ? 'bg-[#EAF7F4] text-[#0F5C6B] border-[#0F5C6B]/30'
                  : 'bg-[#F3F9F9] text-[#5B7480] border-[#0B2B33]/12'
              }`}
            >
              <span>Show fictional doctors</span>
              <span className="font-bold">{showFictional ? 'ON' : 'OFF'}</span>
            </button>
            <button
              type="button"
              onClick={onAddDoctor}
              className="min-h-[44px] px-4 rounded-[14px] bg-[#0F5C6B] text-white text-[13.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#0c4a56]"
            >
              <Plus className="w-4 h-4" />
              <span>Add doctor</span>
            </button>
          </div>
        </div>

        {/* Status pills */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: 'All statuses' },
              { id: 'published', label: 'Published' },
              { id: 'verification_pending', label: 'Verification pending' },
              { id: 'draft', label: 'Draft' },
              { id: 'hidden', label: 'Hidden' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStatusFilter(item.id)}
              className={`min-h-[40px] px-3.5 rounded-full text-[12.5px] font-semibold border whitespace-nowrap cursor-pointer ${
                statusFilter === item.id
                  ? 'bg-[#0F5C6B] text-white border-[#0F5C6B]'
                  : 'bg-[#F3F9F9] text-[#5B7480] border-[#0B2B33]/10'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Search + Speciality + Clinic */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#788F99] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, speciality, clinic..."
              className={`${inputClass} pl-10`}
            />
          </div>
          <select
            value={specialtyFilter}
            onChange={(e) => setSpecialtyFilter(e.target.value)}
            className={selectClass}
            aria-label="Filter by speciality"
          >
            <option value="all">All specialities</option>
            {SPECIALITY_TAXONOMY.map((sp) => (
              <option key={sp.id} value={sp.name}>
                {sp.name}
              </option>
            ))}
          </select>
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
        </div>
      </div>

      {publishFeedback && (
        <div
          className={`rounded-[18px] p-4 border flex flex-col gap-2 ${
            publishFeedback.ok
              ? 'bg-[#EAF7F4] border-[#1E9E6A]/35 text-[#0B2B33]'
              : 'bg-[#FDF0F0] border-[#D64545]/35 text-[#D64545]'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-[14px]">
              {publishFeedback.ok ? (
                <CheckCircle2 className="w-4 h-4 text-[#1E9E6A] shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-[#D64545] shrink-0" />
              )}
              <span>{publishFeedback.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setPublishFeedback(null)}
              className="text-[12px] font-semibold underline cursor-pointer"
            >
              Close
            </button>
          </div>
          {publishFeedback.missing && publishFeedback.missing.length > 0 && (
            <ul className="list-disc pl-6 text-[12.5px] text-[#0B2B33] space-y-0.5">
              {publishFeedback.missing.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {filteredDoctors.length === 0 ? (
        <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-8 text-center">
          <p className="text-[15px] font-bold text-[#0B2B33]">No doctors match these filters</p>
          <p className="text-[13px] text-[#5B7480] mt-1">
            Add a real doctor or adjust your filters above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {filteredDoctors.map((doc) => {
            const status = srotasServices.admin.getDoctorStatus(doc);
            const badge = getDoctorStatusBadgeMeta(status);
            const steps = srotasServices.admin.getDoctorGoLiveSteps(doc);
            const doneCount = steps.filter((s) => s.done).length;

            return (
              <div
                key={doc.id}
                className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 flex flex-col gap-3.5"
              >
                <div className="flex items-start gap-3">
                  <DoctorAvatarChip doctor={doc} />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[15.5px] font-bold text-[#0B2B33] truncate">
                        {doc.name}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold border ${badge.bg} ${badge.text} ${badge.border}`}
                      >
                        {badge.label}
                      </span>
                      {doc.isDemo && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#F3F9F9] text-[#788F99] border border-[#0B2B33]/10">
                          Demo seed
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] text-[#5B7480] mt-0.5">
                      {doc.specialty} · {doc.degrees}
                    </p>
                    <p className="text-[12.5px] text-[#5B7480] mt-0.5 tabular-nums">
                      {doc.clinicName} · ₹{doc.fee} · {doc.weeklySchedule.slotDurationMin}m slots
                    </p>
                  </div>
                </div>

                {/* Go-live meter */}
                <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-[12px] bg-[#F3F9F9] text-[12px]">
                  <span className="font-semibold text-[#0B2B33] inline-flex items-center gap-1.5">
                    {doc.registrationVerified ? (
                      <ShieldCheck className="w-4 h-4 text-[#1E9E6A]" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-[#A86A0A]" />
                    )}
                    <span>
                      {doc.registrationVerified
                        ? `Verified ${doc.registrationDetails?.reviewedOnDate || ''}`
                        : 'Verification incomplete'}
                    </span>
                  </span>
                  <span className="font-bold text-[#0F5C6B] tabular-nums">
                    Go-live {doneCount}/6
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 pt-1 border-t border-[#0B2B33]/[0.06]">
                  <button
                    type="button"
                    onClick={() => onEditDoctor(doc.id)}
                    className="min-h-[44px] px-3.5 rounded-[12px] bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSchedule(doc.id)}
                    className="min-h-[44px] px-3.5 rounded-[12px] bg-[#F3F9F9] text-[#0B2B33] border border-[#0B2B33]/10 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <CalendarClock className="w-3.5 h-3.5" />
                    <span>Schedule</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenGoLive(doc.id)}
                    className="min-h-[44px] px-3.5 rounded-[12px] bg-[#F3F9F9] text-[#0B2B33] border border-[#0B2B33]/10 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ListChecks className="w-3.5 h-3.5" />
                    <span>Checklist</span>
                  </button>

                  {status === 'published' ? (
                    <button
                      type="button"
                      onClick={() => handleSetHidden(doc, true)}
                      className="min-h-[44px] px-3.5 rounded-[12px] bg-white text-[#5B7480] border border-[#0B2B33]/15 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hide</span>
                    </button>
                  ) : status === 'hidden' ? (
                    <button
                      type="button"
                      onClick={() => handleSetHidden(doc, false)}
                      className="min-h-[44px] px-3.5 rounded-[12px] bg-[#0F5C6B] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Unhide</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handlePublish(doc)}
                      className="min-h-[44px] px-3.5 rounded-[12px] bg-[#0F5C6B] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Publish</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
