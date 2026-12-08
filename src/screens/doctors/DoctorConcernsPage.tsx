import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search, UserPlus, Users, X } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import {
  computeAgeFromDob,
  DEFAULT_DOCTOR_FILTERS,
  DOCTOR_REASONS,
  DoctorReasonId,
  getConcernsForReason,
} from '../../data/doctorsDiscovery';
import { ConcernCard, DoctorPageShell } from '../../components/doctors';

export interface DoctorConcernsPageProps {
  reasonId?: DoctorReasonId | 'all';
  title?: string;
}

export const DoctorConcernsPage: React.FC<DoctorConcernsPageProps> = ({
  reasonId = 'all',
  title,
}) => {
  const {
    language,
    strings,
    user,
    familyMembers,
    activePatient,
    setActivePatient,
    popNav,
    pushNav,
    updateDoctorFilterState,
    setDoctorSortOption,
  } = useApp();

  const docCopy: Record<string, any> = strings.doctorsSection || {};
  const [query, setQuery] = useState('');

  // Resolve household members + ages for Child's health "Who first" check
  const householdPeople = useMemo(() => {
    const primaryName = user?.name || 'Self';
    const selfAge = computeAgeFromDob((user as any)?.dob) ?? (user as any)?.age;
    const list: Array<{ name: string; relation: string; age?: number }> = [
      { name: primaryName, relation: language === 'hi' ? 'स्वयं' : 'Self', age: selfAge },
    ];
    for (const fm of familyMembers || []) {
      if (!fm?.name || list.some((p) => p.name.toLowerCase() === fm.name.toLowerCase())) {
        continue;
      }
      const age = computeAgeFromDob((fm as any)?.dob) ?? (fm as any)?.age;
      list.push({ name: fm.name, relation: fm.relation || 'Family', age });
    }
    return list;
  }, [user, familyMembers, language]);

  const activePerson = useMemo(
    () =>
      householdPeople.find(
        (p) => p.name.toLowerCase() === (activePatient || '').toLowerCase()
      ) || householdPeople[0],
    [householdPeople, activePatient]
  );

  const isActiveMemberChild = activePerson?.age != null && activePerson.age <= 17;
  const [childMemberConfirmed, setChildMemberConfirmed] = useState(
    reasonId !== 'child' || isActiveMemberChild
  );

  const needsWhoFirstStep = reasonId === 'child' && !childMemberConfirmed;

  const reasonMeta = useMemo(
    () => DOCTOR_REASONS.find((r) => r.id === reasonId),
    [reasonId]
  );

  const headerTitle = useMemo(() => {
    if (title) return title;
    if (reasonMeta) return language === 'hi' ? reasonMeta.titleHi : reasonMeta.titleEn;
    return language === 'hi' ? 'सभी समस्याएं' : 'All concerns';
  }, [title, reasonMeta, language]);

  const baseConcerns = useMemo(
    () => getConcernsForReason(reasonId),
    [reasonId]
  );

  const filteredConcerns = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return baseConcerns;
    return baseConcerns.filter((item) => {
      const enMatch = item.label.toLowerCase().includes(q);
      const hiMatch = item.labelHi.toLowerCase().includes(q);
      const specMatch = item.specialty.toLowerCase().includes(q);
      return enMatch || hiMatch || specMatch;
    });
  }, [baseConcerns, query]);

  const openListForConcern = (specialty: string, concernLabel: string) => {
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
      <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-3 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={popNav}
            aria-label="Back"
            className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/10 flex items-center justify-center text-[#0B2B33] shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="doc-title text-[#0B2B33]">{headerTitle}</h1>
          </div>
        </div>

        {!needsWhoFirstStep && (
          <div className="h-12 px-3.5 rounded-full bg-white border border-[#0B2B33]/12 flex items-center gap-2.5">
            <Search className="w-4 h-4 text-[#0F5C6B] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={docCopy.searchSymptomPlaceholder || 'Search a symptom'}
              className="flex-1 min-w-0 bg-transparent text-[14px] text-[#0B2B33] placeholder:text-[#788F99] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#5B7480] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </header>

      <DoctorPageShell skeletonMode="specialities" language={language}>
        <div className="px-4 py-4 flex flex-col gap-5">
          {needsWhoFirstStep ? (
            <section className="flex flex-col gap-3">
              <div className="rounded-[20px] p-4 bg-white doc-card-surface flex items-start gap-3">
                <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5 text-[#0F5C6B]" />
                </div>
                <div className="min-w-0">
                  <h2 className="doc-card-title text-[#0B2B33]">
                    {language === 'hi' ? 'पहले सदस्य चुनें' : 'Who is this visit for?'}
                  </h2>
                  <p className="doc-small text-[#5B7480] mt-0.5">
                    {language === 'hi'
                      ? 'बच्चे को चुनें या परिवार में बच्चा जोड़ें।'
                      : 'Pick a family member or add a child.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                {householdPeople.map((person) => {
                  const isChild = person.age != null && person.age <= 17;
                  return (
                    <button
                      key={person.name}
                      type="button"
                      onClick={() => {
                        setActivePatient(person.name);
                        setChildMemberConfirmed(true);
                      }}
                      className="w-full min-h-[56px] px-4 py-3 rounded-[20px] bg-white doc-card-surface flex items-center justify-between gap-3 text-left cursor-pointer active:scale-[0.99]"
                    >
                      <div className="min-w-0">
                        <div className="doc-card-title text-[#0B2B33]">
                          {person.name}
                        </div>
                        <div className="doc-small text-[#5B7480] mt-0.5 tabular-nums">
                          {person.relation}
                          {person.age != null ? ` · ${person.age} yrs` : ''}
                        </div>
                      </div>
                      <span className="text-[12.5px] font-semibold text-[#0F5C6B] shrink-0">
                        {isChild
                          ? language === 'hi'
                            ? 'चुनें'
                            : 'Select'
                          : language === 'hi'
                          ? 'आगे बढ़ें'
                          : 'Continue'}
                      </span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => pushNav({ type: 'profileSubpage', page: 'family' })}
                  className="w-full min-h-[52px] px-4 py-3 rounded-[20px] bg-[#EAF7F4] text-[#0F5C6B] font-semibold text-[14px] flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
                >
                  <UserPlus className="w-4 h-4 shrink-0" />
                  <span>{language === 'hi' ? 'बच्चे को जोड़ें' : 'Add a child'}</span>
                </button>
              </div>
            </section>
          ) : (
            <>
              {filteredConcerns.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {filteredConcerns.map((item) => (
                    <ConcernCard
                      key={item.id}
                      layout="grid"
                      label={language === 'hi' ? item.labelHi : item.label}
                      specialty={item.specialty}
                      language={language}
                      onClick={() =>
                        openListForConcern(
                          item.specialty,
                          language === 'hi' ? item.labelHi : item.label
                        )
                      }
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-[20px] p-6 bg-white doc-card-surface text-center flex flex-col items-center gap-2">
                  <p className="doc-card-title text-[#0B2B33]">
                    {language === 'hi'
                      ? 'कोई मिलती हुई समस्या नहीं मिली।'
                      : 'No matching concern found.'}
                  </p>
                  <p className="doc-small text-[#5B7480]">
                    {language === 'hi'
                      ? 'डॉक्टर मैच से 3 आसान सवालों में सही डॉक्टर चुनें।'
                      : 'Try Doctor Match to find the right clinic doctor in 3 quick steps.'}
                  </p>
                </div>
              )}

              <div className="pt-1 flex justify-center">
                <button
                  type="button"
                  onClick={() => pushNav({ type: 'doctorMatch' })}
                  className="min-h-[44px] px-4 rounded-full text-[13.5px] font-semibold text-[#0F5C6B] cursor-pointer hover:underline"
                >
                  {language === 'hi'
                    ? 'पक्का नहीं? डॉक्टर मैच आज़माएं'
                    : docCopy.notSureTryMatch || 'Not sure? Try Doctor Match'}
                </button>
              </div>
            </>
          )}
        </div>
      </DoctorPageShell>
    </div>
  );
};

export default DoctorConcernsPage;
