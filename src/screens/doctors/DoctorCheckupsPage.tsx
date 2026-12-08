import React, { useMemo } from 'react';
import { ArrowLeft, ChevronRight, Home } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import {
  computeAgeFromDob,
  DEFAULT_DOCTOR_FILTERS,
  getFilteredCheckupOptions,
  getSpecialityMeta,
} from '../../data/doctorsDiscovery';
import { DoctorPageShell, ImageSlot } from '../../components/doctors';

export const DoctorCheckupsPage: React.FC = () => {
  const {
    language,
    user,
    familyMembers,
    activePatient,
    popNav,
    pushNav,
    updateDoctorFilterState,
    setDoctorSortOption,
  } = useApp();

  const activeMember = useMemo(() => {
    const primaryName = user?.name || 'Self';
    if (!activePatient || activePatient.toLowerCase() === primaryName.toLowerCase()) {
      return {
        name: primaryName,
        gender: user?.gender,
        age: computeAgeFromDob((user as any)?.dob) ?? (user as any)?.age,
      };
    }
    const fm = (familyMembers || []).find(
      (m) => m?.name?.toLowerCase() === activePatient.toLowerCase()
    );
    if (fm) {
      return {
        name: fm.name,
        gender: fm.gender,
        age: computeAgeFromDob((fm as any)?.dob) ?? (fm as any)?.age,
      };
    }
    return {
      name: primaryName,
      gender: user?.gender,
      age: computeAgeFromDob((user as any)?.dob) ?? (user as any)?.age,
    };
  }, [user, familyMembers, activePatient]);

  const checkupOptions = useMemo(
    () => getFilteredCheckupOptions(activeMember.gender, activeMember.age),
    [activeMember.gender, activeMember.age]
  );

  const openCheckupDoctors = (specialty: string, concernLabel: string) => {
    updateDoctorFilterState({
      ...DEFAULT_DOCTOR_FILTERS,
      specialty,
    });
    setDoctorSortOption('fit');
    pushNav({
      type: 'doctorsList',
      initialSpecialty: specialty,
      initialConcern: concernLabel,
    });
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
        <div className="min-w-0 flex-1">
          <h1 className="doc-title text-[#0B2B33]">
            {language === 'hi' ? 'रूटीन जाँच' : 'Routine check-ups'}
          </h1>
          <p className="doc-small text-[#5B7480]">
            {language === 'hi'
              ? `${activeMember.name} के लिए`
              : `Suggested for ${activeMember.name}`}
          </p>
        </div>
      </header>

      <DoctorPageShell skeletonMode="specialities" language={language}>
        <div className="px-4 py-4 flex flex-col gap-5">
          <section className="flex flex-col gap-2.5">
            {checkupOptions.map((opt) => {
              const specMeta = getSpecialityMeta(opt.specialty);
              const title = language === 'hi' ? opt.titleHi : opt.titleEn;
              const subtitle = language === 'hi' ? opt.subtitleHi : opt.subtitleEn;

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => openCheckupDoctors(opt.specialty, title)}
                  className="w-full min-h-[76px] p-3.5 rounded-[20px] bg-white doc-card-surface flex items-center gap-3.5 text-left cursor-pointer active:scale-[0.99] transition-transform"
                >
                  <ImageSlot
                    slot={specMeta.slotName}
                    ratio="1:1"
                    rounded="md"
                    className="w-12 h-12 shrink-0"
                    iconSize={22}
                    alt={title}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="doc-card-title text-[#0B2B33]">{title}</div>
                    <div className="doc-small text-[#5B7480] mt-0.5">
                      {subtitle}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#0F5C6B] shrink-0" />
                </button>
              );
            })}
          </section>

          <section className="rounded-[20px] p-4 bg-[#EAF7F4] flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-[14px] bg-white flex items-center justify-center shrink-0">
                <Home className="w-5 h-5 text-[#0F5C6B]" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="doc-card-title text-[#0B2B33]">
                  {language === 'hi'
                    ? 'घर पर फुल बॉडी चेकअप जोड़ें'
                    : 'Add a full body checkup at home'}
                </h2>
                <p className="doc-small text-[#5B7480] mt-0.5">
                  {language === 'hi'
                    ? 'सुबह घर से सैंपल कलेक्शन और स्पष्ट रिपोर्ट।'
                    : 'Morning doorstep sample collection with clear reports.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => pushNav({ type: 'tileLanding', tileId: 'fullbody' })}
              className="w-full min-h-[44px] px-4 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
            >
              <span>
                {language === 'hi'
                  ? 'फुल बॉडी चेकअप देखें'
                  : 'Explore full body checkups'}
              </span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </section>
        </div>
      </DoctorPageShell>
    </div>
  );
};

export default DoctorCheckupsPage;
