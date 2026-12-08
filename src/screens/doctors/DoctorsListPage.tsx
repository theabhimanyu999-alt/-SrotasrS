import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import dataService from '../../data/dataService';
import {
  DEFAULT_DOCTOR_FILTERS,
  filterAndSortDoctors,
  getDoctorClinics,
  getDoctorNextAvailable,
  getPublishedDoctorProfiles,
  getSpecialityMeta,
  hasKnownUserLocation,
} from '../../data/doctorsDiscovery';
import {
  ConcernChip,
  DoctorPageShell,
  DoctorRow,
  QuickFindChip,
} from '../../components/doctors';

export interface DoctorsListPageProps {
  initialSpecialty?: string;
  initialLocality?: string;
  initialConcern?: string;
}

export const DoctorsListPage: React.FC<DoctorsListPageProps> = ({
  initialSpecialty,
  initialLocality,
  initialConcern,
}) => {
  const {
    language,
    strings,
    selectedPincode,
    savedAddresses,
    doctorFilterState,
    updateDoctorFilterState,
    resetDoctorFilterState,
    doctorSortOption,
    popNav,
    pushNav,
    resetNav,
    setActiveTab,
  } = useApp();

  const docCopy: Record<string, any> = strings.doctorsSection || {};
  const allDoctors = getPublishedDoctorProfiles();
  const clinics = getDoctorClinics();

  const [showInlineSearch, setShowInlineSearch] = useState(false);
  const [inlineQuery, setInlineQuery] = useState('');
  const [activeConcern, setActiveConcern] = useState<string | undefined>(initialConcern);

  const locationKnown = useMemo(
    () => hasKnownUserLocation(selectedPincode, savedAddresses),
    [selectedPincode, savedAddresses]
  );

  const isAreaServiceable = useMemo(() => {
    if (!selectedPincode) return true;
    return dataService.isPincodeServiceable(selectedPincode);
  }, [selectedPincode]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (doctorFilterState.specialty !== 'All') count += 1;
    if (doctorFilterState.locality !== 'All') count += 1;
    if (doctorFilterState.availability !== 'any') count += 1;
    if (doctorFilterState.gender !== 'any') count += 1;
    if (doctorFilterState.language !== 'any') count += 1;
    if (doctorFilterState.minFee != null || doctorFilterState.maxFee != null) count += 1;
    if (doctorFilterState.minExperience > 0) count += 1;
    if (doctorFilterState.facilities.length > 0) count += 1;
    if (doctorFilterState.nearbyOnly) count += 1;
    return count;
  }, [doctorFilterState]);

  const doctors = useMemo(() => {
    const raw = filterAndSortDoctors(allDoctors, doctorFilterState, doctorSortOption, {
      preferredSpecialty:
        doctorFilterState.specialty !== 'All'
          ? doctorFilterState.specialty
          : initialSpecialty,
      preferredLocality:
        doctorFilterState.locality !== 'All'
          ? doctorFilterState.locality
          : initialLocality,
      userPincode: selectedPincode,
      savedAddresses,
    });
    const q = inlineQuery.trim().toLowerCase();
    const seen = new Set<string>();
    return raw.filter((d) => {
      if (seen.has(d.id)) return false;
      seen.add(d.id);
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.clinicName.toLowerCase().includes(q) ||
        d.locality.toLowerCase().includes(q) ||
        d.metro.toLowerCase().includes(q) ||
        d.clinicalSpecialty.toLowerCase().includes(q)
      );
    });
  }, [
    allDoctors,
    doctorFilterState,
    doctorSortOption,
    initialSpecialty,
    initialLocality,
    selectedPincode,
    savedAddresses,
    inlineQuery,
  ]);

  const nextSlotByDocId = useMemo(() => {
    const map = new Map<string, ReturnType<typeof getDoctorNextAvailable>>();
    for (const d of doctors) {
      map.set(d.id, getDoctorNextAvailable(d.id));
    }
    return map;
  }, [doctors]);

  const areaLabel = useMemo(() => {
    if (doctorFilterState.locality && doctorFilterState.locality !== 'All') {
      return doctorFilterState.locality;
    }
    const clinic = clinics.find((c) => c.pincode === selectedPincode);
    if (clinic?.locality) return clinic.locality;
    return language === 'hi' ? 'साउथ दिल्ली' : 'South Delhi';
  }, [doctorFilterState.locality, clinics, selectedPincode, language]);

  const pageTitle = useMemo(() => {
    if (activeConcern) {
      return language === 'hi'
        ? `${activeConcern} के लिए डॉक्टर` // needs translator review
        : `Doctors for ${activeConcern}`;
    }
    if (doctorFilterState.specialty && doctorFilterState.specialty !== 'All') {
      const spec = getSpecialityMeta(doctorFilterState.specialty);
      const specName = language === 'hi' ? spec.nameHi : spec.name;
      return language === 'hi'
        ? `${areaLabel} के पास ${specName}` // needs translator review
        : `${specName} near ${areaLabel}`;
    }
    return language === 'hi'
      ? `${areaLabel} के पास डॉक्टर` // needs translator review
      : `Doctors near ${areaLabel}`;
  }, [
    activeConcern,
    doctorFilterState.specialty,
    areaLabel,
    language,
  ]);

  const handleResetAll = () => {
    setInlineQuery('');
    setShowInlineSearch(false);
    setActiveConcern(undefined);
    updateDoctorFilterState({ ...DEFAULT_DOCTOR_FILTERS });
  };

  const emptyState = useMemo(() => {
    if (!isAreaServiceable && activeFilterCount === 0 && !inlineQuery.trim()) {
      return {
        slot: 'empty_no_doctors',
        title: docCopy.noAreaDoctorsTitle || 'Doctors are not in your area yet.',
        subtitle:
          docCopy.noAreaDoctorsSub ||
          'Share your pincode and we will let you know when nearby clinics open.',
        primaryLabel: docCopy.notifyMeBtn || 'Notify me',
        onPrimary: () =>
          pushNav({ type: 'doctorsNotifyMe', initialTopic: 'more_clinics' }),
        secondaryLabel: docCopy.seeAllDoctorsBtn || 'See all doctors',
        onSecondary: () => {
          setInlineQuery('');
          resetDoctorFilterState();
        },
      };
    }

    if (doctors.length === 0) {
      return {
        slot: 'empty_no_doctors',
        title: docCopy.noDoctorsTitle || 'No doctors match your filters',
        subtitle:
          docCopy.noDoctorsSub ||
          'Try widening one filter or ask us to notify you when new slots open.',
        primaryLabel: docCopy.widenFiltersBtn || 'Widen filters',
        onPrimary: () => {
          setInlineQuery('');
          setActiveConcern(undefined);
          resetDoctorFilterState();
        },
        secondaryLabel: docCopy.notifyMeBtn || 'Notify me',
        onSecondary: () => pushNav({ type: 'doctorsNotifyMe', initialTopic: 'specialty' }),
      };
    }
    return undefined;
  }, [
    isAreaServiceable,
    activeFilterCount,
    inlineQuery,
    doctors.length,
    docCopy,
    pushNav,
    resetDoctorFilterState,
  ]);

  const hasResettableState = activeFilterCount > 0 || inlineQuery.trim().length > 0;

  return (
    <div className="min-h-screen bg-[#F3F9F9] pb-24">
      <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={popNav}
              aria-label="Back"
              className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/10 flex items-center justify-center text-[#0B2B33] shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="doc-title text-[20px] leading-[26px] text-[#0B2B33]">
                {pageTitle}
              </h1>
              <p className="doc-small text-[#5B7480] tabular-nums">
                {doctors.length === 1
                  ? language === 'hi'
                    ? '1 डॉक्टर आपके पास' // needs translator review
                    : '1 doctor near you'
                  : language === 'hi'
                  ? `${doctors.length} डॉक्टर आपके पास` // needs translator review
                  : `${doctors.length} doctors near you`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setShowInlineSearch((prev) => {
                  if (prev) setInlineQuery('');
                  return !prev;
                });
              }}
              aria-label={docCopy.searchBtn || 'Filter by doctor or clinic name'}
              className={`w-11 h-11 rounded-full flex items-center justify-center cursor-pointer ${
                showInlineSearch || inlineQuery.trim()
                  ? 'bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]'
                  : 'bg-white text-[#0B2B33] border border-[#0B2B33]/12'
              }`}
            >
              {showInlineSearch ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => pushNav({ type: 'doctorsSort' })}
              className="min-h-[44px] px-3 rounded-full bg-white border border-[#0B2B33]/12 text-[#0B2B33] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-[#0F5C6B]" />
              <span>{docCopy.sortBtn || 'Sort'}</span>
            </button>

            <button
              type="button"
              onClick={() => pushNav({ type: 'doctorsFilters' })}
              className={`min-h-[44px] px-3 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                activeFilterCount > 0
                  ? 'bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]'
                  : 'bg-white text-[#0B2B33] border border-[#0B2B33]/12'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>
                {docCopy.filtersBtn || 'Filters'}
                {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </span>
            </button>
          </div>
        </div>

        {/* Allowed search #5: inline doctor / clinic name filter */}
        {showInlineSearch && (
          <div className="h-11 px-3.5 rounded-full bg-white border border-[#0B2B33]/12 flex items-center gap-2">
            <Search className="w-4 h-4 text-[#5B7480] shrink-0" />
            <input
              type="text"
              value={inlineQuery}
              onChange={(e) => setInlineQuery(e.target.value)}
              placeholder={
                language === 'hi'
                  ? 'डॉक्टर या क्लिनिक का नाम लिखें'
                  : 'Filter by doctor or clinic name'
              }
              className="flex-1 min-w-0 bg-transparent text-[14px] text-[#0B2B33] placeholder:text-[#788F99] focus:outline-none"
            />
            {inlineQuery && (
              <button
                type="button"
                onClick={() => setInlineQuery('')}
                aria-label="Clear filter"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#5B7480] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* Horizontal quick toggles: Today, Female doctor, Nearby (when location known), plus Reset & removable concern chip */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {activeConcern && (
            <ConcernChip
              label={activeConcern}
              selected
              icon={<X className="w-3.5 h-3.5" />}
              onClick={() => setActiveConcern(undefined)}
            />
          )}

          <QuickFindChip
            label={docCopy.todayChip || 'Today'}
            selected={doctorFilterState.availability === 'today'}
            onClick={() =>
              updateDoctorFilterState({
                availability: doctorFilterState.availability === 'today' ? 'any' : 'today',
              })
            }
          />
          <QuickFindChip
            label={docCopy.femaleChip || 'Female doctor'}
            selected={doctorFilterState.gender === 'Female'}
            onClick={() =>
              updateDoctorFilterState({
                gender: doctorFilterState.gender === 'Female' ? 'any' : 'Female',
              })
            }
          />
          {locationKnown && (
            <QuickFindChip
              label={docCopy.nearbyChip || 'Nearby'}
              selected={doctorFilterState.nearbyOnly}
              onClick={() =>
                updateDoctorFilterState({
                  nearbyOnly: !doctorFilterState.nearbyOnly,
                })
              }
            />
          )}
          {hasResettableState && (
            <ConcernChip
              label={docCopy.resetBtn || 'Clear all'}
              icon={<X className="w-3.5 h-3.5" />}
              onClick={handleResetAll}
            />
          )}
        </div>
      </header>

      <DoctorPageShell
        skeletonMode="list"
        empty={emptyState}
        onGoToDoctors={() => {
          resetNav();
          setActiveTab('doctors');
        }}
        language={language}
      >
        <div className="px-4 py-4 flex flex-col gap-3">
          {doctors.map((doc) => (
            <DoctorRow
              key={doc.id}
              doctor={doc}
              nextSlot={nextSlotByDocId.get(doc.id)}
              clinics={clinics}
              userPincode={selectedPincode}
              savedAddresses={savedAddresses}
              language={language}
              onOpenProfile={() => pushNav({ type: 'doctorProfile', id: doc.id })}
              onNotify={() => pushNav({ type: 'doctorsNotifyMe', initialTopic: 'specialty' })}
            />
          ))}
        </div>
      </DoctorPageShell>
    </div>
  );
};

export default DoctorsListPage;
