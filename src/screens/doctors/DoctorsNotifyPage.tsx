import React, { useState } from 'react';
import { ArrowLeft, BellRing, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import {
  saveDoctorWaitlistEntry,
  SPECIALITY_TAXONOMY,
} from '../../data/doctorsDiscovery';
import { ConcernChip, DoctorPageShell, ImageSlot } from '../../components/doctors';

export interface DoctorsNotifyPageProps {
  initialTopic?: 'more_clinics' | 'specialty';
}

export const DoctorsNotifyPage: React.FC<DoctorsNotifyPageProps> = ({
  initialTopic = 'more_clinics',
}) => {
  const { language, strings, selectedPincode, doctorFilterState, popNav } = useApp();
  const docCopy = strings.doctorsSection || ({} as any);

  const [topic, setTopic] = useState<'more_clinics' | 'specialty'>(initialTopic);
  const [pincode, setPincode] = useState(selectedPincode || '110016');
  const [mobile, setMobile] = useState('');
  const [specialty, setSpecialty] = useState(
    doctorFilterState.specialty !== 'All' ? doctorFilterState.specialty : ''
  );
  const [touched, setTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validPincode = /^\d{6}$/.test(pincode.trim());
  const validMobile = /^\d{10}$/.test(mobile.trim());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!validPincode || !validMobile) return;
    saveDoctorWaitlistEntry({
      pincode: pincode.trim(),
      mobile: mobile.trim(),
      topic,
      specialty: specialty || undefined,
    });
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] pb-24">
      <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-3 flex items-center gap-3">
        <button
          type="button"
          onClick={popNav}
          aria-label="Back"
          className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/10 flex items-center justify-center text-[#0B2B33] shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="doc-title text-[#0B2B33]">
          {docCopy.notifyPageTitle || 'Notify me'}
        </h1>
      </header>

      <DoctorPageShell skeletonMode="wizard" language={language}>
        {submitted ? (
          <div className="px-4 py-10 flex flex-col items-center text-center gap-4">
            <div className="w-20 h-20 rounded-[20px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div className="max-w-[300px]">
              <h2 className="doc-title text-[#0B2B33]">
                {docCopy.notifyConfirmedTitle || 'Preference saved'}
              </h2>
              <p className="doc-body text-[#5B7480] mt-1.5">
                {(
                  docCopy.notifyConfirmedSub ||
                  'Saved for {pincode}. No spam, only clinic updates.'
                ).replace('{pincode}', pincode)}
              </p>
            </div>
            <button
              type="button"
              onClick={popNav}
              className="min-h-[48px] px-6 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[14px] font-semibold cursor-pointer"
            >
              {docCopy.emergencyGoBack || 'Go back'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="px-4 py-5 flex flex-col gap-5">
            <div className="rounded-[20px] p-4 bg-white doc-card-surface flex items-center gap-4">
              <div className="w-20 shrink-0">
                <ImageSlot slot="hero_clinic" ratio="4:3" rounded="md" className="w-full" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="doc-card-title text-[#0B2B33]">
                  {docCopy.notifyHeroTitle || 'Get alerts for new clinic slots'}
                </h2>
                <p className="doc-small text-[#5B7480] mt-1">
                  {docCopy.notifyHeroSub ||
                    'Share your pincode once for nearby updates.'}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="doc-small text-[#0B2B33] font-semibold">
                {docCopy.notifyTopicLabel || 'Update preferences'}
              </label>
              <div className="flex flex-wrap gap-2">
                <ConcernChip
                  label={docCopy.notifyTopicClinics || 'New clinics near my pincode'}
                  selected={topic === 'more_clinics'}
                  onClick={() => setTopic('more_clinics')}
                />
                <ConcernChip
                  label={docCopy.notifyTopicSpecialty || 'More specialist slots'}
                  selected={topic === 'specialty'}
                  onClick={() => setTopic('specialty')}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="notify-pincode" className="doc-small text-[#0B2B33] font-semibold">
                {docCopy.notifyPincodeLabel || 'Pincode'}
              </label>
              <input
                id="notify-pincode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="110016"
                className="h-[52px] px-4 rounded-[16px] bg-white border border-[#0B2B33]/12 text-[15px] text-[#0B2B33] tabular-nums outline-none focus:border-[#0F5C6B]"
              />
              {touched && !validPincode && (
                <p className="doc-small text-[#D64545]">
                  {language === 'hi' ? '6 अंकों का पिनकोड दर्ज करें' : 'Enter a 6-digit pincode'}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="notify-mobile" className="doc-small text-[#0B2B33] font-semibold">
                {docCopy.notifyMobileLabel || 'Mobile number'}
              </label>
              <input
                id="notify-mobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                placeholder="9876543210"
                className="h-[52px] px-4 rounded-[16px] bg-white border border-[#0B2B33]/12 text-[15px] text-[#0B2B33] tabular-nums outline-none focus:border-[#0F5C6B]"
              />
              {touched && !validMobile && (
                <p className="doc-small text-[#D64545]">
                  {language === 'hi'
                    ? '10 अंकों का मोबाइल नंबर दर्ज करें'
                    : 'Enter a 10-digit mobile number'}
                </p>
              )}
            </div>

            {topic === 'specialty' && (
              <div className="flex flex-col gap-2">
                <span className="doc-small text-[#0B2B33] font-semibold">
                  {docCopy.notifySpecialtyLabel || 'Speciality (optional)'}
                </span>
                <div className="flex flex-wrap gap-2">
                  {SPECIALITY_TAXONOMY.map((spec) => (
                    <ConcernChip
                      key={spec.id}
                      label={language === 'hi' ? spec.nameHi : spec.name}
                      selected={specialty === spec.name}
                      onClick={() =>
                        setSpecialty((prev) => (prev === spec.name ? '' : spec.name))
                      }
                    />
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              className={`w-full min-h-[52px] rounded-full text-[15px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer ${
                validPincode && validMobile
                  ? 'bg-[#0F5C6B] text-[#FFFFFF]'
                  : 'bg-[#EAF7F4] text-[#0F5C6B]'
              }`}
            >
              <BellRing className="w-4 h-4" />
              <span>{docCopy.notifySubmitBtn || 'Save alert preference'}</span>
            </button>
          </form>
        )}
      </DoctorPageShell>
    </div>
  );
};

export default DoctorsNotifyPage;
