import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  Phone,
  Search,
  Stethoscope,
  X,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import {
  addRecentDoctorSearch,
  clearRecentDoctorSearches,
  DEFAULT_DOCTOR_FILTERS,
  getDoctorClinics,
  getDoctorNextAvailable,
  getRecentDoctorSearches,
  getSearchTypoSuggestion,
  searchDoctorsDirectory,
} from '../../data/doctorsDiscovery';
import {
  ConcernChip,
  DoctorPageShell,
  DoctorRow,
  ImageSlot,
  SectionHeader,
} from '../../components/doctors';

export interface DoctorsSearchPageProps {
  initialQuery?: string;
}

const QUICK_IDEAS = [
  { en: 'Fever', hi: 'बुखार' },
  { en: 'General Physician', hi: 'सामान्य चिकित्सक' },
  { en: 'Green Park', hi: 'ग्रीन पार्क' },
  { en: 'Diabetes', hi: 'मधुमेह' },
  { en: 'Skin rash', hi: 'त्वचा पर दाने' },
];

export const DoctorsSearchPage: React.FC<DoctorsSearchPageProps> = ({
  initialQuery = '',
}) => {
  const {
    language,
    strings,
    selectedPincode,
    savedAddresses,
    popNav,
    pushNav,
    updateDoctorFilterState,
    setDoctorSortOption,
  } = useApp();
  const docCopy: Record<string, any> = strings.doctorsSection || {};
  const inputRef = useRef<HTMLInputElement | null>(null);
  const clinics = getDoctorClinics();

  const [query, setQuery] = useState(initialQuery);
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    getRecentDoctorSearches()
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(timer);
  }, []);

  const results = useMemo(() => searchDoctorsDirectory(query), [query]);
  const typoSuggestion = useMemo(() => getSearchTypoSuggestion(query), [query]);

  const hasQuery = query.trim().length > 0;
  const totalResults =
    results.doctors.length + results.specialities.length + results.concerns.length;

  const nextSlotByDocId = useMemo(() => {
    const map = new Map<string, ReturnType<typeof getDoctorNextAvailable>>();
    for (const d of results.doctors.slice(0, 12)) {
      map.set(d.id, getDoctorNextAvailable(d.id));
    }
    return map;
  }, [results.doctors]);

  const recordAndOpenSpecialty = (specialty: string, term: string, concern?: string) => {
    setRecentSearches(addRecentDoctorSearch(term));
    updateDoctorFilterState({ ...DEFAULT_DOCTOR_FILTERS, specialty });
    setDoctorSortOption('fit');
    pushNav({
      type: 'doctorsList',
      initialSpecialty: specialty,
      initialConcern: concern,
    });
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] pb-24">
      <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-3 flex items-center gap-2.5">
        <button
          type="button"
          onClick={popNav}
          aria-label="Back"
          className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/10 flex items-center justify-center text-[#0B2B33] shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Allowed search #2 */}
        <div className="flex-1 min-w-0 h-11 px-3.5 rounded-full bg-white border border-[#0B2B33]/12 flex items-center gap-2">
          <Search className="w-4 h-4 text-[#5B7480] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={docCopy.searchPlaceholder || 'Search doctors, symptoms'}
            className="flex-1 min-w-0 bg-transparent text-[14px] text-[#0B2B33] placeholder:text-[#788F99] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#5B7480] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      <DoctorPageShell skeletonMode="list" language={language}>
        <div className="px-4 py-4 flex flex-col gap-6">
          {/* Idle: recent searches + try searching */}
          {!hasQuery && (
            <>
              {recentSearches.length > 0 && (
                <section className="flex flex-col gap-3">
                  <SectionHeader
                    title={docCopy.recentSearchesTitle || 'Recent searches'}
                    actionLabel={docCopy.clearLabel || 'Clear'}
                    onAction={() => {
                      clearRecentDoctorSearches();
                      setRecentSearches([]);
                    }}
                  />
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((item) => (
                      <ConcernChip
                        key={item}
                        label={item}
                        icon={<Clock className="w-4 h-4" />}
                        onClick={() => setQuery(item)}
                      />
                    ))}
                  </div>
                </section>
              )}

              <section className="flex flex-col gap-3">
                <SectionHeader title={docCopy.quickIdeasTitle || 'Try searching'} />
                <div className="flex flex-wrap gap-2">
                  {QUICK_IDEAS.map((idea) => {
                    const label = language === 'hi' ? idea.hi : idea.en;
                    return (
                      <ConcernChip
                        key={idea.en}
                        label={label}
                        onClick={() => setQuery(label)}
                      />
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {/* Typo / Hinglish helper banner (e.g. "paralise") */}
          {hasQuery && typoSuggestion && (
            <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
              <div>
                <h2 className="doc-card-title text-[#0B2B33]">
                  {language === 'hi' ? typoSuggestion.titleHi : typoSuggestion.titleEn}
                </h2>
                <p className="doc-body text-[#5B7480] mt-1">
                  {language === 'hi' ? typoSuggestion.subtitleHi : typoSuggestion.subtitleEn}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    recordAndOpenSpecialty(typoSuggestion.suggestedSpecialty, query.trim())
                  }
                  className="min-h-[44px] px-4 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13px] font-semibold cursor-pointer"
                >
                  {typoSuggestion.suggestedSpecialty}
                </button>
                <button
                  type="button"
                  onClick={() => pushNav({ type: 'doctorMatch' })}
                  className="min-h-[44px] px-4 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold cursor-pointer"
                >
                  {docCopy.heroCta || 'Find my doctor'}
                </button>
                {typoSuggestion.showEmergencyLink && (
                  <button
                    type="button"
                    onClick={() => pushNav({ type: 'doctorsEmergency', mode: 'emergency' })}
                    className="min-h-[44px] px-4 rounded-full bg-white border border-[#D64545]/40 text-[#D64545] text-[13px] font-semibold cursor-pointer"
                  >
                    {docCopy.emergencyPageTitle || 'Urgent help'}
                  </button>
                )}
              </div>
            </section>
          )}

          {/* Grouped live results: Specialities, Concerns, Doctors */}
          {hasQuery && totalResults > 0 && (
            <>
              {results.doctors.length > 0 && (
                <section className="flex flex-col gap-2.5">
                  <SectionHeader title={docCopy.matchedDoctorsHeading || 'Doctors'} />
                  <div className="flex flex-col gap-3">
                    {results.doctors.slice(0, 10).map((doc) => (
                      <DoctorRow
                        key={doc.id}
                        doctor={doc}
                        nextSlot={nextSlotByDocId.get(doc.id)}
                        clinics={clinics}
                        userPincode={selectedPincode}
                        savedAddresses={savedAddresses}
                        language={language}
                        onOpenProfile={() => {
                          setRecentSearches(addRecentDoctorSearch(doc.name));
                          pushNav({ type: 'doctorProfile', id: doc.id });
                        }}
                        onNotify={() =>
                          pushNav({ type: 'doctorsNotifyMe', initialTopic: 'specialty' })
                        }
                      />
                    ))}
                  </div>
                </section>
              )}

              {results.specialities.length > 0 && (
                <section className="flex flex-col gap-2.5">
                  <SectionHeader
                    title={docCopy.matchedSpecialitiesHeading || 'Specialities'}
                  />
                  <div className="flex flex-col gap-2">
                    {results.specialities.slice(0, 4).map((spec) => (
                      <button
                        key={spec.id}
                        type="button"
                        onClick={() => recordAndOpenSpecialty(spec.name, spec.name)}
                        className="w-full min-h-[56px] p-3 rounded-[20px] bg-white doc-card-surface flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 shrink-0">
                            <ImageSlot
                              slot={spec.slotName}
                              ratio="1:1"
                              rounded="full"
                              className="w-10 h-10"
                              iconSize={18}
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="doc-card-title text-[#0B2B33]">
                              {language === 'hi' ? spec.nameHi : spec.name}
                            </div>
                            <div className="doc-small text-[#5B7480]">
                              {language === 'hi' ? spec.reasonsLineHi : spec.reasonsLine}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#0F5C6B] shrink-0" />
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {results.concerns.length > 0 && (
                <section className="flex flex-col gap-2.5">
                  <SectionHeader title={docCopy.matchedConcernsHeading || 'Concerns'} />
                  <div className="flex flex-wrap gap-2">
                    {results.concerns.slice(0, 8).map((c) => (
                      <ConcernChip
                        key={`${c.specialty}-${c.label}`}
                        label={language === 'hi' ? c.labelHi : c.label}
                        icon={<Stethoscope className="w-4 h-4" />}
                        onClick={() =>
                          recordAndOpenSpecialty(
                            c.specialty,
                            language === 'hi' ? c.labelHi : c.label,
                            language === 'hi' ? c.labelHi : c.label
                          )
                        }
                      />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}

          {/* Calm no-result fallback: "Not what you meant?" */}
          {hasQuery && totalResults === 0 && !typoSuggestion && (
            <div className="py-6 flex flex-col items-center text-center gap-4">
              <div className="w-36">
                <ImageSlot slot="empty_no_doctors" ratio="4:3" rounded="md" className="w-full" />
              </div>
              <div className="max-w-[300px]">
                <h2 className="doc-title text-[#0B2B33]">
                  {docCopy.searchEmptyTitle || 'We could not find that'}
                </h2>
                <p className="doc-body text-[#5B7480] mt-1">
                  {docCopy.searchEmptySub ||
                    'Try Doctor Match or speak to a care advisor.'}
                </p>
              </div>
              <div className="flex flex-col w-full max-w-[280px] gap-2.5">
                <button
                  type="button"
                  onClick={() => pushNav({ type: 'doctorMatch' })}
                  className="w-full min-h-[44px] px-4 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[14px] font-semibold cursor-pointer"
                >
                  {docCopy.heroCta || 'Find my doctor'}
                </button>
                <button
                  type="button"
                  onClick={() => pushNav({ type: 'callbackPage', initialTopic: 'Doctor' })}
                  className="w-full min-h-[44px] px-4 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[14px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>{docCopy.helplineCallAdvisor || docCopy.helpChoosingTitle || 'Speak to a care advisor'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    pushNav({ type: 'doctorsNotifyMe', initialTopic: 'specialty' })
                  }
                  className="w-full min-h-[44px] px-4 rounded-full bg-white border border-[#0B2B33]/12 text-[#0B2B33] text-[14px] font-semibold cursor-pointer"
                >
                  {docCopy.notifyMeBtn || 'Notify me'}
                </button>
              </div>
            </div>
          )}
        </div>
      </DoctorPageShell>
    </div>
  );
};

export default DoctorsSearchPage;
