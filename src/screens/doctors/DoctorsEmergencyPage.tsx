import React from 'react';
import { ArrowLeft, HeartHandshake, MapPin, Phone } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { SROTAS_CONFIG } from '../../config/features';
import { contactConfig } from '../../config/contact';
import { RED_FLAG_WARNINGS } from '../../data/doctorsDiscovery';
import { srotasServices } from '../../services';
import { DoctorPageShell, ImageSlot } from '../../components/doctors';

export interface DoctorsEmergencyPageProps {
  mode?: 'emergency' | 'helpline';
}

export const DoctorsEmergencyPage: React.FC<DoctorsEmergencyPageProps> = ({
  mode = 'emergency',
}) => {
  const { language, strings, popNav, resetNav, setActiveTab } = useApp();
  const docCopy = strings.doctorsSection || ({} as any);
  const helplines = SROTAS_CONFIG.decisions.helplines;
  const liveHelpline =
    srotasServices.admin.getSettings().helplineNumber || helplines.teleManas;
  const advisorPhone = contactConfig.phone.replace(/[^0-9+]/g, '');

  const isHelpline = mode === 'helpline';

  const handleGoToDoctors = () => {
    resetNav();
    setActiveTab('doctors');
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
          {isHelpline
            ? docCopy.helplinePageTitle || 'You are not alone'
            : docCopy.emergencyPageTitle || 'Urgent help'}
        </h1>
      </header>

      <DoctorPageShell skeletonMode="wizard" language={language}>
        <div className="px-4 py-5 flex flex-col gap-5">
          {isHelpline ? (
            <div className="rounded-[20px] p-5 bg-white doc-card-surface border border-[#0F5C6B]/30 flex flex-col gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-[16px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                  <HeartHandshake className="w-7 h-7" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="doc-title text-[#0B2B33]">
                    {docCopy.helplineHeadline || 'Talk to someone trained to help right now'}
                  </h2>
                </div>
              </div>

              <p className="doc-body text-[#5B7480]">
                {docCopy.helplineSub ||
                  'Free, confidential mental health support is available 24 hours a day across India.'}
              </p>

              <a
                href={`tel:${liveHelpline}`}
                className="w-full min-h-[52px] rounded-full bg-[#D64545] text-[#FFFFFF] text-[15px] font-bold inline-flex items-center justify-center gap-2"
              >
                <Phone className="w-5 h-5" />
                <span>
                  {(docCopy.helplineCallTeleManas || 'Call Tele-MANAS {number}').replace(
                    '{number}',
                    liveHelpline
                  )}
                </span>
              </a>

              <a
                href={`tel:${advisorPhone}`}
                className="w-full min-h-[48px] rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[14px] font-semibold inline-flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4 text-[#0F5C6B]" />
                <span>{docCopy.helplineCallAdvisor || 'Call an advisor'}</span>
              </a>

              <p className="doc-small text-[#5B7480] text-center">
                {(
                  docCopy.helplineAdvisorHours ||
                  'Srotas health advisors are available {hours}'
                ).replace(
                  '{hours}',
                  language === 'hi' ? helplines.advisorHoursHi : helplines.advisorHours
                )}
              </p>
            </div>
          ) : (
            <>
              <div className="rounded-[20px] p-5 bg-white doc-card-surface border border-[#A86A0A]/40 flex flex-col gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-20 shrink-0">
                    <ImageSlot
                      slot="emergency_calm"
                      ratio="4:3"
                      rounded="md"
                      className="w-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="doc-title text-[#0B2B33]">
                      {docCopy.emergencyHeadline || 'Seek emergency care right away'}
                    </h2>
                  </div>
                </div>

                <p className="doc-body text-[#5B7480]">
                  {docCopy.emergencySub ||
                    'Symptoms such as chest pain, trouble breathing, sudden weakness, or heavy bleeding need immediate hospital attention.'}
                </p>

                <a
                  href={`tel:${helplines.emergencyNumber}`}
                  className="w-full min-h-[52px] rounded-full bg-[#D64545] text-[#FFFFFF] text-[16px] font-bold inline-flex items-center justify-center gap-2"
                >
                  <Phone className="w-5 h-5" />
                  <span>{docCopy.emergencyCall112 || `Call ${helplines.emergencyNumber}`}</span>
                </a>

                <a
                  href="https://www.google.com/maps/search/hospital+emergency+near+me"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[48px] rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[14px] font-semibold inline-flex items-center justify-center gap-2"
                >
                  <MapPin className="w-4 h-4 text-[#0F5C6B]" />
                  <span>{docCopy.emergencyNearestHospital || 'Find nearest hospital'}</span>
                </a>
              </div>

              <div className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-2.5">
                <h3 className="doc-card-title text-[#0B2B33]">
                  {language === 'hi'
                    ? 'अस्पताल में तुरंत जाँच की आवश्यकता वाले संकेत' // needs translator review
                    : 'Signs that need urgent hospital care'}
                </h3>
                <ul className="flex flex-col gap-2">
                  {RED_FLAG_WARNINGS.filter((w) => !w.isHelpline).map((flag) => (
                    <li
                      key={flag.id}
                      className="doc-small text-[#0B2B33] flex items-start gap-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D64545] mt-2 shrink-0" />
                      <span>{language === 'hi' ? flag.labelHi : flag.labelEn}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={popNav}
              className="flex-1 min-h-[48px] rounded-full bg-white border border-[#0B2B33]/12 text-[#0B2B33] text-[14px] font-semibold cursor-pointer"
            >
              {docCopy.emergencyGoBack || 'Go back'}
            </button>
            <button
              type="button"
              onClick={handleGoToDoctors}
              className="flex-1 min-h-[48px] rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[14px] font-semibold cursor-pointer"
            >
              {docCopy.emergencyDoctorsHome || 'Go to Doctors'}
            </button>
          </div>
        </div>
      </DoctorPageShell>
    </div>
  );
};

export default DoctorsEmergencyPage;
