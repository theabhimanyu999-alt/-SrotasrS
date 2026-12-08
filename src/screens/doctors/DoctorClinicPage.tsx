import React from 'react';
import {
  Accessibility,
  ArrowLeft,
  Car,
  ExternalLink,
  FlaskConical,
  MapPin,
  Pill,
  ShieldCheck,
  Snowflake,
  Train,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import {
  getPublishedDoctorProfiles,
  getDoctorClinics,
  getDoctorNextAvailable,
} from '../../data/doctorsDiscovery';
import { DoctorPageShell, DoctorRow, ImageSlot } from '../../components/doctors';

export interface DoctorClinicPageProps {
  clinicId: string;
  doctorId?: string;
}

const FACILITY_ICONS: Record<string, React.ReactNode> = {
  Parking: <Car className="w-3.5 h-3.5" />,
  'Wheelchair access': <Accessibility className="w-3.5 h-3.5" />,
  'Lab on site': <FlaskConical className="w-3.5 h-3.5" />,
  Pharmacy: <Pill className="w-3.5 h-3.5" />,
  'Women-friendly': <ShieldCheck className="w-3.5 h-3.5" />,
  'AC waiting': <Snowflake className="w-3.5 h-3.5" />,
};

export const DoctorClinicPage: React.FC<DoctorClinicPageProps> = ({ clinicId }) => {
  const {
    language,
    strings,
    selectedPincode,
    savedAddresses,
    popNav,
    pushNav,
    resetNav,
    setActiveTab,
  } = useApp();
  const docCopy = strings.doctorsSection || ({} as any);

  const clinic = getDoctorClinics().find((c) => c.id === clinicId);
  const clinicDoctors = getPublishedDoctorProfiles().filter((d) => d.clinicId === clinicId);

  const handleBackToDoctors = () => {
    resetNav();
    setActiveTab('doctors');
  };

  if (!clinic) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
        <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-2.5 flex items-center gap-3">
          <button
            type="button"
            onClick={popNav}
            aria-label={language === 'hi' ? 'वापस' : 'Back'}
            className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/[0.08] flex items-center justify-center text-[#0B2B33] cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="doc-title text-[19px] leading-[24px] text-[#0B2B33]">
            {docCopy.clinicTitle || 'Clinic'}
          </h1>
        </header>
        <DoctorPageShell
          language={language}
          empty={{
            slot: 'empty_no_doctors',
            title: docCopy.noDoctorsTitle || 'Clinic details unavailable.',
            subtitle: docCopy.errorSub || 'Please try again or return to Doctors.',
            primaryLabel: docCopy.goToDoctorsBtn || 'Go to Doctors',
            onPrimary: handleBackToDoctors,
          }}
        >
          <div />
        </DoctorPageShell>
      </div>
    );
  }

  const mapsUrl = `https://maps.google.com/?q=${encodeURIComponent(
    `${clinic.name}, ${clinic.address}`
  )}`;

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
      <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-2.5 flex items-center gap-3">
        <button
          type="button"
          onClick={popNav}
          aria-label={language === 'hi' ? 'वापस' : 'Back'}
          className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/[0.08] flex items-center justify-center text-[#0B2B33] cursor-pointer shrink-0 active:scale-[0.95]"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h1 className="doc-title text-[19px] leading-[24px] text-[#0B2B33]">
            {clinic.name}
          </h1>
          <p className="doc-small text-[#5B7480]">{clinic.locality}</p>
        </div>
      </header>

      <DoctorPageShell language={language} onGoToDoctors={handleBackToDoctors}>
        <div className="px-4 pt-4 flex flex-col gap-4">
          {/* Map card + address + metro */}
          <section className="rounded-[20px] bg-white doc-card-surface overflow-hidden flex flex-col">
            <div className="relative w-full h-[156px] bg-[#EAF7F4] border-b border-[#0B2B33]/[0.06]">
              <ImageSlot
                slot="map_card"
                ratio="4:3"
                rounded="none"
                className="w-full h-full"
                alt={clinic.name}
              />
              <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-white text-[#0B2B33] doc-small font-semibold border border-[#0B2B33]/[0.08]">
                {clinic.locality}
              </span>
            </div>

            <div className="p-4 flex flex-col gap-3">
              <div>
                <h2 className="doc-card-title text-[#0B2B33]">{clinic.name}</h2>
                <p className="doc-body text-[#5B7480] mt-1 flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#0F5C6B] shrink-0 mt-0.5" />
                  <span>{clinic.address}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-[13px]">
                <span className="inline-flex items-center gap-1.5 text-[#0F5C6B] font-semibold">
                  <Train className="w-4 h-4 shrink-0" />
                  <span>
                    {clinic.metro} Metro ·{' '}
                    {language === 'hi'
                      ? `${clinic.walkMinutes} मिनट पैदल`
                      : `${clinic.walkMinutes} min walk`}
                  </span>
                </span>
              </div>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] px-4 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[14px] font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.99]"
              >
                <span>{docCopy.directionsBtn || 'Directions'}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </section>

          {/* Facilities */}
          {clinic.facilities.length > 0 && (
            <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
              <h2 className="doc-section text-[#0B2B33]">
                {docCopy.facilitiesTitle || 'Facilities'}
              </h2>
              <div className="flex flex-wrap gap-2">
                {clinic.facilities.map((fac) => (
                  <span
                    key={fac}
                    className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] doc-small font-semibold inline-flex items-center gap-1.5"
                  >
                    <span>{FACILITY_ICONS[fac] || null}</span>
                    <span>{fac}</span>
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Doctors practising at this clinic */}
          {clinicDoctors.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="doc-section text-[#0B2B33] px-0.5">
                {docCopy.doctorsHereTitle || 'Doctors at this clinic'}
              </h2>
              <div className="flex flex-col gap-3">
                {clinicDoctors.map((doc) => (
                  <DoctorRow
                    key={doc.id}
                    doctor={doc}
                    nextSlot={getDoctorNextAvailable(doc.id)}
                    clinics={[clinic]}
                    userPincode={selectedPincode}
                    savedAddresses={savedAddresses}
                    language={language}
                    onOpenProfile={() => pushNav({ type: 'doctorProfile', id: doc.id })}
                    onNotify={() =>
                      pushNav({ type: 'doctorsNotifyMe', initialTopic: 'specialty' })
                    }
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </DoctorPageShell>
    </div>
  );
};

export default DoctorClinicPage;
