import React, { useMemo, useState } from 'react';
import { MapPin, Mic, Phone, Search } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { initialRecords } from '../../data/recordsData';
import { contactConfig } from '../../config/contact';
import { srotasServices } from '../../services';
import {
  buildMemberReports,
  DEFAULT_DOCTOR_FILTERS,
  DOCTOR_REASONS,
  getDoctorClinics,
  getDoctorNextAvailable,
  getPublishedDoctorProfiles,
  getRecentlyViewedDoctorIds,
  getSpecialityMeta,
  HERO_SEASONAL_LINE,
  HOME_SPECIALITY_ORDER,
  POPULAR_CONCERNS,
  resolveForYouPersonalisation,
  stripReportTitlePrefix,
} from '../../data/doctorsDiscovery';
import {
  ConcernCard,
  DoctorCard,
  DoctorPageShell,
  FamilyRow,
  ForYouCard,
  HeroBanner,
  ImageSlot,
  ReasonCard,
  SectionHeader,
  SpecialityTile,
} from '../../components/doctors';
import type { FamilyRowMember } from '../../components/doctors/FamilyRow';
import type { DoctorProfile, DoctorSlot } from '../../services/types';

export interface DoctorsHomePageProps {
  onBack?: () => void;
  isRootTab?: boolean;
}

const DRAFT_EXPIRY_MS = 24 * 60 * 60 * 1000;

export const DoctorsHomePage: React.FC<DoctorsHomePageProps> = () => {
  const {
    language,
    strings,
    selectedPincode,
    appointments,
    uploadedRecords,
    activePatient,
    setActivePatient,
    user,
    familyMembers,
    doctorBookingDraft,
    openUploadReport,
    pushNav,
    updateDoctorFilterState,
    setDoctorSortOption,
  } = useApp();

  const docCopy = strings.doctorsSection || ({} as any);
  const allDoctors = getPublishedDoctorProfiles();

  const householdMembers: FamilyRowMember[] = useMemo(() => {
    const primaryName = user?.name || 'Rahul Sharma';
    const items: FamilyRowMember[] = [
      { key: primaryName, name: primaryName, relation: 'Self' },
    ];
    for (const fm of familyMembers || []) {
      if (fm?.name && !items.some((i) => i.name.toLowerCase() === fm.name.toLowerCase())) {
        items.push({ key: fm.name, name: fm.name, relation: fm.relation });
      }
    }
    return items;
  }, [user?.name, familyMembers]);

  const [selectedMemberKey, setSelectedMemberKey] = useState<string>(
    activePatient || user?.name || 'Rahul Sharma'
  );

  const memberReports = useMemo(
    () =>
      buildMemberReports({
        memberName: selectedMemberKey,
        allRecords: initialRecords.filter((r) => r.type === 'report' && r.status === 'ready'),
        uploadedRecords: uploadedRecords || [],
        appointments: appointments || [],
      }),
    [selectedMemberKey, uploadedRecords, appointments]
  );

  const personalisation = useMemo(
    () => resolveForYouPersonalisation(memberReports),
    [memberReports]
  );

  // Resume booking card (ONLY when a saved draft < 24h exists and doctor is still published)
  const resumeDraftDoctor = useMemo(() => {
    if (!doctorBookingDraft?.doctorId) return null;
    if (doctorBookingDraft.updatedAt) {
      const ts = Date.parse(doctorBookingDraft.updatedAt);
      if (Number.isFinite(ts) && Date.now() - ts > DRAFT_EXPIRY_MS) {
        return null;
      }
    }
    return allDoctors.find((d) => d.id === doctorBookingDraft.doctorId) || null;
  }, [doctorBookingDraft, allDoctors]);

  // Available today carousel: deduplicated doctors with real today slots from SlotEngine
  const availableTodayItems = useMemo(() => {
    const todayISO = new Date().toISOString().slice(0, 10);
    const seenIds = new Set<string>();
    const items: Array<{ doctor: DoctorProfile; nextSlot: DoctorSlot }> = [];

    for (const doc of allDoctors) {
      if (seenIds.has(doc.id)) continue;
      const next = getDoctorNextAvailable(doc.id);
      if (next && next.dateISO === todayISO) {
        seenIds.add(doc.id);
        items.push({ doctor: doc, nextSlot: next });
      }
    }

    items.sort((a, b) => a.nextSlot.startTime.localeCompare(b.nextSlot.startTime));
    return items.slice(0, 8);
  }, [allDoctors]);

  // Recently viewed (returning users only, max 4 for active member, hidden when none)
  const recentlyViewedDoctors = useMemo(() => {
    const ids = getRecentlyViewedDoctorIds(selectedMemberKey);
    const byId = new Map(allDoctors.map((d) => [d.id, d]));
    return ids
      .map((id) => byId.get(id))
      .filter((d): d is DoctorProfile => Boolean(d))
      .slice(0, 4);
  }, [selectedMemberKey, allDoctors]);

  // How it works (only when active member has 0 past and 0 upcoming visits)
  const memberHasAnyVisit = useMemo(() => {
    void appointments;
    const target = selectedMemberKey.trim().toLowerCase();
    return srotasServices.repositories.appointments
      .getAll()
      .some(
        (a) =>
          (a.patientName || '').trim().toLowerCase() === target &&
          a.lifecycleState !== 'cancelled'
      );
  }, [appointments, selectedMemberKey]);

  const homeSpecialities = useMemo(
    () => HOME_SPECIALITY_ORDER.map((name) => getSpecialityMeta(name)),
    []
  );

  const locationLabel = useMemo(() => {
    const clinic = getDoctorClinics().find((c) => c.pincode === selectedPincode);
    if (clinic?.locality) return clinic.locality;
    return selectedPincode || (language === 'hi' ? 'दक्षिण दिल्ली' : 'South Delhi');
  }, [selectedPincode, language]);

  const rawAdvisorPhone = contactConfig.phone.replace(/[^0-9+]/g, '');

  const openListWithSpecialty = (specialty: string, concern?: string) => {
    updateDoctorFilterState({
      ...DEFAULT_DOCTOR_FILTERS,
      specialty,
    });
    setDoctorSortOption('fit');
    pushNav({
      type: 'doctorsList',
      initialSpecialty: specialty,
      initialConcern: concern,
    });
  };

  const openAvailableTodayList = () => {
    updateDoctorFilterState({
      ...DEFAULT_DOCTOR_FILTERS,
      availability: 'today',
    });
    setDoctorSortOption('earliest');
    pushNav({ type: 'doctorsList' });
  };

  const renderForYouSection = () => {
    if (personalisation.kind === 'unreviewed_report') {
      const rep = personalisation.report;
      const cleanTitle = stripReportTitlePrefix(rep.title) || rep.title;
      const titleText = (docCopy.forYouReadyTitle || 'Your {title} is ready').replace(
        '{title}',
        cleanTitle
      );
      const subText =
        docCopy.forYouReadySub || 'Have a doctor review your results';

      return (
        <section className="flex flex-col gap-2.5">
          <SectionHeader title={docCopy.forYouTitle || 'For you'} />
          <ForYouCard
            variant="report"
            title={titleText}
            subtitle={subText}
            primaryLabel={docCopy.forYouFindDoctorBtn || 'Consult a doctor'}
            onPrimary={() =>
              pushNav({
                type: 'doctorReportConsult',
                initialReportId: rep.id,
              })
            }
          />
        </section>
      );
    }

    if (personalisation.kind === 'no_reports') {
      return (
        <section className="flex flex-col gap-2.5">
          <SectionHeader title={docCopy.forYouTitle || 'For you'} />
          <ForYouCard
            variant="upload"
            title={docCopy.forYouNoReportTitle || 'Test first, then consult'}
            subtitle={
              docCopy.forYouNoReportSub ||
              'Book a blood test at home, then review it with a doctor'
            }
            primaryLabel={docCopy.forYouBookTestBtn || 'Book a test'}
            onPrimary={() => pushNav({ type: 'tileLanding', tileId: 'blood' })}
            secondaryLabel={docCopy.forYouUploadBtn || 'Upload a report'}
            onSecondary={openUploadReport}
          />
        </section>
      );
    }

    return null;
  };

  const seasonalLine = HERO_SEASONAL_LINE.enabled
    ? language === 'hi'
      ? HERO_SEASONAL_LINE.textHi
      : HERO_SEASONAL_LINE.textEn
    : undefined;

  const heroBenefits =
    Array.isArray(docCopy.heroBenefits) && docCopy.heroBenefits.length >= 3
      ? [
          { key: 'verified' as const, label: docCopy.heroBenefits[0] },
          { key: 'reschedule' as const, label: docCopy.heroBenefits[1] },
          { key: 'pay' as const, label: docCopy.heroBenefits[2] },
        ]
      : undefined;

  const heroHeadlineNode =
    language !== 'hi' ? (
      <>
        {docCopy.heroHeadlinePrefix ?? 'Not sure '}
        <span className="doc-hero-accent">
          {docCopy.heroHeadlineAccent || 'whom'}
        </span>
        {docCopy.heroHeadlineSuffix ?? ' to see?'}
      </>
    ) : (
      docCopy.heroTitle || 'समझ नहीं आ रहा किस डॉक्टर से मिलें?'
    );

  const howItWorksSteps: string[] =
    Array.isArray(docCopy.howItWorksSteps) && docCopy.howItWorksSteps.length >= 3
      ? docCopy.howItWorksSteps
      : ['Choose your concern', 'Select doctor and time', 'Visit and follow up'];

  return (
    <div className="min-h-screen bg-[#F3F9F9]">
      {/* 1. Header: title "Doctors", location chip + 52 px search pill + mic */}
      <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 pt-2.5 pb-2.5 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <h1 className="doc-title text-[#0B2B33]">{docCopy.pageTitle || 'Doctors'}</h1>

          <button
            type="button"
            onClick={() => pushNav({ type: 'locationPage' })}
            className="min-h-[44px] px-3 rounded-full bg-white border border-[#0B2B33]/12 inline-flex items-center gap-1.5 text-[#0F5C6B] text-[13px] font-semibold cursor-pointer active:scale-[0.98]"
          >
            <MapPin className="w-4 h-4 shrink-0 text-[#0F5C6B]" />
            <span>{locationLabel}</span>
          </button>
        </div>

        <div className="min-h-[52px] pl-4 pr-1.5 py-1.5 rounded-full bg-white border border-[#0B2B33]/10 flex items-center gap-2.5 shadow-2xs">
          <button
            type="button"
            onClick={() => pushNav({ type: 'doctorsSearch' })}
            className="flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer"
          >
            <Search className="w-4 h-4 text-[#0F5C6B] shrink-0" />
            <span className="doc-body text-[#788F99]">
              {docCopy.searchPlaceholder || 'Search doctors, symptoms'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => pushNav({ type: 'doctorsSearch' })}
            aria-label={language === 'hi' ? 'वॉइस खोज' : 'Voice search'}
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#0F5C6B] hover:bg-[#EAF7F4] shrink-0 cursor-pointer"
          >
            <Mic className="w-4 h-4" />
          </button>
        </div>
      </header>

      <DoctorPageShell skeletonMode="home" language={language}>
        <div className="px-4 pt-3 flex flex-col gap-5 pb-28">
          {/* 2. HeroBanner */}
          <HeroBanner
            eyebrow={
              docCopy.heroEyebrow ||
              (language === 'hi' ? 'साउथ दिल्ली क्लिनिक्स' : 'SOUTH DELHI CLINICS')
            }
            headline={docCopy.heroTitle || 'Not sure whom to see?'}
            headlineNode={heroHeadlineNode}
            subtitle={
              docCopy.heroSubtitle ||
              'Tell us your concern. We match you with the right specialist.'
            }
            ctaLabel={docCopy.heroCta || 'Find my doctor'}
            seasonalLine={seasonalLine}
            benefits={heroBenefits}
            language={language}
            onCtaClick={() => pushNav({ type: 'doctorMatch' })}
          />

          {/* 3. Resume booking card (only with a saved draft < 24h) */}
          {resumeDraftDoctor && doctorBookingDraft && (
            <section className="rounded-[20px] p-4 bg-white doc-card-surface flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h2 className="doc-card-title text-[#0B2B33]">
                  {docCopy.resumeBookingTitle || 'Continue your booking'}
                </h2>
                <p className="doc-small text-[#5B7480] mt-0.5">
                  {resumeDraftDoctor.name},{' '}
                  {language === 'hi'
                    ? getSpecialityMeta(resumeDraftDoctor.specialty).nameHi
                    : getSpecialityMeta(resumeDraftDoctor.specialty).name}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  pushNav({
                    type: 'doctorBooking',
                    doctorId: resumeDraftDoctor.id,
                    step: doctorBookingDraft.step || 1,
                  })
                }
                className="min-h-[44px] px-4 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13.5px] font-semibold shrink-0 cursor-pointer active:scale-[0.98]"
              >
                {docCopy.resumeBookingCta || 'Resume'}
              </button>
            </section>
          )}

          {/* 4. For you */}
          {renderForYouSection()}

          {/* 5. Reason for consultation */}
          <section className="flex flex-col gap-2.5" aria-label="Reason for consultation">
            <SectionHeader
              title={docCopy.reasonsTitle || 'Reason for consultation'}
              subtitle={docCopy.reasonsSub || 'Select what best describes your need'}
            />
            <div className="grid grid-cols-2 gap-2.5">
              {DOCTOR_REASONS.map((reason) => {
                const title = language === 'hi' ? reason.titleHi : reason.titleEn;
                const subtitle = language === 'hi' ? reason.subtitleHi : reason.subtitleEn;
                return (
                  <ReasonCard
                    key={reason.id}
                    slotName={reason.slotName}
                    title={title}
                    subtitle={subtitle}
                    onClick={() => {
                      if (reason.action === 'concerns') {
                        pushNav({
                          type: 'doctorConcerns',
                          reasonId: reason.id,
                          title,
                        });
                      } else if (reason.action === 'checkups') {
                        pushNav({ type: 'doctorCheckups' });
                      } else if (reason.action === 'reportConsult') {
                        pushNav({ type: 'doctorReportConsult' });
                      } else {
                        pushNav({ type: 'doctorMatch' });
                      }
                    }}
                  />
                );
              })}
            </div>
          </section>

          {/* 6. Consult by speciality */}
          <section className="flex flex-col gap-3">
            <SectionHeader
              title={docCopy.specialitiesTitle || 'Consult by speciality'}
              subtitle={docCopy.specialitiesSub || 'Choose the type of doctor'}
              actionLabel={docCopy.viewAllBtn || 'View all'}
              onAction={() =>
                pushNav({ type: 'doctorsSpecialities', initialSegment: 'specialities' })
              }
            />
            <div className="grid grid-cols-3 gap-2.5">
              {homeSpecialities.map((spec) => (
                <SpecialityTile
                  key={spec.id}
                  slotName={spec.slotName}
                  label={language === 'hi' ? spec.nameHi : spec.name}
                  onClick={() => openListWithSpecialty(spec.name)}
                />
              ))}
            </div>
          </section>

          {/* 7. Common symptoms */}
          <section className="flex flex-col gap-3">
            <SectionHeader
              title={docCopy.concernsTitle || 'Common symptoms'}
              subtitle={docCopy.concernsSub || 'Select a symptom to see doctors'}
              actionLabel={docCopy.viewAllBtn || 'View all'}
              onAction={() =>
                pushNav({
                  type: 'doctorConcerns',
                  reasonId: 'all',
                  title: docCopy.concernsTitle || 'Common symptoms',
                })
              }
            />
            <div className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-1">
              {POPULAR_CONCERNS.map((concern) => {
                const label = language === 'hi' ? concern.labelHi : concern.label;
                return (
                  <ConcernCard
                    key={concern.id}
                    layout="carousel"
                    label={label}
                    specialty={concern.specialty}
                    language={language}
                    onClick={() => openListWithSpecialty(concern.specialty, label)}
                  />
                );
              })}
            </div>
          </section>

          {/* 8. Available today */}
          {availableTodayItems.length > 0 && (
            <section className="flex flex-col gap-3">
              <SectionHeader
                title={docCopy.availableTodayTitle || 'Available today'}
                subtitle={docCopy.availableTodaySub || 'Earliest consultations near you'}
                actionLabel={docCopy.viewAllBtn || 'View all'}
                onAction={openAvailableTodayList}
              />
              <div className="flex items-stretch gap-3 overflow-x-auto no-scrollbar pb-1">
                {availableTodayItems.map(({ doctor, nextSlot }) => (
                  <DoctorCard
                    key={doctor.id}
                    doctor={doctor}
                    nextSlot={nextSlot}
                    language={language}
                    onClick={() => pushNav({ type: 'doctorProfile', id: doctor.id })}
                  />
                ))}
              </div>
            </section>
          )}

          {/* 9. Recently viewed (returning users only, max 4, hidden when none) */}
          {recentlyViewedDoctors.length > 0 && (
            <section className="flex flex-col gap-3">
              <SectionHeader title={docCopy.recentlyViewedTitle || 'Recently viewed'} />
              <div className="flex items-stretch gap-3 overflow-x-auto no-scrollbar pb-1">
                {recentlyViewedDoctors.map((doctor) => (
                  <DoctorCard
                    key={doctor.id}
                    doctor={doctor}
                    nextSlot={getDoctorNextAvailable(doctor.id)}
                    language={language}
                    onClick={() => pushNav({ type: 'doctorProfile', id: doctor.id })}
                  />
                ))}
              </div>
            </section>
          )}

          {/* 10. How it works (new users only when active member has 0 visits) */}
          {!memberHasAnyVisit && (
            <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
              <h2 className="doc-section text-[#0B2B33]">
                {docCopy.howItWorksTitle || 'How it works'}
              </h2>
              <ol className="flex flex-col gap-2.5">
                {howItWorksSteps.slice(0, 3).map((stepText, idx) => (
                  <li key={idx} className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="doc-body text-[#0B2B33] font-medium">
                      {stepText}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* 11. Consult for your family */}
          <section className="flex flex-col gap-3">
            <SectionHeader
              title={docCopy.familyRowTitle || 'Consult for your family'}
              subtitle={docCopy.familyRowSub || 'Select who needs care'}
            />
            <FamilyRow
              members={householdMembers}
              selectedKey={selectedMemberKey}
              addLabel={docCopy.familyAddLabel || 'Add'}
              onSelectMember={(member) => {
                setSelectedMemberKey(member.key);
                setActivePatient(member.name);
                pushNav({ type: 'doctorMatch', initialMemberId: member.key });
              }}
              onAddMember={() => pushNav({ type: 'profileSubpage', page: 'family' })}
            />
          </section>

          {/* 12. Speak to a care advisor */}
          <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3.5">
            <div className="flex items-center gap-3.5">
              <div className="w-[76px] shrink-0">
                <ImageSlot slot="hero_clinic" ratio="4:3" rounded="md" className="w-full" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="doc-section text-[#0B2B33]">
                  {docCopy.helpChoosingTitle || 'Speak to a care advisor'}
                </h2>
                <p className="doc-small text-[#5B7480] mt-0.5">
                  {docCopy.helpChoosingSub || 'Daily, 7 AM to 10 PM'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <a
                href={`tel:${rawAdvisorPhone}`}
                className="flex-1 min-h-[44px] px-4 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>{docCopy.helpCallBtn || 'Call now'}</span>
              </a>
              <button
                type="button"
                onClick={() => pushNav({ type: 'callbackPage', initialTopic: 'Doctor' })}
                className="flex-1 min-h-[44px] px-4 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13.5px] font-semibold inline-flex items-center justify-center cursor-pointer active:scale-[0.98]"
              >
                {docCopy.helpCallbackBtn || 'Request a call'}
              </button>
            </div>
          </section>

          {/* 13. Disclaimer */}
          <p className="doc-small text-[#788F99] text-center px-2">
            {docCopy.calmDisclaimer ||
              'Srotas helps you book clinic consultations. It does not replace medical advice. In an emergency, call 112.'}
          </p>
        </div>
      </DoctorPageShell>
    </div>
  );
};

export default DoctorsHomePage;

