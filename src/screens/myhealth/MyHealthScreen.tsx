import React, { useMemo, useState } from 'react';
import {
  Activity,
  HeartPulse,
  Footprints,
  Droplet,
  Scale,
  Heart,
  Pill,
  Stethoscope,
  Utensils,
  FileText,
  FilePlus2,
  ClipboardList,
  ChevronRight,
  ShoppingBag,
  Sparkles,
  CalendarClock,
  CalendarPlus,
} from 'lucide-react';
import {
  StreamLines,
  MemberChip,
  SectionHeader,
  Badge,
  Button,
  ListRow,
} from '../../components/ui';
import { useApp } from '../../state/AppContext';
import { featureFlags } from '../../config/features';
import { resolveOrderView } from '../journeys/orderHelpers';
import { cleanHomeLabel } from '../home/HomeModals';
import { srotasServices } from '../../services';
import {
  getAppointmentTimestampMs,
  shouldShowStillComingPrompt,
} from '../../services/BookingService';
import {
  getMyDoctorsList,
  getSpecialityMeta,
  splitVisitDateAndTime,
} from '../../data/doctorsDiscovery';
import { StillComingCard, VisitPass } from '../../components/doctors';

export const MyHealthScreen: React.FC = () => {
  const {
    language,
    user,
    activePatient,
    orders,
    appointments,
    prescriptionRequests,
    uploadedRecords,
    pushNav,
    navigate,
    setDoctorBookingDraft,
    strings,
  } = useApp();

  const docCopy = (strings.doctorsSection || {}) as any;
  const [refreshTick, setRefreshTick] = useState(0);
  const memberName = activePatient || user.name || 'Rahul Sharma';

  const activeOrder = orders.find((o) => {
    const view = resolveOrderView(o, strings, language);
    return !view.isCompleted && !view.isCancelled;
  });
  const activeOrderView = activeOrder ? resolveOrderView(activeOrder, strings, language) : null;

  const upcomingAppointments = useMemo(() => {
    void appointments;
    void refreshTick;
    return srotasServices.repositories.appointments
      .getAll()
      .filter(
        (r) =>
          r.lifecycleState !== 'completed' &&
          r.lifecycleState !== 'cancelled' &&
          r.lifecycleState !== 'no_show'
      )
      .sort((a, b) => {
        const aMs = getAppointmentTimestampMs(a) ?? Number.MAX_SAFE_INTEGER;
        const bMs = getAppointmentTimestampMs(b) ?? Number.MAX_SAFE_INTEGER;
        return aMs - bMs;
      });
  }, [appointments, refreshTick]);

  const nextVisit = upcomingAppointments[0];
  const stillComingVisit = upcomingAppointments.find((a) =>
    shouldShowStillComingPrompt(a)
  );

  const myDoctors = useMemo(() => {
    void appointments;
    return getMyDoctorsList(memberName).slice(0, 3);
  }, [memberName, appointments]);

  const handleBookDoctorAgain = (doctorId: string) => {
    setDoctorBookingDraft({
      doctorId,
      step: 2,
      memberName,
      reasons: ['Follow-up'],
      note: '',
      medications: [],
      allergies: [],
      questions: [],
      sharedReportIds: [],
      paymentMode: 'online',
      paymentMethod: 'upi',
      useWallet: false,
    });
    pushNav({ type: 'doctorBooking', doctorId, step: 2 });
  };

  const trackerTiles = [
    { id: 'steps', pageId: 'MH8' as const, label: language === 'hi' ? 'कदम' : 'Steps', icon: Footprints },
    { id: 'sugar', pageId: 'MH9' as const, label: language === 'hi' ? 'ब्लड शुगर' : 'Blood sugar', icon: Droplet },
    { id: 'weight', pageId: 'MH10' as const, label: language === 'hi' ? 'वज़न' : 'Weight', icon: Scale },
    { id: 'bp', pageId: 'MH11' as const, label: language === 'hi' ? 'ब्लड प्रेशर' : 'Blood pressure', icon: Activity },
    { id: 'hr', pageId: 'MH12' as const, label: language === 'hi' ? 'हार्ट रेट' : 'Heart rate', icon: Heart },
    { id: 'meds', pageId: 'MH13' as const, label: language === 'hi' ? 'दवाइयाँ' : 'Track medicine', icon: Pill },
  ];

  const firstName = (activePatient || user.name || '').split(' ')[0];

  return (
    <div className="min-h-screen bg-[var(--surface)] pb-28 flex flex-col">
      {/* Gradient Header with Member Switcher */}
      <header
        className="relative overflow-hidden px-4 pt-5 pb-6 text-white rounded-b-[28px] shadow-[var(--e2)]"
        style={{
          background: 'linear-gradient(160deg, var(--teal-950) 0%, var(--teal-700) 100%)',
        }}
      >
        <StreamLines opacity={0.12} />
        <div className="relative z-10 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="ds-micro text-[var(--mint-300)] block">
                {language === 'hi' ? 'माई हेल्थ' : 'My Health'}
              </span>
              <h1 className="ds-h1 text-white mt-0.5">
                {language === 'hi' ? `नमस्ते, ${firstName}` : `Hi, ${firstName}`}
              </h1>
            </div>
            <MemberChip
              name={activePatient || user.name}
              relation={activePatient === user.name ? 'Self' : undefined}
              selected
              onClick={() => pushNav({ type: 'profileSubpage', page: 'family' })}
              className="!bg-white/15 !border-white/25 !text-white"
            />
          </div>
          <p className="ds-body text-white/90">
            {language === 'hi'
              ? 'आपके रिपोर्ट रिकॉर्ड, दैनिक स्वास्थ्य ट्रैकर और स्रोतस स्कोर एक ही जगह।'
              : 'Your health records, active orders, daily trackers, and Srotas Score in one place.'}
          </p>
        </div>
      </header>

      <div className="p-4 flex flex-col gap-6">
        {/* Active Order Strip (moved here + Home, replacing Journeys tab) */}
        {activeOrder && activeOrderView && (
          <button
            type="button"
            onClick={() => pushNav({ type: 'orderDetail', orderId: activeOrder.id })}
            className="w-full bg-white rounded-[18px] border border-[var(--teal-500)]/25 p-3.5 shadow-[var(--e1)] flex items-center justify-between gap-3 text-left cursor-pointer hover:border-[var(--teal-700)]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[var(--mint-50)] text-[var(--teal-700)] flex items-center justify-center shrink-0">
                <CalendarClock className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Badge tone="success">{activeOrder.status}</Badge>
                  <span className="ds-micro text-[var(--slate)]">{activeOrder.id}</span>
                </div>
                <div className="ds-body font-bold text-[var(--ink)] truncate mt-0.5">
                  {activeOrderView.isLab
                    ? activeOrderView.headline
                    : `${cleanHomeLabel(activeOrder.collector?.name || 'Collector')} • ${activeOrder.slot}`}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--teal-700)] shrink-0" />
          </button>
        )}

        {/* Visits section near top next to Records */}
        <section className="flex flex-col gap-3">
          <SectionHeader
            title={docCopy.visitsSectionTitle || 'Visits'}
            subtitle={
              language === 'hi'
                ? 'आपके क्लिनिक विज़िट और सारांश'
                : 'Your clinic visits & summaries'
            }
            actionLabel={docCopy.allVisitsBtn || 'All visits'}
            onAction={() => pushNav({ type: 'doctorVisits' })}
          />

          {stillComingVisit && (
            <StillComingCard
              appointment={stillComingVisit}
              onResponded={() => setRefreshTick((v) => v + 1)}
            />
          )}

          {nextVisit ? (
            (() => {
              const { dateLabel, timeLabel } = splitVisitDateAndTime(
                nextVisit.slot,
                nextVisit.date
              );
              return (
                <VisitPass
                  appointmentId={nextVisit.id}
                  checkInToken={nextVisit.checkInToken}
                  doctorName={nextVisit.doctorName}
                  specialty={nextVisit.specialty}
                  clinicName={nextVisit.clinic}
                  dateLabel={dateLabel}
                  timeLabel={timeLabel}
                  patientName={nextVisit.patientName}
                  language={language}
                  onClick={() =>
                    pushNav({ type: 'doctorVisitDetail', appointmentId: nextVisit.id })
                  }
                />
              );
            })()
          ) : (
            <div className="rounded-[20px] p-4 bg-white doc-card-surface flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="doc-card-title text-[#0B2B33]">
                  {docCopy.noVisitsTitle || 'No visits yet'}
                </p>
                <p className="doc-small text-[#5B7480] mt-0.5">
                  {docCopy.noVisitsSub ||
                    'When you book a clinic visit, your pass and summary appear here.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('doctors')}
                className="min-h-[44px] px-4 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13px] font-semibold shrink-0 cursor-pointer"
              >
                {docCopy.findDoctorCta || 'Find a doctor'}
              </button>
            </div>
          )}
        </section>

        {/* Srotas Score Card */}
        <section className="bg-white rounded-[18px] border border-[var(--line)] p-4 shadow-[var(--e1)] flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[var(--mint-50)] text-[var(--teal-700)] flex items-center justify-center shrink-0">
                <HeartPulse className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="ds-h3 text-[var(--ink)]">Srotas Score</h2>
                  <Badge tone="mint">{language === 'hi' ? 'वेलनेस' : 'Wellness'}</Badge>
                </div>
                <p className="ds-caption text-[var(--slate)] mt-0.5">
                  {language === 'hi'
                    ? 'रिपोर्ट, आदतों और वाइटल्स पर आधारित स्कोर (कोई निदान नहीं)'
                    : 'Built from your lab reports, habits & vitals — never a medical diagnosis.'}
                </p>
              </div>
            </div>
          </div>
          <Button
            variant="primary"
            size="sm"
            fullWidth
            icon={<Sparkles className="w-4 h-4" />}
            onClick={() => pushNav({ type: 'blueprintPage', pageId: 'MH2' })}
          >
            {language === 'hi' ? 'अपना स्कोर जानें' : 'Calculate your score'}
          </Button>
        </section>

        {/* Records Shortcuts (old Records tab content preserved via MH17 + direct detail routes) */}
        <section className="flex flex-col gap-3">
          <SectionHeader
            title={language === 'hi' ? 'मेडिकल रिकॉर्ड्स' : 'Records'}
            subtitle={language === 'hi' ? 'रिपोर्ट, पर्चे और डॉक्टर विज़िट' : 'Reports, prescriptions & doctor visits'}
            actionLabel={language === 'hi' ? 'सभी खोलें' : 'Open all'}
            onAction={() => pushNav({ type: 'healthRecordsPage' })}
          />
          <div className="bg-white rounded-[18px] border border-[var(--line)] shadow-[var(--e1)] overflow-hidden divide-y divide-[var(--line)]/60">
            <ListRow
              icon={<FileText className="w-5 h-5" />}
              title={language === 'hi' ? 'लैब रिपोर्ट्स एवं ट्रेंड्स' : 'Reports & Trends'}
              subtitle={
                language === 'hi'
                  ? `${uploadedRecords.length + 1} उपलब्ध रिपोर्ट्स`
                  : `${uploadedRecords.length + 1} reports available`
              }
              onClick={() => pushNav({ type: 'healthRecordsPage' })}
            />
            <ListRow
              icon={<FilePlus2 className="w-5 h-5" />}
              title={language === 'hi' ? 'अपलोड किए गए पर्चे' : 'Prescriptions'}
              subtitle={`${prescriptionRequests.length} ${language === 'hi' ? 'पर्चे' : 'uploaded'}`}
              onClick={() => pushNav({ type: 'healthRecordsPage' })}
            />
            <ListRow
              icon={<ClipboardList className="w-5 h-5" />}
              title={language === 'hi' ? 'डॉक्टर विज़िट व नोट्स' : 'Doctor visits'}
              subtitle={`${appointments.length} ${language === 'hi' ? 'परामर्श' : 'consultations'}`}
              onClick={() => pushNav({ type: 'doctorVisits' })}
            />
          </div>
        </section>

        {/* My doctors (saved & visited) */}
        {myDoctors.length > 0 && (
          <section className="flex flex-col gap-3">
            <SectionHeader
              title={docCopy.myDoctorsTitle || 'My doctors'}
              subtitle={docCopy.myDoctorsSub || 'Saved and visited clinic doctors'}
              actionLabel={language === 'hi' ? 'सभी देखें' : 'See all'}
              onAction={() => pushNav({ type: 'myDoctors' })}
            />
            <div className="flex flex-col gap-2.5">
              {myDoctors.map(({ doctor, isSaved, hasVisited }) => {
                const spec = getSpecialityMeta(doctor.specialty);
                return (
                  <div
                    key={doctor.id}
                    className="rounded-[20px] p-3.5 bg-white doc-card-surface flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => pushNav({ type: 'doctorProfile', id: doctor.id })}
                      className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className="w-11 h-11 rounded-full bg-[#EAF7F4] text-[#0F5C6B] font-bold text-[14px] flex items-center justify-center shrink-0">
                        {doctor.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="doc-card-title text-[#0B2B33]">
                          {doctor.name}
                        </p>
                        <p className="doc-small text-[#5B7480]">
                          {language === 'hi' ? spec.nameHi : spec.name} ·{' '}
                          {hasVisited
                            ? docCopy.visitedBadge || 'Visited'
                            : isSaved
                            ? docCopy.savedBadge || 'Saved'
                            : doctor.clinicName}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBookDoctorAgain(doctor.id)}
                      className="min-h-[44px] px-3.5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[12.5px] font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" />
                      <span>{docCopy.bookAgainBtn || 'Book again'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* My Doctor & Dietitian cards */}
        <section className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => pushNav({ type: 'myDoctors' })}
            className="bg-white rounded-[18px] border border-[var(--line)] p-3.5 shadow-[var(--e1)] flex flex-col gap-2 text-left cursor-pointer hover:border-[var(--teal-500)]"
          >
            <div className="w-10 h-10 rounded-xl bg-[var(--mint-50)] text-[var(--teal-700)] flex items-center justify-center">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div className="ds-h3 text-[var(--ink)]">
              {docCopy.myDoctorsTitle || (language === 'hi' ? 'मेरे डॉक्टर' : 'My Doctor')}
            </div>
            <div className="ds-caption text-[var(--slate)]">
              {docCopy.myDoctorsSub || (language === 'hi' ? 'परामर्श और नोट्स' : 'Saved & visited doctors')}
            </div>
          </button>

          <button
            type="button"
            onClick={() => pushNav({ type: 'blueprintPage', pageId: 'CN9' })}
            className="bg-white rounded-[18px] border border-[var(--line)] p-3.5 shadow-[var(--e1)] flex flex-col gap-2 text-left cursor-pointer hover:border-[var(--teal-500)]"
          >
            <div className="w-10 h-10 rounded-xl bg-[var(--mint-50)] text-[var(--teal-700)] flex items-center justify-center">
              <Utensils className="w-5 h-5" />
            </div>
            <div className="ds-h3 text-[var(--ink)]">
              {language === 'hi' ? 'डायटीशियन' : 'Dietitian'}
            </div>
            <div className="ds-caption text-[var(--slate)]">
              {language === 'hi' ? 'पोषण परामर्श' : 'Nutrition guidance'}
            </div>
          </button>
        </section>

        {/* Free 7-day Diet Plan Card (featureFlags.dietPlan) */}
        {featureFlags.dietPlan && (
          <button
            type="button"
            onClick={() => pushNav({ type: 'blueprintPage', pageId: 'MH16' })}
            className="bg-[var(--mint-50)] rounded-[18px] border border-[var(--teal-500)]/20 p-4 flex items-center justify-between gap-3 text-left cursor-pointer hover:border-[var(--teal-700)]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[var(--teal-700)] text-white flex items-center justify-center shrink-0">
                <Utensils className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="ds-h3 text-[var(--teal-900)]">
                  {language === 'hi' ? 'मुफ़्त 7-दिन का आहार प्लान' : 'Free 7-day Diet Plan'}
                </div>
                <div className="ds-caption text-[var(--slate)] truncate">
                  {language === 'hi' ? 'आपके लक्ष्य और पसंद के अनुसार' : 'Tailored to your goal & food preference'}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--teal-700)] shrink-0" />
          </button>
        )}

        {/* Daily Health Tracker 6-tile Grid */}
        <section className="flex flex-col gap-3">
          <SectionHeader
            title={language === 'hi' ? 'दैनिक स्वास्थ्य ट्रैकर' : 'Daily Health Tracker'}
            actionLabel={language === 'hi' ? 'हब खोलें' : 'View hub'}
            onAction={() => pushNav({ type: 'blueprintPage', pageId: 'MH7' })}
          />
          <div className="grid grid-cols-3 gap-2.5">
            {trackerTiles.map((tile) => {
              const Icon = tile.icon;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => pushNav({ type: 'blueprintPage', pageId: tile.pageId })}
                  className="bg-white rounded-[18px] border border-[var(--line)] p-3 shadow-[var(--e1)] flex flex-col items-center justify-center gap-2 text-center min-h-[88px] cursor-pointer hover:border-[var(--teal-500)] active:scale-[0.98]"
                >
                  <div className="w-9 h-9 rounded-xl bg-[var(--mint-50)] text-[var(--teal-700)] flex items-center justify-center">
                    <Icon className="w-4.5 h-4.5" strokeWidth={1.75} />
                  </div>
                  <span className="ds-caption font-bold text-[var(--ink)] leading-tight">
                    {tile.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Wellness Store (gated by featureFlags.wellnessStore) */}
        {featureFlags.wellnessStore && (
          <button
            type="button"
            onClick={() => pushNav({ type: 'blueprintPage', pageId: 'MH18' })}
            className="bg-white rounded-[18px] border border-[var(--line)] p-4 flex items-center justify-between shadow-[var(--e1)] cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--mint-50)] text-[var(--teal-700)] flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <span className="ds-h3 text-[var(--ink)]">Wellness Store</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--slate)]" />
          </button>
        )}
      </div>
    </div>
  );
};

export default MyHealthScreen;
