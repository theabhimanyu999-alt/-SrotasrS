import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  FileCheck2,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { SPECIALITY_TAXONOMY } from '../../data/doctorsDiscovery';
import { srotasServices } from '../../services';
import type {
  DoctorEducationPracticeItem,
  DoctorProfile,
  DoctorVerificationChecklist,
  WeeklyScheduleTemplate,
} from '../../services/types';
import { emptyChecklist } from '../../services/AdminService';
import {
  AdminField,
  getTodayISO,
  inputClass,
  selectClass,
  WEEKDAYS_ORDERED,
} from './adminShared';

type WizardStep = 1 | 2 | 3 | 4 | 5;

interface AdminDoctorWizardPageProps {
  doctorId?: string;
  initialStep?: WizardStep;
  onDataChanged: () => void;
  onSavedDoctor: (doctorId: string) => void;
  onOpenScheduleBuilder: (doctorId: string) => void;
  onPublished: (doctorId: string) => void;
}

const DEFAULT_WEEKLY_TEMPLATE: WeeklyScheduleTemplate = {
  slotDurationMin: 20,
  days: {
    mon: [{ startTime: '09:30', endTime: '12:30', session: 'morning' }],
    tue: [{ startTime: '09:30', endTime: '12:30', session: 'morning' }],
    wed: [{ startTime: '09:30', endTime: '12:30', session: 'morning' }],
    thu: [{ startTime: '09:30', endTime: '12:30', session: 'morning' }],
    fri: [{ startTime: '09:30', endTime: '12:30', session: 'morning' }],
    sat: [{ startTime: '10:00', endTime: '13:00', session: 'morning' }],
    sun: [],
  },
  breaks: [],
  extraSessionsByDate: {},
};

export const AdminDoctorWizardPage: React.FC<AdminDoctorWizardPageProps> = ({
  doctorId,
  initialStep = 1,
  onDataChanged,
  onSavedDoctor,
  onOpenScheduleBuilder,
  onPublished,
}) => {
  const [step, setStep] = useState<WizardStep>(initialStep);
  const [editingId, setEditingId] = useState<string | undefined>(doctorId);
  const [notice, setNotice] = useState<{ tone: 'ok' | 'err'; text: string; missing?: string[] } | null>(
    null
  );

  // Step 1: Profile
  const [name, setName] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [gender, setGender] = useState<'Male' | 'Female'>('Female');
  const [languagesText, setLanguagesText] = useState('English, Hindi');
  const [specialty, setSpecialty] = useState(SPECIALITY_TAXONOMY[0].name);
  const [clinicalSpecialty, setClinicalSpecialty] = useState(SPECIALITY_TAXONOMY[0].clinicalName);
  const [degrees, setDegrees] = useState('MBBS, MD');
  const [experienceYears, setExperienceYears] = useState('8');
  const [bio, setBio] = useState('');
  const [conditionsText, setConditionsText] = useState('');
  const [timeline, setTimeline] = useState<DoctorEducationPracticeItem[]>([
    { title: '', institution: '', years: '' },
  ]);

  // Step 2: Clinic
  const [clinicId, setClinicId] = useState('');
  const [showNewClinic, setShowNewClinic] = useState(false);
  const [newClinicName, setNewClinicName] = useState('');
  const [newClinicLocality, setNewClinicLocality] = useState('');
  const [newClinicAddress, setNewClinicAddress] = useState('');
  const [newClinicPincode, setNewClinicPincode] = useState('110016');
  const [newClinicMetro, setNewClinicMetro] = useState('');
  const [newClinicWalkMins, setNewClinicWalkMins] = useState('5');
  const [newClinicPhone, setNewClinicPhone] = useState('+91 11 4089 2210');
  const [newClinicHours, setNewClinicHours] = useState('9:00 AM - 8:00 PM');
  const [newClinicFacilities, setNewClinicFacilities] = useState(
    'Wheelchair access, Pharmacy nearby, Lab sample drop'
  );

  // Step 3: Fees & Payment
  const [fee, setFee] = useState('700');
  const [followUpWindowDays, setFollowUpWindowDays] = useState('7');
  const [payOnline, setPayOnline] = useState(true);
  const [payAtClinic, setPayAtClinic] = useState(true);

  // Step 4: Schedule
  const [weeklySchedule, setWeeklySchedule] = useState<WeeklyScheduleTemplate>(
    DEFAULT_WEEKLY_TEMPLATE
  );

  // Step 5: Verification Checklist
  const [councilName, setCouncilName] = useState('Delhi Medical Council');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [dateChecked, setDateChecked] = useState(getTodayISO());
  const [signedConsentFileName, setSignedConsentFileName] = useState('');
  const [reviewedOnDate, setReviewedOnDate] = useState(getTodayISO());
  const [checklist, setChecklist] = useState<DoctorVerificationChecklist>(emptyChecklist());

  const clinics = useMemo(() => srotasServices.admin.getAllClinics(), [clinicId, showNewClinic]);

  useEffect(() => {
    setEditingId(doctorId);
    if (!doctorId) {
      const firstClinic = srotasServices.admin.getAllClinics()[0];
      setClinicId(firstClinic?.id || '');
      return;
    }
    const existing = srotasServices.repositories.doctors.getById(doctorId);
    if (!existing) return;

    setName(existing.name);
    setPhotoDataUrl(existing.photoDataUrl);
    setGender(existing.gender);
    setLanguagesText((existing.languages || ['English', 'Hindi']).join(', '));
    setSpecialty(existing.specialty);
    setClinicalSpecialty(existing.clinicalSpecialty);
    setDegrees(existing.degrees);
    setExperienceYears(String(existing.experienceYears));
    setBio(existing.bio);
    setConditionsText((existing.conditionsSeen || []).join(', '));
    setTimeline(
      existing.educationAndPractice && existing.educationAndPractice.length > 0
        ? existing.educationAndPractice
        : [{ title: '', institution: '', years: '' }]
    );
    setClinicId(existing.clinicId);
    setFee(String(existing.fee));
    setFollowUpWindowDays(String(existing.followUpWindowDays));
    setPayOnline(existing.paymentOptions?.online ?? true);
    setPayAtClinic(existing.paymentOptions?.payAtClinic ?? true);
    setWeeklySchedule(existing.weeklySchedule || DEFAULT_WEEKLY_TEMPLATE);
    setCouncilName(existing.registrationDetails?.councilName || 'Delhi Medical Council');
    setRegistrationNumber(existing.registrationDetails?.registrationNumber || '');
    setDateChecked(existing.registrationDetails?.dateChecked || getTodayISO());
    setSignedConsentFileName(existing.registrationDetails?.signedConsentFileName || '');
    setReviewedOnDate(existing.registrationDetails?.reviewedOnDate || getTodayISO());
    setChecklist(existing.verificationChecklist || emptyChecklist());
  }, [doctorId]);

  const handleSpecialtyChange = (nextName: string) => {
    setSpecialty(nextName);
    const meta = SPECIALITY_TAXONOMY.find((s) => s.name === nextName);
    if (meta) {
      setClinicalSpecialty(meta.clinicalName);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoDataUrl(reader.result);
        setChecklist((prev) => ({ ...prev, photoConsentRecorded: true }));
        setNotice({
          tone: 'ok',
          text: `Loaded photo (${file.name}). A photo consent record will be saved automatically.`,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleConsentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSignedConsentFileName(file.name);
    setChecklist((prev) => ({ ...prev, signedConsentAttached: true }));
  };

  const handleCreateClinic = () => {
    if (!newClinicName.trim() || !newClinicLocality.trim() || !newClinicAddress.trim()) {
      setNotice({ tone: 'err', text: 'Enter clinic name, locality, and street address.' });
      return;
    }
    const created = srotasServices.admin.saveClinic({
      name: newClinicName.trim(),
      locality: newClinicLocality.trim(),
      address: newClinicAddress.trim(),
      pincode: newClinicPincode.trim() || '110016',
      metro: newClinicMetro.trim() || newClinicLocality.trim(),
      walkMinutes: Math.max(1, Number(newClinicWalkMins) || 5),
      phone: newClinicPhone.trim() || '+91 11 4089 2210',
      hours: newClinicHours.trim() || '9:00 AM - 8:00 PM',
      facilities: newClinicFacilities
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setClinicId(created.id);
    setShowNewClinic(false);
    setNewClinicName('');
    setNewClinicLocality('');
    setNewClinicAddress('');
    setNotice({ tone: 'ok', text: `Created clinic "${created.name}" and assigned it.` });
    onDataChanged();
  };

  const persistDoctorDraft = (): DoctorProfile | null => {
    if (!name.trim()) {
      setNotice({ tone: 'err', text: 'Please enter the doctor full name in Step 1 before saving.' });
      setStep(1);
      return null;
    }
    if (!clinicId) {
      setNotice({ tone: 'err', text: 'Please pick or create a clinic in Step 2.' });
      setStep(2);
      return null;
    }

    const saved = srotasServices.admin.saveDoctorProfile({
      id: editingId,
      name: name.trim(),
      specialty,
      clinicalSpecialty: clinicalSpecialty.trim() || specialty,
      degrees: degrees.trim(),
      experienceYears: Math.max(0, Number(experienceYears) || 0),
      languages: languagesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      fee: Math.max(0, Number(fee) || 0),
      followUpWindowDays: Math.max(0, Number(followUpWindowDays) || 0),
      clinicId,
      gender,
      bio: bio.trim(),
      conditionsSeen: conditionsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      educationAndPractice: timeline.filter((t) => t.title.trim()),
      paymentOptions: {
        online: payOnline,
        payAtClinic,
      },
      photoDataUrl,
      weeklySchedule,
      registrationDetails: {
        councilName: councilName.trim(),
        registrationNumber: registrationNumber.trim(),
        dateChecked: dateChecked.trim(),
        signedConsentFileName: signedConsentFileName.trim(),
        reviewedOnDate: reviewedOnDate.trim(),
      },
      verificationChecklist: checklist,
      isDemo: editingId ? undefined : false,
    });

    if (editingId) {
      srotasServices.admin.updateDoctorVerification(
        saved.id,
        {
          councilName: councilName.trim(),
          registrationNumber: registrationNumber.trim(),
          dateChecked: dateChecked.trim(),
          signedConsentFileName: signedConsentFileName.trim(),
          reviewedOnDate: reviewedOnDate.trim(),
        },
        checklist
      );
    }

    setEditingId(saved.id);
    onSavedDoctor(saved.id);
    onDataChanged();
    return srotasServices.repositories.doctors.getById(saved.id) || saved;
  };

  const handleSaveDraft = () => {
    const saved = persistDoctorDraft();
    if (!saved) return;
    setNotice({
      tone: 'ok',
      text: `Saved ${saved.name} (${srotasServices.admin.getDoctorStatus(saved)}).`,
    });
  };

  const handlePublish = () => {
    const saved = persistDoctorDraft();
    if (!saved) return;
    const res = srotasServices.admin.publishDoctor(saved.id);
    if (!res.ok) {
      setNotice({
        tone: 'err',
        text: 'Publishing is blocked until every required item is complete.',
        missing: res.missing || [],
      });
      return;
    }
    setNotice({
      tone: 'ok',
      text: `${saved.name} is now Published in patient discovery with Registration Verified badge.`,
    });
    onDataChanged();
    onPublished(saved.id);
  };

  const toggleQuickDaySession = (dayKey: (typeof WEEKDAYS_ORDERED)[number]['key']) => {
    setWeeklySchedule((prev) => {
      const existing = prev.days[dayKey] || [];
      const nextDays = {
        ...prev.days,
        [dayKey]:
          existing.length > 0
            ? []
            : [{ startTime: '09:30', endTime: '12:30', session: 'morning' as const }],
      };
      return { ...prev, days: nextDays };
    });
  };

  const livePreviewCheck = useMemo(() => {
    const mockClinic = clinics.find((c) => c.id === clinicId);
    const missing: string[] = [];
    if (!name.trim()) missing.push('Doctor full name');
    if (!degrees.trim()) missing.push('Qualifications');
    if (!mockClinic) missing.push('Assigned clinic');
    if ((Number(fee) || 0) <= 0) missing.push('Consultation fee');
    if (!payOnline && !payAtClinic) missing.push('At least one payment option');
    const totalWin = WEEKDAYS_ORDERED.reduce(
      (sum, d) => sum + (weeklySchedule.days[d.key]?.length || 0),
      0
    );
    if (totalWin === 0) missing.push('At least one consultation session');
    if (!councilName.trim()) missing.push('Medical council name');
    if (!registrationNumber.trim()) missing.push('Registration number');
    if (!dateChecked.trim()) missing.push('Registration date checked');
    if (!signedConsentFileName.trim()) missing.push('Signed consent document');
    if (!reviewedOnDate.trim()) missing.push('Profile reviewed-on date');
    if (!checklist.councilAndRegEntered) missing.push('Checklist: Council & registration entered');
    if (!checklist.registrationDateChecked) missing.push('Checklist: Registration date checked');
    if (!checklist.identityChecked) missing.push('Checklist: Identity checked');
    if (!checklist.signedConsentAttached) missing.push('Checklist: Signed consent attached');
    if (!checklist.photoConsentRecorded) missing.push('Checklist: Photo consent recorded');
    if (!checklist.profileReviewedChecked) missing.push('Checklist: Profile reviewed on date');
    return { ok: missing.length === 0, missing };
  }, [
    name,
    degrees,
    clinicId,
    clinics,
    fee,
    payOnline,
    payAtClinic,
    weeklySchedule,
    councilName,
    registrationNumber,
    dateChecked,
    signedConsentFileName,
    reviewedOnDate,
    checklist,
  ]);

  return (
    <div className="flex flex-col gap-5">
      {/* Header + 5-step stepper */}
      <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-[19px] font-bold text-[#0B2B33] tracking-tight">
              {editingId ? `Edit doctor: ${name || editingId}` : 'Add new doctor'}
            </h2>
            <p className="text-[13px] text-[#5B7480] mt-0.5">
              Complete profile, clinic, fees, schedule, and all 6 verification checks before publishing.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSaveDraft}
            className="min-h-[44px] px-4 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]/25 text-[13.5px] font-semibold cursor-pointer"
          >
            Save draft
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 1, label: '1. Profile' },
              { id: 2, label: '2. Clinic' },
              { id: 3, label: '3. Fees' },
              { id: 4, label: '4. Schedule' },
              { id: 5, label: '5. Verification checklist' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStep(item.id)}
              className={`min-h-[44px] px-3.5 rounded-full text-[13px] font-semibold border whitespace-nowrap cursor-pointer ${
                step === item.id
                  ? 'bg-[#0F5C6B] text-white border-[#0F5C6B]'
                  : 'bg-[#F3F9F9] text-[#5B7480] border-[#0B2B33]/10'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div
          className={`rounded-[18px] p-4 border flex flex-col gap-2 ${
            notice.tone === 'ok'
              ? 'bg-[#EAF7F4] border-[#1E9E6A]/35 text-[#0B2B33]'
              : 'bg-[#FDF0F0] border-[#D64545]/35 text-[#D64545]'
          }`}
        >
          <div className="flex items-start justify-between gap-2 text-[13.5px] font-semibold">
            <span>{notice.text}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-[12px] underline cursor-pointer shrink-0"
            >
              Close
            </button>
          </div>
          {notice.missing && notice.missing.length > 0 && (
            <ul className="list-disc pl-6 text-[12.5px] text-[#0B2B33] space-y-0.5">
              {notice.missing.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* STEP 1: PROFILE */}
      {step === 1 && (
        <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 sm:p-5 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-[#0B2B33]/[0.06]">
            {photoDataUrl ? (
              <img
                src={photoDataUrl}
                alt={name || 'Doctor preview'}
                className="w-20 h-20 rounded-[20px] object-cover border border-[#0B2B33]/12 shrink-0"
              />
            ) : (
              <div className="w-20 h-20 rounded-[20px] bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]/20 flex items-center justify-center text-[22px] font-bold shrink-0">
                {(name || 'DR').slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="flex flex-col gap-2">
              <p className="text-[14px] font-bold text-[#0B2B33]">Doctor profile photo</p>
              <p className="text-[12.5px] text-[#5B7480]">
                Uploading a photo creates a signed photo-consent entry in the consent log.
              </p>
              <div className="flex flex-wrap gap-2">
                <label className="min-h-[44px] px-4 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]/25 text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>{photoDataUrl ? 'Change photo' : 'Upload photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                {photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setPhotoDataUrl(undefined)}
                    className="min-h-[44px] px-3.5 rounded-[14px] bg-white text-[#5B7480] border border-[#0B2B33]/12 text-[13px] font-semibold cursor-pointer"
                  >
                    Use monogram
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AdminField label="Doctor full name" required>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dr. Ananya Deshmukh"
                className={inputClass}
              />
            </AdminField>

            <AdminField label="Gender" required>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as 'Male' | 'Female')}
                className={selectClass}
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
              </select>
            </AdminField>

            <AdminField label="Patient-facing speciality" required>
              <select
                value={specialty}
                onChange={(e) => handleSpecialtyChange(e.target.value)}
                className={selectClass}
              >
                {SPECIALITY_TAXONOMY.map((sp) => (
                  <option key={sp.id} value={sp.name}>
                    {sp.name} ({sp.clinicalName})
                  </option>
                ))}
              </select>
            </AdminField>

            <AdminField label="Clinical speciality label" required>
              <input
                type="text"
                value={clinicalSpecialty}
                onChange={(e) => setClinicalSpecialty(e.target.value)}
                placeholder="Endocrinology"
                className={inputClass}
              />
            </AdminField>

            <AdminField label="Qualifications / degrees" required>
              <input
                type="text"
                value={degrees}
                onChange={(e) => setDegrees(e.target.value)}
                placeholder="MBBS, MD (General Medicine)"
                className={inputClass}
              />
            </AdminField>

            <AdminField label="Years of experience" required>
              <input
                type="number"
                min={0}
                max={65}
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
                className={`${inputClass} tabular-nums`}
              />
            </AdminField>

            <AdminField label="Languages (comma separated)">
              <input
                type="text"
                value={languagesText}
                onChange={(e) => setLanguagesText(e.target.value)}
                placeholder="English, Hindi, Marathi"
                className={inputClass}
              />
            </AdminField>

            <AdminField label="Conditions seen (comma separated)">
              <input
                type="text"
                value={conditionsText}
                onChange={(e) => setConditionsText(e.target.value)}
                placeholder="Fever, High sugar, Thyroid, Preventive check-up"
                className={inputClass}
              />
            </AdminField>
          </div>

          <AdminField label="Short doctor bio">
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Warm, plain summary of clinical focus and patient care approach..."
              className="w-full px-3.5 py-2.5 rounded-[14px] bg-[#F3F9F9] border border-[#0B2B33]/12 text-[14px] text-[#0B2B33] focus:outline-none focus:border-[#0F5C6B] focus:bg-white"
            />
          </AdminField>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#0B2B33]">
                Education &amp; practice timeline
              </span>
              <button
                type="button"
                onClick={() =>
                  setTimeline((prev) => [...prev, { title: '', institution: '', years: '' }])
                }
                className="min-h-[38px] px-3 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add entry</span>
              </button>
            </div>
            {timeline.map((row, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-7 gap-2 items-center">
                <input
                  type="text"
                  value={row.title}
                  onChange={(e) =>
                    setTimeline((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x))
                    )
                  }
                  placeholder="Role or degree (e.g., MD Internal Medicine)"
                  className={`${inputClass} sm:col-span-3`}
                />
                <input
                  type="text"
                  value={row.institution}
                  onChange={(e) =>
                    setTimeline((prev) =>
                      prev.map((x, i) =>
                        i === idx ? { ...x, institution: e.target.value } : x
                      )
                    )
                  }
                  placeholder="Hospital or college"
                  className={`${inputClass} sm:col-span-2`}
                />
                <input
                  type="text"
                  value={row.years || ''}
                  onChange={(e) =>
                    setTimeline((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, years: e.target.value } : x))
                    )
                  }
                  placeholder="Years (2018-Present)"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() =>
                    setTimeline((prev) =>
                      prev.length > 1 ? prev.filter((_, i) => i !== idx) : [{ title: '', institution: '', years: '' }]
                    )
                  }
                  className="min-h-[44px] px-3 rounded-[12px] bg-[#FDF0F0] text-[#D64545] flex items-center justify-center cursor-pointer"
                  aria-label="Remove timeline entry"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="min-h-[44px] px-5 rounded-[14px] bg-[#0F5C6B] text-white text-[13.5px] font-semibold cursor-pointer"
            >
              Next: Clinic
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: CLINIC */}
      {step === 2 && (
        <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 sm:p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-[16px] font-bold text-[#0B2B33]">Assign clinic</h3>
              <p className="text-[12.5px] text-[#5B7480]">
                Pick an existing clinic or add a new clinic location.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowNewClinic((v) => !v)}
              className="min-h-[44px] px-3.5 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Building2 className="w-4 h-4" />
              <span>{showNewClinic ? 'Choose existing' : 'Create clinic'}</span>
            </button>
          </div>

          {!showNewClinic ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {clinics.map((c) => {
                const selected = clinicId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setClinicId(c.id)}
                    className={`p-4 rounded-[16px] border text-left flex flex-col gap-1 cursor-pointer ${
                      selected
                        ? 'bg-[#EAF7F4] border-[#0F5C6B] text-[#0B2B33]'
                        : 'bg-[#F3F9F9] border-[#0B2B33]/10 text-[#0B2B33]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[14.5px]">{c.name}</span>
                      {selected && <Check className="w-4 h-4 text-[#0F5C6B]" />}
                    </div>
                    <span className="text-[12.5px] text-[#5B7480]">
                      {c.locality} · {c.pincode}
                    </span>
                    <span className="text-[12px] text-[#5B7480]">{c.address}</span>
                    <span className="text-[12px] text-[#0F5C6B] font-medium mt-1">
                      Metro: {c.metro} ({c.walkMinutes} min walk) · {c.hours}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-[16px] bg-[#F3F9F9] border border-[#0B2B33]/10 p-4 flex flex-col gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <AdminField label="Clinic name" required>
                  <input
                    type="text"
                    value={newClinicName}
                    onChange={(e) => setNewClinicName(e.target.value)}
                    placeholder="Srotas Saket Clinic"
                    className={`${inputClass} bg-white`}
                  />
                </AdminField>
                <AdminField label="Locality" required>
                  <input
                    type="text"
                    value={newClinicLocality}
                    onChange={(e) => setNewClinicLocality(e.target.value)}
                    placeholder="Saket"
                    className={`${inputClass} bg-white`}
                  />
                </AdminField>
                <AdminField label="Full street address" required>
                  <input
                    type="text"
                    value={newClinicAddress}
                    onChange={(e) => setNewClinicAddress(e.target.value)}
                    placeholder="J-14, Mandir Marg, Saket, New Delhi"
                    className={`${inputClass} bg-white`}
                  />
                </AdminField>
                <AdminField label="Pincode" required>
                  <input
                    type="text"
                    value={newClinicPincode}
                    onChange={(e) => setNewClinicPincode(e.target.value)}
                    className={`${inputClass} bg-white tabular-nums`}
                  />
                </AdminField>
                <AdminField label="Nearest metro station">
                  <input
                    type="text"
                    value={newClinicMetro}
                    onChange={(e) => setNewClinicMetro(e.target.value)}
                    placeholder="Saket Metro (Gate 2)"
                    className={`${inputClass} bg-white`}
                  />
                </AdminField>
                <AdminField label="Walk minutes from metro">
                  <input
                    type="number"
                    min={1}
                    max={45}
                    value={newClinicWalkMins}
                    onChange={(e) => setNewClinicWalkMins(e.target.value)}
                    className={`${inputClass} bg-white tabular-nums`}
                  />
                </AdminField>
                <AdminField label="Clinic timings">
                  <input
                    type="text"
                    value={newClinicHours}
                    onChange={(e) => setNewClinicHours(e.target.value)}
                    className={`${inputClass} bg-white`}
                  />
                </AdminField>
                <AdminField label="Clinic phone">
                  <input
                    type="text"
                    value={newClinicPhone}
                    onChange={(e) => setNewClinicPhone(e.target.value)}
                    className={`${inputClass} bg-white tabular-nums`}
                  />
                </AdminField>
              </div>
              <AdminField label="Facilities (comma separated)">
                <input
                  type="text"
                  value={newClinicFacilities}
                  onChange={(e) => setNewClinicFacilities(e.target.value)}
                  className={`${inputClass} bg-white`}
                />
              </AdminField>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCreateClinic}
                  className="min-h-[44px] px-4 rounded-[14px] bg-[#0F5C6B] text-white text-[13px] font-semibold cursor-pointer"
                >
                  Save clinic &amp; select
                </button>
              </div>
            </div>
          )}

          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="min-h-[44px] px-4 rounded-[14px] bg-[#F3F9F9] text-[#5B7480] text-[13.5px] font-semibold cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="min-h-[44px] px-5 rounded-[14px] bg-[#0F5C6B] text-white text-[13.5px] font-semibold cursor-pointer"
            >
              Next: Fees &amp; payment
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: FEES & PAYMENT */}
      {step === 3 && (
        <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 sm:p-5 flex flex-col gap-4">
          <h3 className="text-[16px] font-bold text-[#0B2B33]">Consultation fees &amp; payment</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AdminField label="Consultation fee (₹)" required>
              <input
                type="number"
                min={0}
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                className={`${inputClass} tabular-nums`}
              />
            </AdminField>
            <AdminField
              label="Free follow-up window (days)"
              hint="Patients see this follow-up validity on the Fees card and Visit Summary."
            >
              <input
                type="number"
                min={0}
                max={60}
                value={followUpWindowDays}
                onChange={(e) => setFollowUpWindowDays(e.target.value)}
                className={`${inputClass} tabular-nums`}
              />
            </AdminField>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-bold text-[#0B2B33]">
              Accepted payment options *
            </span>
            <div className="flex flex-wrap gap-3">
              <label className="min-h-[44px] px-4 rounded-[14px] bg-[#F3F9F9] border border-[#0B2B33]/12 inline-flex items-center gap-2.5 cursor-pointer text-[13.5px] font-semibold text-[#0B2B33]">
                <input
                  type="checkbox"
                  checked={payOnline}
                  onChange={(e) => setPayOnline(e.target.checked)}
                  className="w-4 h-4 accent-[#0F5C6B]"
                />
                <span>Pay online (UPI / Card / Netbanking)</span>
              </label>
              <label className="min-h-[44px] px-4 rounded-[14px] bg-[#F3F9F9] border border-[#0B2B33]/12 inline-flex items-center gap-2.5 cursor-pointer text-[13.5px] font-semibold text-[#0B2B33]">
                <input
                  type="checkbox"
                  checked={payAtClinic}
                  onChange={(e) => setPayAtClinic(e.target.checked)}
                  className="w-4 h-4 accent-[#0F5C6B]"
                />
                <span>Pay at clinic reception</span>
              </label>
            </div>
          </div>

          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="min-h-[44px] px-4 rounded-[14px] bg-[#F3F9F9] text-[#5B7480] text-[13.5px] font-semibold cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setStep(4)}
              className="min-h-[44px] px-5 rounded-[14px] bg-[#0F5C6B] text-white text-[13.5px] font-semibold cursor-pointer"
            >
              Next: Schedule
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: SCHEDULE */}
      {step === 4 && (
        <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 sm:p-5 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-[16px] font-bold text-[#0B2B33]">Consultation schedule</h3>
              <p className="text-[12.5px] text-[#5B7480]">
                Set slot length and weekly clinic days here, or open the full Schedule Builder for
                breaks, leave dates, and extra sessions.
              </p>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  const saved = persistDoctorDraft();
                  if (saved) onOpenScheduleBuilder(saved.id);
                }}
                className="min-h-[44px] px-4 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]/25 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CalendarClock className="w-4 h-4" />
                <span>Open full Schedule Builder</span>
              </button>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-semibold text-[#0B2B33]">Slot length</span>
            <div className="flex flex-wrap gap-2">
              {([15, 20, 30] as const).map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() =>
                    setWeeklySchedule((prev) => ({ ...prev, slotDurationMin: mins }))
                  }
                  className={`min-h-[44px] px-4 rounded-full text-[13px] font-semibold border cursor-pointer tabular-nums ${
                    weeklySchedule.slotDurationMin === mins
                      ? 'bg-[#0F5C6B] text-white border-[#0F5C6B]'
                      : 'bg-[#F3F9F9] text-[#5B7480] border-[#0B2B33]/12'
                  }`}
                >
                  {mins} minutes
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-semibold text-[#0B2B33]">Active clinic days</span>
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS_ORDERED.map((d) => {
                const active = (weeklySchedule.days[d.key] || []).length > 0;
                return (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => toggleQuickDaySession(d.key)}
                    className={`min-h-[44px] px-4 rounded-full text-[13px] font-semibold border cursor-pointer ${
                      active
                        ? 'bg-[#EAF7F4] text-[#0F5C6B] border-[#0F5C6B]'
                        : 'bg-white text-[#5B7480] border-[#0B2B33]/12'
                    }`}
                  >
                    {d.short} ({(weeklySchedule.days[d.key] || []).length})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="min-h-[44px] px-4 rounded-[14px] bg-[#F3F9F9] text-[#5B7480] text-[13.5px] font-semibold cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                persistDoctorDraft();
                setStep(5);
              }}
              className="min-h-[44px] px-5 rounded-[14px] bg-[#0F5C6B] text-white text-[13.5px] font-semibold cursor-pointer"
            >
              Next: Verification checklist
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: VERIFICATION CHECKLIST & PUBLISH */}
      {step === 5 && (
        <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 sm:p-5 flex flex-col gap-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[16px] font-bold text-[#0B2B33]">
                Verification checklist &amp; publish gate
              </h3>
              <p className="text-[12.5px] text-[#5B7480] mt-0.5">
                Publishing stays blocked until all registration fields, signed consent, and all 6
                checklist items below are checked.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AdminField label="Medical council name" required>
              <input
                type="text"
                value={councilName}
                onChange={(e) => setCouncilName(e.target.value)}
                placeholder="Delhi Medical Council / NMC"
                className={inputClass}
              />
            </AdminField>

            <AdminField label="Registration number" required>
              <input
                type="text"
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value)}
                placeholder="DMC-48219"
                className={`${inputClass} tabular-nums`}
              />
            </AdminField>

            <AdminField label="Registration date checked" required>
              <input
                type="date"
                value={dateChecked}
                onChange={(e) => setDateChecked(e.target.value)}
                className={inputClass}
              />
            </AdminField>

            <AdminField label="Profile reviewed-on date (shown publicly once verified)" required>
              <input
                type="date"
                value={reviewedOnDate}
                onChange={(e) => setReviewedOnDate(e.target.value)}
                className={inputClass}
              />
            </AdminField>
          </div>

          {/* Signed consent upload / filename */}
          <div className="rounded-[16px] bg-[#F3F9F9] border border-[#0B2B33]/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-col gap-1 flex-1">
              <span className="text-[13px] font-bold text-[#0B2B33] flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-[#0F5C6B]" />
                <span>Signed clinician agreement / consent *</span>
              </span>
              <input
                type="text"
                value={signedConsentFileName}
                onChange={(e) => setSignedConsentFileName(e.target.value)}
                placeholder="Upload file or enter signed consent filename (e.g., Consent_DrDeshmukh.pdf)"
                className={`${inputClass} bg-white mt-1`}
              />
            </div>
            <label className="min-h-[44px] px-4 rounded-[14px] bg-white text-[#0F5C6B] border border-[#0F5C6B]/30 text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0">
              <Upload className="w-4 h-4" />
              <span>Attach PDF / image</span>
              <input
                type="file"
                accept=".pdf,image/*"
                onChange={handleConsentUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* 6 mandatory checkboxes */}
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-bold text-[#0B2B33]">
              Mandatory verification checks ({Object.values(checklist).filter(Boolean).length}/6)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(
                [
                  {
                    key: 'councilAndRegEntered',
                    label: 'Medical council & registration number verified',
                  },
                  {
                    key: 'registrationDateChecked',
                    label: 'Council registry check date recorded',
                  },
                  {
                    key: 'identityChecked',
                    label: 'Government photo ID & degree certificates checked',
                  },
                  {
                    key: 'signedConsentAttached',
                    label: 'Signed onboarding consent form attached',
                  },
                  {
                    key: 'photoConsentRecorded',
                    label: 'Profile photo / display consent recorded',
                  },
                  {
                    key: 'profileReviewedChecked',
                    label: 'Clinic timings, fees & profile reviewed on date',
                  },
                ] as const
              ).map((item) => {
                const checked = checklist[item.key];
                return (
                  <label
                    key={item.key}
                    className={`min-h-[48px] px-3.5 py-2.5 rounded-[14px] border flex items-center gap-3 cursor-pointer text-[13px] font-medium ${
                      checked
                        ? 'bg-[#EAF7F4] border-[#0F5C6B]/40 text-[#0B2B33]'
                        : 'bg-[#F3F9F9] border-[#0B2B33]/10 text-[#5B7480]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setChecklist((prev) => ({
                          ...prev,
                          [item.key]: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 accent-[#0F5C6B] shrink-0"
                    />
                    <span>{item.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Blocker status banner */}
          {!livePreviewCheck.ok ? (
            <div className="rounded-[16px] bg-[#FEF6E8] border border-[#A86A0A]/30 p-4 flex flex-col gap-1.5">
              <p className="text-[13.5px] font-bold text-[#A86A0A] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  Publish blocked — {livePreviewCheck.missing.length} requirement
                  {livePreviewCheck.missing.length > 1 ? 's' : ''} remaining
                </span>
              </p>
              <ul className="list-disc pl-6 text-[12.5px] text-[#0B2B33] space-y-0.5">
                {livePreviewCheck.missing.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="rounded-[16px] bg-[#EAF7F4] border border-[#1E9E6A]/35 p-4 flex items-center gap-2.5 text-[13.5px] font-semibold text-[#1E9E6A]">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>All checks complete — ready to publish with public verification badge.</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep(4)}
              className="min-h-[44px] px-4 rounded-[14px] bg-[#F3F9F9] text-[#5B7480] text-[13.5px] font-semibold cursor-pointer"
            >
              Back
            </button>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleSaveDraft}
                className="min-h-[44px] px-4 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]/25 text-[13.5px] font-semibold cursor-pointer"
              >
                Save without publishing
              </button>
              <button
                type="button"
                disabled={!livePreviewCheck.ok}
                onClick={handlePublish}
                className={`min-h-[44px] px-5 rounded-[14px] text-[13.5px] font-semibold inline-flex items-center gap-2 ${
                  livePreviewCheck.ok
                    ? 'bg-[#0F5C6B] text-white cursor-pointer hover:bg-[#0c4a56]'
                    : 'bg-[#F3F9F9] text-[#788F99] border border-[#0B2B33]/12 cursor-not-allowed'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Verify &amp; publish doctor</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
