import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CalendarCheck2,
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
  FolderHeart,
  Repeat,
  Share2,
  Star,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { srotasServices } from '../../services';
import {
  buildDoctorAboutText,
  getAllDoctorProfiles,
  getDoctorClinics,
  getDoctorExpertise,
  getDoctorProfileFaqs,
  getDoctorReviews,
  getDoctorVerificationReviewDate,
  getSpecialityMeta,
  isDoctorSaved,
  recordRecentlyViewedDoctor,
  toggleSavedDoctor,
} from '../../data/doctorsDiscovery';
import { formatPrice } from '../../utils/formatters';
import {
  ClinicCard,
  DoctorCard,
  DoctorPageShell,
  ReviewCard,
  SectionHeader,
} from '../../components/doctors';

export interface DoctorProfilePageProps {
  id: string;
  autoScrollToBooking?: boolean;
}

function sliceTextAtWord(
  text: string,
  maxChars: number
): { preview: string; truncated: boolean } {
  const trimmed = (text || '').trim();
  if (trimmed.length <= maxChars) {
    return { preview: trimmed, truncated: false };
  }
  const cut = trimmed.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(' ');
  const clean = lastSpace > 40 ? cut.slice(0, lastSpace) : cut;
  return { preview: clean.replace(/[.,;:\s]+$/, ''), truncated: true };
}

export const DoctorProfilePage: React.FC<DoctorProfilePageProps> = ({ id }) => {
  const {
    language,
    strings,
    activePatient,
    user,
    popNav,
    pushNav,
    resetNav,
    setActiveTab,
  } = useApp();

  const docCopy = strings.doctorsSection || ({} as any);
  const memberKey = activePatient || user?.name || 'Rahul Sharma';

  const doctors = getAllDoctorProfiles();
  const doctor = doctors.find((d) => d.id === id);
  const clinics = getDoctorClinics();
  const clinic = doctor ? clinics.find((c) => c.id === doctor.clinicId) : undefined;

  const [saved, setSaved] = useState<boolean>(() =>
    doctor ? isDoctorSaved(memberKey, doctor.id) : false
  );
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [showVerifyDetails, setShowVerifyDetails] = useState(false);
  const [bioExpanded, setBioExpanded] = useState(false);
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>(null);

  useEffect(() => {
    if (doctor) {
      setSaved(isDoctorSaved(memberKey, doctor.id));
      recordRecentlyViewedDoctor(memberKey, doctor.id);
    }
    setShowVerifyDetails(false);
    setBioExpanded(false);
    setExpandedFaqId(null);
  }, [memberKey, doctor]);

  const handleBackToDoctors = () => {
    resetNav();
    setActiveTab('doctors');
  };

  const faqs = useMemo(
    () => (doctor ? getDoctorProfileFaqs(doctor, clinic, language) : []),
    [doctor, clinic, language]
  );

  const reviews = useMemo(
    () => (doctor && doctor.reviewCount >= 5 ? getDoctorReviews(doctor.id) : []),
    [doctor]
  );

  const similarDoctors = useMemo(() => {
    if (!doctor) return [];
    const sameSpec = doctors.filter(
      (d) => d.id !== doctor.id && d.specialty === doctor.specialty
    );
    const diffClinicFirst = [
      ...sameSpec.filter((d) => d.clinicId !== doctor.clinicId),
      ...sameSpec.filter((d) => d.clinicId === doctor.clinicId),
    ];
    return diffClinicFirst.slice(0, 6);
  }, [doctors, doctor]);

  const handleToggleSave = () => {
    if (!doctor) return;
    const next = toggleSavedDoctor(memberKey, doctor.id);
    setSaved(next);
  };

  const handleShare = async () => {
    if (!doctor) return;
    const shareTitle = `${doctor.name} · ${doctor.clinicalSpecialty}`;
    const shareText = `${doctor.name} (${doctor.degrees}) at ${doctor.clinicName}, ${doctor.locality}`;
    const shareUrl =
      typeof window !== 'undefined' ? window.location.href : 'https://srotas.health';

    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareText} — ${shareUrl}`);
      }
      setShareFeedback(docCopy.linkCopied || 'Doctor link copied');
      setTimeout(() => setShareFeedback(null), 2200);
    } catch {
      setShareFeedback(docCopy.linkCopied || 'Doctor link copied');
      setTimeout(() => setShareFeedback(null), 2200);
    }
  };

  if (!doctor) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
        <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-2.5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={popNav}
            aria-label={language === 'hi' ? 'वापस' : 'Back'}
            className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/[0.08] flex items-center justify-center text-[#0B2B33] cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </header>
        <DoctorPageShell
          language={language}
          empty={{
            slot: 'empty_no_doctors',
            title: docCopy.noDoctorsTitle || 'Doctor profile unavailable.',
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

  const specMeta = getSpecialityMeta(doctor.specialty);
  const specLabel = language === 'hi' ? specMeta.nameHi : specMeta.name;
  const expertiseItems = getDoctorExpertise(doctor);
  const aboutText = buildDoctorAboutText(doctor, language);
  const bioSliced = sliceTextAtWord(aboutText, 165);

  const hasFivePlusReviews = doctor.reviewCount >= 5 && doctor.ratingAverage != null;
  const adminSettings = srotasServices.admin.getSettings();
  const cutoffHours = adminSettings.freeRescheduleCancelCutoffHours;
  const payOnlineEnabled = doctor.paymentOptions?.online !== false;
  const payClinicEnabled = doctor.paymentOptions?.payAtClinic !== false;
  const paymentPolicyLine =
    payOnlineEnabled && payClinicEnabled
      ? docCopy.payOnlineOrClinicRule || 'Pay online or at the clinic'
      : payOnlineEnabled
      ? language === 'hi'
        ? 'केवल ऑनलाइन भुगतान'
        : 'Pay online during booking'
      : payClinicEnabled
      ? language === 'hi'
        ? 'केवल क्लिनिक पर भुगतान'
        : 'Pay at the clinic'
      : docCopy.payOnlineOrClinicRule || 'Pay online or at the clinic';

  const reviewedDateLabel = getDoctorVerificationReviewDate(doctor, language);

  // 2. At a glance items (Experience, Languages, Follow-up, Patient rating >= 5 reviews). No fee here.
  const atAGlanceItems: Array<{ key: string; value: string; label: string; isRating?: boolean }> = [];
  if (doctor.experienceYears > 0) {
    atAGlanceItems.push({
      key: 'exp',
      value:
        language === 'hi'
          ? `${doctor.experienceYears} वर्ष`
          : `${doctor.experienceYears} yrs`,
      label: docCopy.statExperience || 'Experience',
    });
  }
  if (doctor.languages.length > 0) {
    atAGlanceItems.push({
      key: 'langs',
      value: doctor.languages.join(', '),
      label: docCopy.statLanguages || 'Languages',
    });
  }
  if (doctor.followUpWindowDays > 0) {
    atAGlanceItems.push({
      key: 'followup',
      value: (docCopy.freeWithinDays || 'Free within {n} days').replace(
        '{n}',
        String(doctor.followUpWindowDays)
      ),
      label: language === 'hi' ? 'फ़ॉलो-अप' : 'Follow-up',
    });
  }
  if (hasFivePlusReviews) {
    atAGlanceItems.push({
      key: 'rating',
      value:
        language === 'hi'
          ? `${doctor.ratingAverage!.toFixed(1)} · ${doctor.reviewCount} समीक्षाएँ`
          : `${doctor.ratingAverage!.toFixed(1)} · ${doctor.reviewCount} reviews`,
      label: docCopy.statPatientRating || 'Patient rating',
      isRating: true,
    });
  }

  // 5. Credentials lines (only non-empty real values)
  const degreeDetails = (doctor.educationAndPractice || [])
    .filter((item) => item.title?.trim())
    .map((item) => [item.title, item.institution, item.years].filter(Boolean).join(' · '));
  const councilLine =
    doctor.registrationVerified && doctor.registrationDetails?.councilName
      ? language === 'hi'
        ? `${doctor.registrationDetails.councilName} में पंजीकृत`
        : `Registered with ${doctor.registrationDetails.councilName}`
      : null;
  const membershipsList = (doctor.memberships || []).filter((m) => m.trim().length > 0);

  // 6. Included with your visit items (no dates or times)
  const includedItems: Array<{ key: string; icon: React.ReactNode; label: string }> = [
    {
      key: 'summary',
      icon: <FileText className="w-5 h-5 text-[#0F5C6B] shrink-0" />,
      label:
        docCopy.includedSummaryLine || 'Visit summary saved in My Health',
    },
    {
      key: 'reports',
      icon: <FolderHeart className="w-5 h-5 text-[#0F5C6B] shrink-0" />,
      label:
        docCopy.includedReportsLine || 'Share your reports before you visit',
    },
  ];
  if (doctor.followUpWindowDays > 0) {
    includedItems.push({
      key: 'followup',
      icon: <Repeat className="w-5 h-5 text-[#0F5C6B] shrink-0" />,
      label: (
        docCopy.includedFollowUpLine || 'Free follow-up within {n} days'
      ).replace('{n}', String(doctor.followUpWindowDays)),
    });
  }
  includedItems.push({
    key: 'reschedule',
    icon: <CalendarCheck2 className="w-5 h-5 text-[#0F5C6B] shrink-0" />,
    label: (
      docCopy.includedRescheduleLine ||
      'Free rescheduling until {hours} hours before'
    ).replace('{hours}', String(cutoffHours)),
  });
  includedItems.push({
    key: 'payment',
    icon: <Wallet className="w-5 h-5 text-[#0F5C6B] shrink-0" />,
    label: paymentPolicyLine,
  });

  const aboutHeading = (docCopy.aboutTitle || 'About {name}').replace(
    '{name}',
    doctor.name
  );

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-44">
      {/* Header: Back, Save, Share only (no title text) */}
      <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-2.5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={popNav}
          aria-label={language === 'hi' ? 'वापस' : 'Back'}
          className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/[0.08] flex items-center justify-center text-[#0B2B33] cursor-pointer shrink-0 active:scale-[0.95]"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleSave}
            aria-label={saved ? docCopy.savedLabel || 'Saved' : docCopy.saveLabel || 'Save'}
            className={`min-h-[44px] px-3.5 rounded-full border inline-flex items-center gap-1.5 text-[13px] font-semibold cursor-pointer active:scale-[0.97] ${
              saved
                ? 'bg-[#EAF7F4] border-[#0F5C6B] text-[#0F5C6B]'
                : 'bg-white border-[#0B2B33]/[0.08] text-[#0B2B33]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${saved ? 'fill-[#0F5C6B]' : ''}`} />
            <span>{saved ? docCopy.savedLabel || 'Saved' : docCopy.saveLabel || 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label={docCopy.shareLabel || 'Share'}
            className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/[0.08] flex items-center justify-center text-[#0B2B33] cursor-pointer active:scale-[0.95]"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      {shareFeedback && (
        <div className="mx-4 mt-3 px-3.5 py-2 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] doc-small font-semibold text-center">
          {shareFeedback}
        </div>
      )}

      <DoctorPageShell language={language} onGoToDoctors={handleBackToDoctors}>
        <div className="px-4 pt-4 flex flex-col gap-5">
          {/* 1. Identity card */}
          <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3.5">
            <div className="flex items-start gap-4">
              <div className="w-24 h-24 rounded-[22px] bg-[#EAF7F4] shrink-0 flex items-center justify-center overflow-hidden">
                {doctor.photoDataUrl ? (
                  <img
                    src={doctor.photoDataUrl}
                    alt={doctor.name}
                    className="w-full h-full object-cover rounded-[22px]"
                  />
                ) : (
                  <span className="text-[30px] font-extrabold text-[#0F5C6B] tracking-tight">
                    {doctor.initials}
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1 flex flex-col gap-1">
                <h1 className="doc-title text-[#0B2B33]">{doctor.name}</h1>
                <p className="doc-body text-[#0F5C6B] font-semibold">
                  {doctor.clinicalSpecialty || specLabel}
                </p>
                {doctor.degrees && (
                  <p className="doc-small text-[#5B7480] font-medium">
                    {doctor.degrees}
                  </p>
                )}
                {doctor.experienceYears > 0 && (
                  <p className="doc-small text-[#5B7480] tabular-nums">
                    {language === 'hi'
                      ? `${doctor.experienceYears} वर्ष का अनुभव`
                      : `${doctor.experienceYears} years experience`}
                  </p>
                )}
                <p className="doc-small text-[#5B7480]">
                  {clinic?.name || doctor.clinicName}, {clinic?.locality || doctor.locality}
                </p>
              </div>
            </div>

            {doctor.registrationVerified && (
              <div className="pt-2.5 border-t border-[#0B2B33]/[0.06] flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="doc-small font-semibold text-[#0F5C6B]">
                    {docCopy.registrationVerified || 'Registration verified'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowVerifyDetails((prev) => !prev)}
                    aria-expanded={showVerifyDetails}
                    className="min-h-[36px] px-1 doc-small font-semibold text-[#0F5C6B] underline underline-offset-2 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>{docCopy.howWeVerifyLink || 'How we verify'}</span>
                    {showVerifyDetails ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {showVerifyDetails && (
                  <div className="rounded-[14px] p-3 bg-[#EAF7F4] flex flex-col gap-1.5">
                    <p className="doc-small text-[#0B2B33]">
                      {docCopy.verificationCouncilLine ||
                        'Registration checked with the National Medical Commission or State Medical Council.'}
                    </p>
                    <p className="doc-small text-[#0B2B33]">
                      {docCopy.verificationIdentityLine ||
                        'Government photo identity verified against clinic appointment records.'}
                    </p>
                    <p className="doc-small font-semibold text-[#0F5C6B] tabular-nums">
                      {(
                        docCopy.verificationReviewedLine ||
                        'Profile reviewed on {date}.'
                      ).replace('{date}', reviewedDateLabel)}
                    </p>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* 2. At a glance */}
          {atAGlanceItems.length > 0 && (
            <section
              aria-label={docCopy.atAGlanceTitle || 'At a glance'}
              className="rounded-[20px] bg-white doc-card-surface overflow-hidden"
            >
              <div className="px-4 pt-3 pb-2 border-b border-[#0B2B33]/[0.06]">
                <h2 className="doc-micro text-[#788F99]">
                  {(docCopy.atAGlanceTitle || 'At a glance').toUpperCase()}
                </h2>
              </div>
              <div
                className={`grid ${
                  atAGlanceItems.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                }`}
              >
                {atAGlanceItems.map((item, idx) => {
                  const isRightCol = idx % 2 === 1;
                  const isSecondRow = idx >= 2;
                  return (
                    <div
                      key={item.key}
                      className={`px-4 py-3 flex flex-col gap-0.5 ${
                        isRightCol ? 'border-l border-[#0B2B33]/[0.08]' : ''
                      } ${isSecondRow ? 'border-t border-[#0B2B33]/[0.08]' : ''}`}
                    >
                      <span className="text-[14.5px] leading-[20px] font-bold text-[#0B2B33] tabular-nums inline-flex items-center gap-1">
                        {item.isRating && (
                          <Star className="w-3.5 h-3.5 fill-[#A86A0A] text-[#A86A0A] shrink-0" />
                        )}
                        <span>{item.value}</span>
                      </span>
                      <span className="doc-small text-[#5B7480]">{item.label}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 3. About {doctor.name} */}
          {aboutText && (
            <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-2">
              <h2 className="doc-section text-[#0B2B33]">{aboutHeading}</h2>
              <p className="doc-body text-[#5B7480]">
                {bioExpanded || !bioSliced.truncated ? aboutText : bioSliced.preview}{' '}
                {bioSliced.truncated && (
                  <button
                    type="button"
                    onClick={() => setBioExpanded((prev) => !prev)}
                    className="text-[#0F5C6B] font-semibold underline underline-offset-2 cursor-pointer"
                  >
                    {bioExpanded
                      ? language === 'hi'
                        ? 'कम दिखाएं'
                        : 'Show less'
                      : language === 'hi'
                      ? 'और पढ़ें'
                      : 'Read more'}
                  </button>
                )}
              </p>
            </section>
          )}

          {/* 4. Expertise (clean lines with small check icon, no chips/pills) */}
          {expertiseItems.length > 0 && (
            <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-2.5">
              <h2 className="doc-section text-[#0B2B33]">
                {docCopy.expertiseTitle || 'Expertise'}
              </h2>
              <ul className="flex flex-col gap-2">
                {expertiseItems.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#0F5C6B] shrink-0 mt-0.5" />
                    <span className="doc-body text-[#0B2B33]">{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 5. Credentials (hide empty items) */}
          {(doctor.degrees || degreeDetails.length > 0 || councilLine || membershipsList.length > 0) && (
            <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-2.5">
              <h2 className="doc-section text-[#0B2B33]">
                {docCopy.credentialsTitle || 'Credentials'}
              </h2>
              <div className="flex flex-col gap-2">
                {degreeDetails.length > 0 ? (
                  degreeDetails.map((line, i) => (
                    <p key={i} className="doc-body text-[#0B2B33] tabular-nums">
                      {line}
                    </p>
                  ))
                ) : (
                  doctor.degrees && (
                    <p className="doc-body text-[#0B2B33]">{doctor.degrees}</p>
                  )
                )}
                {councilLine && (
                  <p className="doc-small text-[#5B7480] pt-1.5 border-t border-[#0B2B33]/[0.06]">
                    {councilLine}
                  </p>
                )}
                {membershipsList.length > 0 && (
                  <div className="pt-1.5 border-t border-[#0B2B33]/[0.06] flex flex-col gap-1">
                    {membershipsList.map((membership, idx) => (
                      <p key={idx} className="doc-small text-[#5B7480]">
                        {membership}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* 6. Included with your visit (soft mint card, 20 px icons, no dates/times) */}
          <section className="rounded-[20px] p-4 bg-[#EAF7F4] flex flex-col gap-3">
            <h2 className="doc-section text-[#0B2B33]">
              {docCopy.includedWithVisitTitle || 'Included with your visit'}
            </h2>
            <ul className="flex flex-col gap-2.5">
              {includedItems.map((item) => (
                <li key={item.key} className="flex items-center gap-3">
                  {item.icon}
                  <span className="doc-body text-[#0B2B33]">{item.label}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 7. Clinic (no hours on profile) */}
          {clinic && (
            <section className="flex flex-col gap-3">
              <SectionHeader title={docCopy.clinicTitle || 'Clinic'} />
              <ClinicCard
                clinic={clinic}
                language={language}
                hideHours
                quietClinicLinkLabel={docCopy.viewClinicBtn || 'View clinic'}
                onQuietClinicLink={() =>
                  pushNav({
                    type: 'doctorClinic',
                    clinicId: clinic.id,
                    doctorId: doctor.id,
                  })
                }
              />
            </section>
          )}

          {/* 8. Patient reviews (overall + 3 cards; under 5 -> calm copy, no stars) */}
          <section className="flex flex-col gap-3">
            <SectionHeader
              title={docCopy.reviewsTitle || 'Patient reviews'}
              actionLabel={hasFivePlusReviews ? docCopy.seeAllBtn || 'See all' : undefined}
              onAction={
                hasFivePlusReviews
                  ? () => pushNav({ type: 'doctorReviews', doctorId: doctor.id })
                  : undefined
              }
            />

            {!hasFivePlusReviews ? (
              <div className="rounded-[20px] p-4 bg-white doc-card-surface">
                <p className="doc-body text-[#5B7480]">
                  {docCopy.reviewNewOnSrotas ||
                    'New on Srotas. Patient reviews appear after 5 visits.'}
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-[20px] p-4 bg-white doc-card-surface flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2">
                    <span className="text-[22px] font-bold text-[#0B2B33] tabular-nums">
                      {doctor.ratingAverage!.toFixed(1)}
                    </span>
                    <Star className="w-4 h-4 fill-[#A86A0A] text-[#A86A0A]" />
                  </div>
                  <span className="doc-small text-[#5B7480] tabular-nums">
                    {doctor.reviewCount}{' '}
                    {language === 'hi' ? 'समीक्षाएँ' : 'reviews'}
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  {reviews.slice(0, 3).map((rev) => (
                    <ReviewCard key={rev.id} review={rev} />
                  ))}
                </div>
              </>
            )}
          </section>

          {/* 9. FAQs (4 questions) */}
          <section className="flex flex-col gap-2.5">
            <SectionHeader title={docCopy.faqsTitle || 'FAQs'} />
            <div className="flex flex-col gap-2">
              {faqs.map((faq) => {
                const open = expandedFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="rounded-[20px] bg-white doc-card-surface overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedFaqId((prev) => (prev === faq.id ? null : faq.id))
                      }
                      aria-expanded={open}
                      className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <span className="doc-card-title text-[15px] leading-[21px] text-[#0B2B33]">
                        {faq.q}
                      </span>
                      {open ? (
                        <ChevronUp className="w-4 h-4 text-[#0F5C6B] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#5B7480] shrink-0" />
                      )}
                    </button>
                    {open && (
                      <div className="px-4 pb-3.5 pt-0.5 border-t border-[#0B2B33]/[0.06]">
                        <p className="doc-body text-[#5B7480]">{faq.a}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* 10. Similar doctors (photo/monogram, name, speciality, years of experience, fee only) */}
          {similarDoctors.length > 0 && (
            <section className="flex flex-col gap-3">
              <SectionHeader
                title={docCopy.similarDoctorsTitle || 'Similar doctors'}
              />
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                {similarDoctors.map((sim) => (
                  <DoctorCard
                    key={sim.id}
                    doctor={sim}
                    variant="similar"
                    language={language}
                    onClick={() => pushNav({ type: 'doctorProfile', id: sim.id })}
                  />
                ))}
              </div>
            </section>
          )}

          {/* 11. Calm 1-line disclaimer */}
          <p className="doc-small text-[#788F99] px-1">
            {docCopy.calmDisclaimer ||
              'Srotas helps you book clinic consultations. It does not replace medical advice. In an emergency, call 112.'}
          </p>
        </div>
      </DoctorPageShell>

      {/* Sticky bottom CTA bar (only place consultation fee appears on profile) */}
      <div className="fixed bottom-[82px] left-0 right-0 z-30 flex justify-center pointer-events-none px-3">
        <div className="w-full max-w-[456px] rounded-[22px] bg-white/95 backdrop-blur-md doc-card-surface px-4 py-2.5 flex items-center justify-between gap-3 pointer-events-auto shadow-[0_8px_24px_rgba(11,43,51,0.12)]">
          <div className="min-w-0">
            <span className="doc-small text-[#5B7480] block">
              {docCopy.consultationFeeLabel || 'Consultation fee'}
            </span>
            <span className="doc-fee text-[#0B2B33] whitespace-nowrap">
              {formatPrice(doctor.fee)}
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              pushNav({ type: 'doctorBooking', doctorId: doctor.id, step: 1 })
            }
            className="min-h-[48px] px-6 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[14px] font-semibold cursor-pointer active:scale-[0.98] shrink-0"
          >
            {docCopy.bookVisitBtn || 'Book visit'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DoctorProfilePage;
