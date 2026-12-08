import React, { useMemo } from 'react';
import { ArrowLeft, BookmarkCheck, CalendarPlus, Stethoscope } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { getMyDoctorsList, getSpecialityMeta } from '../../data/doctorsDiscovery';
import { formatUiDate } from '../../utils/formatters';
import { DoctorPageShell } from '../../components/doctors';

export const MyDoctorsPage: React.FC = () => {
  const {
    language,
    strings,
    user,
    activePatient,
    appointments,
    popNav,
    pushNav,
    navigate,
    setDoctorBookingDraft,
  } = useApp();

  const docCopy = (strings.doctorsSection || {}) as any;
  const memberName = activePatient || user.name || 'Rahul Sharma';

  const doctorsList = useMemo(() => {
    void appointments;
    return getMyDoctorsList(memberName);
  }, [memberName, appointments]);

  const handleBookAgain = (doctorId: string) => {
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

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
      <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={popNav}
            aria-label={language === 'hi' ? 'वापस' : 'Back'}
            className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/[0.08] flex items-center justify-center text-[#0B2B33] cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="doc-title text-[19px] leading-[24px] text-[#0B2B33]">
            {docCopy.myDoctorsTitle || 'My doctors'}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => pushNav({ type: 'doctorVisits' })}
          className="min-h-[44px] px-3.5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold shrink-0 cursor-pointer"
        >
          {docCopy.allVisitsBtn || 'All visits'}
        </button>
      </header>

      <DoctorPageShell
        language={language}
        empty={
          doctorsList.length === 0
            ? {
                slot: 'empty_no_doctors',
                title: language === 'hi' ? 'अभी कोई डॉक्टर सहेजा या विज़िट नहीं किया गया' : 'No saved or visited doctors yet',
                subtitle:
                  docCopy.myDoctorsSub ||
                  'Doctors you save or visit at a clinic appear here for quick follow-up.',
                primaryLabel: docCopy.findDoctorCta || 'Find a doctor',
                onPrimary: () => navigate('doctors'),
              }
            : undefined
        }
      >
        <div className="px-4 pt-4 flex flex-col gap-3">
          {doctorsList.map((entry) => {
            const { doctor, isSaved, hasVisited, lastVisitDate } = entry;
            const spec = getSpecialityMeta(doctor.specialty);

            return (
              <div
                key={doctor.id}
                className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-14 h-14 rounded-full bg-[#EAF7F4] text-[#0F5C6B] font-bold text-[17px] flex items-center justify-center shrink-0">
                    {doctor.initials}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="doc-card-title text-[#0B2B33]">
                      {doctor.name}
                    </h2>
                    <p className="doc-small text-[#5B7480]">
                      {language === 'hi' ? spec.nameHi : spec.name} · {doctor.degrees}
                    </p>
                    <p className="doc-small text-[#788F99] mt-0.5">
                      {doctor.clinicName} · {doctor.locality}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      {hasVisited && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[11.5px] font-semibold tabular-nums">
                          <Stethoscope className="w-3 h-3" />
                          <span>
                            {docCopy.visitedBadge || 'Visited'}
                            {lastVisitDate ? ` · ${formatUiDate(lastVisitDate)}` : ''}
                          </span>
                        </span>
                      )}
                      {isSaved && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-[#0B2B33]/10 text-[#5B7480] text-[11.5px] font-semibold">
                          <BookmarkCheck className="w-3 h-3 text-[#0F5C6B]" />
                          <span>{docCopy.savedBadge || 'Saved'}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1 border-t border-[#0B2B33]/[0.06]">
                  <button
                    type="button"
                    onClick={() => pushNav({ type: 'doctorProfile', id: doctor.id })}
                    className="flex-1 min-h-[44px] px-3.5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold cursor-pointer"
                  >
                    {language === 'hi' ? 'प्रोफ़ाइल देखें' : 'View profile'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBookAgain(doctor.id)}
                    className="flex-1 min-h-[44px] px-3.5 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CalendarPlus className="w-4 h-4 shrink-0" />
                    <span>{docCopy.bookAgainBtn || 'Book again'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </DoctorPageShell>
    </div>
  );
};

export default MyDoctorsPage;
