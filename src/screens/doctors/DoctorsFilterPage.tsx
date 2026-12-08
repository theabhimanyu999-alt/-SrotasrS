import React, { useMemo, useState } from 'react';
import { ArrowLeft, RotateCcw, Search, X } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import {
  DEFAULT_DOCTOR_FILTERS,
  DoctorFilterState,
  filterAndSortDoctors,
  getDoctorClinics,
  getDoctorFeeBounds,
  getPublishedDoctorProfiles,
  getRegionalFilterLanguages,
  hasKnownUserLocation,
  SPECIALITY_TAXONOMY,
} from '../../data/doctorsDiscovery';
import { ConcernChip, DoctorPageShell, Pill } from '../../components/doctors';

export const DoctorsFilterPage: React.FC = () => {
  const {
    language,
    strings,
    selectedPincode,
    savedAddresses,
    doctorFilterState,
    updateDoctorFilterState,
    doctorSortOption,
    popNav,
  } = useApp();

  const docCopy: Record<string, any> = strings.doctorsSection || {};
  const [draft, setDraft] = useState<DoctorFilterState>(() => ({ ...doctorFilterState }));
  const [areaQuery, setAreaQuery] = useState('');

  const allDoctors = getPublishedDoctorProfiles();
  const clinics = getDoctorClinics();
  const feeBounds = useMemo(() => getDoctorFeeBounds(allDoctors), [allDoctors]);
  const locationKnown = useMemo(
    () => hasKnownUserLocation(selectedPincode, savedAddresses),
    [selectedPincode, savedAddresses]
  );

  // Other languages: regional languages spoken by >= 2 doctors; NEVER Hindi or English
  const regionalLanguages = useMemo(
    () => getRegionalFilterLanguages(allDoctors),
    [allDoctors]
  );

  const uniqueLocalities = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    clinics.forEach((c) => {
      if (c.locality && !seen.has(c.locality)) {
        seen.add(c.locality);
        list.push(c.locality);
      }
    });
    return list;
  }, [clinics]);

  const displayedLocalities = useMemo(() => {
    const q = areaQuery.trim().toLowerCase();
    if (!q) return uniqueLocalities;
    return uniqueLocalities.filter((loc) => loc.toLowerCase().includes(q));
  }, [uniqueLocalities, areaQuery]);

  const allFacilities = useMemo(() => {
    const set = new Set<string>();
    clinics.forEach((c) => c.facilities.forEach((f) => set.add(f)));
    return Array.from(set);
  }, [clinics]);

  const previewCount = useMemo(
    () =>
      filterAndSortDoctors(allDoctors, draft, doctorSortOption, {
        userPincode: selectedPincode,
        savedAddresses,
      }).length,
    [allDoctors, draft, doctorSortOption, selectedPincode, savedAddresses]
  );

  const toggleFacility = (facility: string) => {
    setDraft((prev) => {
      const exists = prev.facilities.includes(facility);
      return {
        ...prev,
        facilities: exists
          ? prev.facilities.filter((f) => f !== facility)
          : [...prev.facilities, facility],
      };
    });
  };

  const handleApply = () => {
    updateDoctorFilterState(draft);
    popNav();
  };

  const applyLabel =
    previewCount === 1
      ? docCopy.show1Doctor || 'Show 1 doctor'
      : (docCopy.showXDoctors || 'Show {count} doctors').replace(
          '{count}',
          String(previewCount)
        );

  return (
    <div className="min-h-screen bg-[#F3F9F9] pb-32">
      <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={popNav}
            aria-label="Back"
            className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/10 flex items-center justify-center text-[#0B2B33] shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="doc-title text-[#0B2B33]">
            {docCopy.filtersPageTitle || 'Filters'}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setAreaQuery('');
            setDraft({ ...DEFAULT_DOCTOR_FILTERS });
          }}
          className="min-h-[44px] px-3 rounded-full text-[13px] font-semibold text-[#0F5C6B] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{docCopy.resetBtn || 'Clear all'}</span>
        </button>
      </header>

      <DoctorPageShell skeletonMode="list" language={language}>
        <div className="px-4 py-5 flex flex-col gap-6">
          {/* Speciality */}
          <section className="flex flex-col gap-2.5">
            <h2 className="doc-section text-[#0B2B33]">
              {docCopy.allSpecialitiesTitle || 'Specialities'}
            </h2>
            <div className="flex flex-wrap gap-2">
              <Pill
                label={docCopy.allChip || 'All'}
                selected={draft.specialty === 'All'}
                minHeight
                onClick={() => setDraft((prev) => ({ ...prev, specialty: 'All' }))}
              />
              {SPECIALITY_TAXONOMY.map((spec) => (
                <Pill
                  key={spec.id}
                  label={language === 'hi' ? spec.nameHi : spec.name}
                  selected={draft.specialty === spec.name}
                  minHeight
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      specialty: prev.specialty === spec.name ? 'All' : spec.name,
                    }))
                  }
                />
              ))}
            </div>
          </section>

          {/* Availability */}
          <section className="flex flex-col gap-2.5">
            <h2 className="doc-section text-[#0B2B33]">
              {docCopy.filterAvailabilityHeading || 'Availability'}
            </h2>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'any', label: docCopy.availAny || 'Any upcoming day' },
                  { id: 'today', label: docCopy.availToday || 'Today' },
                  { id: 'tomorrow', label: docCopy.availTomorrow || 'Tomorrow' },
                  { id: 'this_week', label: docCopy.availThisWeek || 'Next 7 days' },
                ] as const
              ).map((opt) => (
                <ConcernChip
                  key={opt.id}
                  label={opt.label}
                  selected={draft.availability === opt.id}
                  onClick={() => setDraft((prev) => ({ ...prev, availability: opt.id }))}
                />
              ))}
            </div>
          </section>

          {/* Gender */}
          <section className="flex flex-col gap-2.5">
            <h2 className="doc-section text-[#0B2B33]">
              {docCopy.filterGenderHeading || 'Gender'}
            </h2>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'any', label: docCopy.genderAny || 'Any' },
                  { id: 'Female', label: docCopy.genderFemale || 'Female' },
                  { id: 'Male', label: docCopy.genderMale || 'Male' },
                ] as const
              ).map((opt) => (
                <ConcernChip
                  key={opt.id}
                  label={opt.label}
                  selected={draft.gender === opt.id}
                  onClick={() => setDraft((prev) => ({ ...prev, gender: opt.id }))}
                />
              ))}
            </div>
          </section>

          {/* Experience */}
          <section className="flex flex-col gap-2.5">
            <h2 className="doc-section text-[#0B2B33]">
              {docCopy.filterExpHeading || 'Experience'}
            </h2>
            <div className="flex flex-wrap gap-2">
              {[
                { val: 0, label: docCopy.expAny || 'Any' },
                { val: 5, label: docCopy.exp5Plus || '5+ years' },
                { val: 10, label: docCopy.exp10Plus || '10+ years' },
                { val: 15, label: docCopy.exp15Plus || '15+ years' },
              ].map((opt) => (
                <ConcernChip
                  key={opt.val}
                  label={opt.label}
                  selected={draft.minExperience === opt.val}
                  onClick={() => setDraft((prev) => ({ ...prev, minExperience: opt.val }))}
                />
              ))}
            </div>
          </section>

          {/* Fee range */}
          <section className="flex flex-col gap-2.5">
            <h2 className="doc-section text-[#0B2B33]">
              {docCopy.filterFeeHeading || 'Consultation fee'}
            </h2>
            <div className="flex flex-wrap gap-2">
              <ConcernChip
                label={docCopy.feeAny || 'All fees'}
                selected={draft.minFee == null && draft.maxFee == null}
                onClick={() =>
                  setDraft((prev) => ({ ...prev, minFee: undefined, maxFee: undefined }))
                }
              />
              {feeBounds.presets.map((preset) => {
                const selected =
                  draft.minFee === preset.min && draft.maxFee === preset.max;
                return (
                  <ConcernChip
                    key={preset.label}
                    label={preset.label}
                    selected={selected}
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        minFee: preset.min,
                        maxFee: preset.max,
                      }))
                    }
                  />
                );
              })}
            </div>
          </section>

          {/* Location: Nearby (if location known) + Areas (search box ONLY if > 10 areas) */}
          <section className="flex flex-col gap-2.5">
            <h2 className="doc-section text-[#0B2B33]">
              {docCopy.filterAreaHeading || 'Location'}
            </h2>

            {uniqueLocalities.length > 10 && (
              <div className="h-11 px-3.5 rounded-full bg-white border border-[#0B2B33]/12 flex items-center gap-2">
                <Search className="w-4 h-4 text-[#5B7480] shrink-0" />
                <input
                  type="text"
                  value={areaQuery}
                  onChange={(e) => setAreaQuery(e.target.value)}
                  placeholder={language === 'hi' ? 'क्षेत्र खोजें' : 'Search area'}
                  className="flex-1 min-w-0 bg-transparent text-[14px] text-[#0B2B33] placeholder:text-[#788F99] focus:outline-none"
                />
                {areaQuery && (
                  <button
                    type="button"
                    onClick={() => setAreaQuery('')}
                    aria-label="Clear area search"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#5B7480] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {locationKnown && (
                <ConcernChip
                  label={docCopy.nearbyWithin5Km || 'Nearby (within 5 km)'}
                  selected={draft.nearbyOnly}
                  onClick={() =>
                    setDraft((prev) => ({ ...prev, nearbyOnly: !prev.nearbyOnly }))
                  }
                />
              )}
              <ConcernChip
                label={docCopy.anyLocality || 'All areas'}
                selected={draft.locality === 'All'}
                onClick={() => setDraft((prev) => ({ ...prev, locality: 'All' }))}
              />
              {displayedLocalities.map((locality) => (
                <ConcernChip
                  key={locality}
                  label={locality}
                  selected={draft.locality === locality}
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      locality: prev.locality === locality ? 'All' : locality,
                    }))
                  }
                />
              ))}
            </div>
          </section>

          {/* Clinic facilities */}
          <section className="flex flex-col gap-2.5">
            <h2 className="doc-section text-[#0B2B33]">
              {docCopy.filterFacilitiesHeading || 'Clinic facilities'}
            </h2>
            <div className="flex flex-wrap gap-2">
              {allFacilities.map((fac) => (
                <ConcernChip
                  key={fac}
                  label={fac}
                  selected={draft.facilities.includes(fac)}
                  onClick={() => toggleFacility(fac)}
                />
              ))}
            </div>
          </section>

          {/* Other languages (regional languages spoken by >= 2 doctors; NEVER Hindi or English) */}
          {regionalLanguages.length > 0 && (
            <section className="flex flex-col gap-2.5">
              <h2 className="doc-section text-[#0B2B33]">
                {docCopy.filterLanguageHeading || 'Other languages'}
              </h2>
              <div className="flex flex-wrap gap-2">
                <ConcernChip
                  label={docCopy.langAny || 'Any'}
                  selected={draft.language === 'any'}
                  onClick={() => setDraft((prev) => ({ ...prev, language: 'any' }))}
                />
                {regionalLanguages.map((lang) => (
                  <ConcernChip
                    key={lang}
                    label={lang}
                    selected={draft.language === lang}
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        language: prev.language === lang ? 'any' : lang,
                      }))
                    }
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </DoctorPageShell>

      {/* Fixed bottom apply bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 flex justify-center pointer-events-none">
        <div className="w-full max-w-[480px] bg-white/95 backdrop-blur-md border-t border-[#0B2B33]/[0.08] px-4 py-3 flex items-center gap-3 pointer-events-auto">
          <button
            type="button"
            onClick={handleApply}
            className="w-full min-h-[48px] rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[14px] font-semibold cursor-pointer active:scale-[0.99]"
          >
            {applyLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DoctorsFilterPage;
