import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronRight,
  LayoutGrid,
  List,
  Search,
  X,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import dataService from '../../data/dataService';
import { SROTAS_CONFIG } from '../../config/features';
import {
  BODY_MAP_REGIONS,
  BodyRegionId,
  BodySymptomOption,
  DEFAULT_DOCTOR_FILTERS,
  DoctorMatchInput,
  evaluateDoctorMatch,
  getDoctorClinics,
  getDoctorNextAvailable,
  RED_FLAG_WARNINGS,
} from '../../data/doctorsDiscovery';
import {
  ConcernChip,
  DoctorPageShell,
  DoctorRow,
  FamilyRow,
  ImageSlot,
  SectionHeader,
  SpecialityTile,
  StepperHeader,
} from '../../components/doctors';
import type { FamilyRowMember } from '../../components/doctors/FamilyRow';
import { formatPrice } from '../../utils/formatters';

export interface DoctorMatchPageProps {
  initialMemberId?: string;
  initialReportId?: string;
  initialConcern?: string;
  initialRegion?: BodyRegionId;
}

function computeAgeFromDob(dob?: string): number | undefined {
  if (!dob) return undefined;
  const parsed = Date.parse(dob);
  if (Number.isNaN(parsed)) return undefined;
  const diff = Date.now() - parsed;
  return Math.max(0, Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000)));
}

export const DoctorMatchPage: React.FC<DoctorMatchPageProps> = ({
  initialMemberId,
  initialReportId,
  initialConcern,
  initialRegion,
}) => {
  const {
    language,
    strings,
    user,
    familyMembers,
    activePatient,
    selectedPincode,
    savedAddresses,
    popNav,
    pushNav,
    updateDoctorFilterState,
    setDoctorSortOption,
  } = useApp();

  const docCopy: Record<string, any> = strings.doctorsSection || {};
  const quickFeeCap = SROTAS_CONFIG.decisions.doctorQuickFeeCap || 700;
  const clinics = getDoctorClinics();

  const householdMembers = useMemo(() => {
    const primaryName = user?.name || 'Rahul Sharma';
    const base: Array<FamilyRowMember & { age?: number; gender?: string }> = [
      {
        key: primaryName,
        name: primaryName,
        relation: 'Self',
        age: computeAgeFromDob(user?.dob),
        gender: user?.gender,
      },
    ];
    for (const fm of familyMembers || []) {
      if (fm?.name && !base.some((m) => m.name.toLowerCase() === fm.name.toLowerCase())) {
        base.push({
          key: fm.name,
          name: fm.name,
          relation: fm.relation,
          age: computeAgeFromDob(fm.dob),
          gender: fm.gender,
        });
      }
    }
    return base;
  }, [user, familyMembers]);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(initialRegion || initialConcern ? 2 : 1);
  const [selectedMemberKey, setSelectedMemberKey] = useState<string>(
    initialMemberId || activePatient || householdMembers[0]?.key || 'Rahul Sharma'
  );
  const [selectedRegion, setSelectedRegion] = useState<BodyRegionId>(
    initialRegion || 'whole_body'
  );
  const [showAsList, setShowAsList] = useState(false);
  const [symptomQuery, setSymptomQuery] = useState('');

  const activeRegionMeta = useMemo(
    () => BODY_MAP_REGIONS.find((r) => r.id === selectedRegion) || BODY_MAP_REGIONS[8],
    [selectedRegion]
  );

  const displayedSymptoms = useMemo(() => {
    const q = symptomQuery.trim().toLowerCase();
    if (!q || activeRegionMeta.symptoms.length <= 8) return activeRegionMeta.symptoms;
    return activeRegionMeta.symptoms.filter(
      (sym) =>
        sym.label.toLowerCase().includes(q) || sym.labelHi.toLowerCase().includes(q)
    );
  }, [activeRegionMeta.symptoms, symptomQuery]);

  const [selectedSymptoms, setSelectedSymptoms] = useState<BodySymptomOption[]>(() => {
    if (!initialConcern) return [];
    const match = BODY_MAP_REGIONS.flatMap((r) => r.symptoms).find(
      (s) => s.label.toLowerCase() === initialConcern.toLowerCase()
    );
    return match ? [match] : [];
  });

  const [durationKey, setDurationKey] = useState<DoctorMatchInput['durationKey']>('few_days');
  const [selectedRedFlags, setSelectedRedFlags] = useState<string[]>([]);
  const [refineFemale, setRefineFemale] = useState(false);
  const [refineToday, setRefineToday] = useState(false);
  const [refineUnderFee, setRefineUnderFee] = useState(false);

  const selectedMember = useMemo(
    () =>
      householdMembers.find((m) => m.key === selectedMemberKey) || householdMembers[0],
    [householdMembers, selectedMemberKey]
  );

  const evaluation = useMemo(
    () =>
      evaluateDoctorMatch({
        memberName: selectedMember?.name,
        memberAge: selectedMember?.age,
        memberGender: selectedMember?.gender,
        regionId: selectedRegion,
        symptoms: selectedSymptoms,
        durationKey,
        reportHintKey: initialReportId,
        refineFemale,
        refineToday,
        refineMaxFee: refineUnderFee ? quickFeeCap : undefined,
      }),
    [
      selectedMember,
      selectedRegion,
      selectedSymptoms,
      durationKey,
      initialReportId,
      refineFemale,
      refineToday,
      refineUnderFee,
      quickFeeCap,
    ]
  );

  const resultDoctors = useMemo(() => {
    const seen = new Set<string>();
    const unique = [];
    for (const d of evaluation.doctors) {
      if (!seen.has(d.id)) {
        seen.add(d.id);
        unique.push(d);
      }
    }
    return unique;
  }, [evaluation.doctors]);

  const suggestedPackages = useMemo(() => {
    if (!SROTAS_CONFIG.decisions.showMatchSuggestedTests) return [];
    return evaluation.suggestedPackageIds
      .map((id) => dataService.getPackageById(id))
      .filter(Boolean)
      .slice(0, 2);
  }, [evaluation.suggestedPackageIds]);

  const toggleSymptom = (sym: BodySymptomOption) => {
    setSelectedSymptoms((prev) => {
      const exists = prev.some((s) => s.id === sym.id);
      if (exists) return prev.filter((s) => s.id !== sym.id);
      if (prev.length >= 3) return [...prev.slice(1), sym];
      return [...prev, sym];
    });
  };

  const toggleRedFlag = (id: string) => {
    setSelectedRedFlags((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleBack = () => {
    if (step === 1) {
      popNav();
      return;
    }
    setStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3) : 1));
  };

  const stepLabel =
    step === 1
      ? docCopy.matchStep1Label || 'Step 1 of 3 · Person & area'
      : step === 2
      ? docCopy.matchStep2Label || 'Step 2 of 3 · Symptoms'
      : step === 3
      ? docCopy.matchStep3Label || 'Step 3 of 3 · Safety check'
      : undefined;

  const hasHelplineFlag = selectedRedFlags.some(
    (id) => RED_FLAG_WARNINGS.find((rf) => rf.id === id)?.isHelpline
  );

  const openSeeAllForMatched = () => {
    updateDoctorFilterState({
      ...DEFAULT_DOCTOR_FILTERS,
      specialty: evaluation.primarySpecialty.name,
      gender: refineFemale ? 'Female' : 'any',
      availability: refineToday ? 'today' : 'any',
      maxFee: refineUnderFee ? quickFeeCap : undefined,
    });
    setDoctorSortOption('fit');
    pushNav({
      type: 'doctorsList',
      initialSpecialty: evaluation.primarySpecialty.name,
    });
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] pb-28">
      <StepperHeader
        title={docCopy.doctorMatchPageTitle || 'Doctor Match'}
        stepLabel={stepLabel}
        currentStep={step <= 3 ? step : 3}
        totalDots={3}
        onBack={handleBack}
      />

      <DoctorPageShell skeletonMode="wizard" language={language}>
        <div className="px-4 py-5 flex flex-col gap-5">
          {/* STEP 1: Person & body area */}
          {step === 1 && (
            <>
              <div>
                <h2 className="doc-title text-[#0B2B33]">
                  {docCopy.matchStep1Title || 'Who needs care?'}
                </h2>
                <p className="doc-body text-[#5B7480] mt-1">
                  {docCopy.matchStep1Sub || 'Pick a member, then tap one body area.'}
                </p>
              </div>

              <FamilyRow
                members={householdMembers}
                selectedKey={selectedMemberKey}
                addLabel={docCopy.addMemberLabel || 'Add'}
                onSelectMember={(m) => setSelectedMemberKey(m.key)}
                onAddMember={() => pushNav({ type: 'profileSubpage', page: 'family' })}
              />

              <div className="flex items-center justify-between gap-2">
                <h3 className="doc-card-title text-[#0B2B33]">
                  {docCopy.matchStep1AreaTitle || 'Where is the problem?'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAsList((prev) => !prev)}
                  className="min-h-[40px] px-3 rounded-full bg-white border border-[#0B2B33]/12 text-[#0F5C6B] doc-small font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  {showAsList ? <LayoutGrid className="w-4 h-4" /> : <List className="w-4 h-4" />}
                  <span>
                    {showAsList
                      ? docCopy.showAsTilesBtn || 'Show body areas'
                      : docCopy.showAsListBtn || 'Show as list'}
                  </span>
                </button>
              </div>

              {!showAsList ? (
                <div className="grid grid-cols-3 gap-2.5">
                  {BODY_MAP_REGIONS.map((region) => (
                    <SpecialityTile
                      key={region.id}
                      slotName={region.slotName}
                      label={language === 'hi' ? region.labelHi : region.label}
                      selected={selectedRegion === region.id}
                      onClick={() => {
                        setSelectedRegion(region.id);
                        setSelectedSymptoms([]);
                        setSymptomQuery('');
                        setStep(2);
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {BODY_MAP_REGIONS.map((region) => {
                    const selected = selectedRegion === region.id;
                    return (
                      <button
                        key={region.id}
                        type="button"
                        onClick={() => {
                          setSelectedRegion(region.id);
                          setSelectedSymptoms([]);
                          setSymptomQuery('');
                          setStep(2);
                        }}
                        className={`w-full min-h-[56px] px-4 py-3 rounded-[20px] flex items-center justify-between gap-3 text-left cursor-pointer ${
                          selected
                            ? 'bg-[#EAF7F4] border border-[#0F5C6B]'
                            : 'bg-white doc-card-surface'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 shrink-0">
                            <ImageSlot
                              slot={region.slotName}
                              ratio="1:1"
                              rounded="full"
                              className="w-10 h-10"
                              iconSize={18}
                            />
                          </div>
                          <span className="doc-card-title text-[#0B2B33]">
                            {language === 'hi' ? region.labelHi : region.label}
                          </span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#0F5C6B] shrink-0" />
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* STEP 2: Up to 3 symptoms + 4 durations (search input ONLY if symptoms.length > 8) */}
          {step === 2 && (
            <>
              <div>
                <h2 className="doc-title text-[#0B2B33]">
                  {docCopy.matchStep2Title || 'What are you experiencing?'}
                </h2>
                <p className="doc-body text-[#5B7480] mt-1">
                  {docCopy.matchStep2Sub || 'Pick up to 3 symptoms and duration.'}
                </p>
              </div>

              {activeRegionMeta.symptoms.length > 8 && (
                <div className="h-11 px-3.5 rounded-full bg-white border border-[#0B2B33]/12 flex items-center gap-2">
                  <Search className="w-4 h-4 text-[#5B7480] shrink-0" />
                  <input
                    type="text"
                    value={symptomQuery}
                    onChange={(e) => setSymptomQuery(e.target.value)}
                    placeholder={docCopy.searchSymptomPlaceholder || 'Search a symptom'}
                    className="flex-1 min-w-0 bg-transparent text-[14px] text-[#0B2B33] placeholder:text-[#788F99] focus:outline-none"
                  />
                  {symptomQuery && (
                    <button
                      type="button"
                      onClick={() => setSymptomQuery('')}
                      aria-label="Clear symptom search"
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[#5B7480] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}

              <section className="flex flex-col gap-2.5">
                <div className="doc-small text-[#5B7480] font-semibold">
                  {language === 'hi' ? activeRegionMeta.labelHi : activeRegionMeta.label} ·{' '}
                  {docCopy.pickUpTo3Symptoms || 'Pick up to 3 symptoms'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {displayedSymptoms.map((sym) => {
                    const selected = selectedSymptoms.some((s) => s.id === sym.id);
                    return (
                      <ConcernChip
                        key={sym.id}
                        label={language === 'hi' ? sym.labelHi : sym.label}
                        selected={selected}
                        onClick={() => toggleSymptom(sym)}
                      />
                    );
                  })}
                </div>
              </section>

              <section className="flex flex-col gap-2.5">
                <div className="doc-small text-[#5B7480] font-semibold">
                  {docCopy.durationLabel || 'How long has this lasted?'}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'today', label: docCopy.durationToday || 'Today' },
                      { id: 'few_days', label: docCopy.durationFewDays || '2 to 3 days' },
                      { id: 'week_plus', label: docCopy.durationWeekPlus || 'About a week' },
                      { id: 'ongoing', label: docCopy.durationOngoing || 'Over a month' },
                    ] as const
                  ).map((dur) => {
                    const active = durationKey === dur.id;
                    return (
                      <button
                        key={dur.id}
                        type="button"
                        onClick={() => setDurationKey(dur.id)}
                        className={`min-h-[44px] px-3.5 rounded-full text-[13px] font-semibold cursor-pointer ${
                          active
                            ? 'bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]'
                            : 'bg-white text-[#0B2B33] border border-[#0B2B33]/12'
                        }`}
                      >
                        {dur.label}
                      </button>
                    );
                  })}
                </div>
              </section>

              <button
                type="button"
                onClick={() => setStep(3)}
                className="w-full min-h-[48px] rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[14px] font-semibold cursor-pointer active:scale-[0.99]"
              >
                {language === 'hi' ? 'आगे बढ़ें' : 'Continue'}
              </button>
            </>
          )}

          {/* STEP 3: Calm amber safety check */}
          {step === 3 && (
            <>
              <div className="rounded-[20px] p-4 bg-white border border-[#A86A0A]/40 doc-card-surface flex items-start gap-3">
                <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-[#A86A0A]" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="doc-title text-[#0B2B33]">
                    {docCopy.matchStep3Title || 'A quick safety check'}
                  </h2>
                  <p className="doc-body text-[#5B7480] mt-0.5">
                    {docCopy.matchStep3Sub || 'Check if any urgent sign is present right now.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {RED_FLAG_WARNINGS.map((rf) => {
                  const checked = selectedRedFlags.includes(rf.id);
                  return (
                    <button
                      key={rf.id}
                      type="button"
                      onClick={() => toggleRedFlag(rf.id)}
                      className={`w-full min-h-[52px] px-4 py-3 rounded-[20px] flex items-center justify-between gap-3 text-left cursor-pointer ${
                        checked
                          ? 'bg-white border border-[#D64545] text-[#D64545]'
                          : 'bg-white doc-card-surface text-[#0B2B33]'
                      }`}
                    >
                      <span className="doc-body font-medium">
                        {language === 'hi' ? rf.labelHi : rf.labelEn}
                      </span>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                          checked
                            ? 'bg-[#D64545] border-[#D64545] text-[#FFFFFF]'
                            : 'border-[#0B2B33]/25 bg-white'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              {selectedRedFlags.length > 0 ? (
                <button
                  type="button"
                  onClick={() =>
                    pushNav({
                      type: 'doctorsEmergency',
                      mode: hasHelplineFlag ? 'helpline' : 'emergency',
                    })
                  }
                  className="w-full min-h-[48px] rounded-full bg-[#D64545] text-[#FFFFFF] text-[14px] font-semibold cursor-pointer"
                >
                  {docCopy.safetyFlagSelectedCta || 'Open urgent help page'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="w-full min-h-[48px] rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[14px] font-semibold cursor-pointer"
                >
                  {docCopy.noneOfTheseCta || 'None of these'}
                </button>
              )}
            </>
          )}

          {/* RESULT VIEW */}
          {step === 4 && (
            <>
              <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 shrink-0">
                    <ImageSlot
                      slot={evaluation.primarySpecialty.slotName}
                      ratio="1:1"
                      rounded="full"
                      className="w-14 h-14"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="doc-title text-[#0B2B33]">
                      {(docCopy.matchResultHeadline || 'We recommend a {specialty}').replace(
                        '{specialty}',
                        language === 'hi'
                          ? evaluation.primarySpecialty.nameHi
                          : evaluation.primarySpecialty.name
                      )}
                    </h2>
                    <p className="doc-body text-[#5B7480] mt-0.5">
                      {language === 'hi' ? evaluation.reasonHi : evaluation.reasonEn}
                    </p>
                  </div>
                </div>

                <p className="doc-small text-[#788F99] pt-2 border-t border-[#0B2B33]/[0.06]">
                  {docCopy.matchNotDiagnosisNote ||
                    'This is a guide to the right specialist, not a diagnosis.'}
                </p>
              </section>

              {/* Refine chips: NO Hindi chip */}
              <section className="flex flex-col gap-2">
                <span className="doc-small text-[#5B7480] font-semibold">
                  {docCopy.refineResultsLabel || 'Refine'}
                </span>
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                  <ConcernChip
                    label={docCopy.femaleChip || 'Female doctor'}
                    selected={refineFemale}
                    onClick={() => setRefineFemale((p) => !p)}
                  />
                  <ConcernChip
                    label={docCopy.todayChip || 'Today'}
                    selected={refineToday}
                    onClick={() => setRefineToday((p) => !p)}
                  />
                  <ConcernChip
                    label={(docCopy.quickUnderFee || 'Under Rs {fee}').replace(
                      '{fee}',
                      String(quickFeeCap)
                    )}
                    selected={refineUnderFee}
                    onClick={() => setRefineUnderFee((p) => !p)}
                  />
                </div>
              </section>

              {/* Doctors for you: DoctorRow v2 with NO nested chips */}
              <section className="flex flex-col gap-3">
                <SectionHeader
                  title={docCopy.doctorsForYouTitle || 'Doctors for you'}
                  actionLabel={docCopy.seeAllDoctorsBtn || 'See all doctors'}
                  onAction={openSeeAllForMatched}
                />

                {resultDoctors.length > 0 ? (
                  <div className="flex flex-col gap-3">
                    {resultDoctors.map((doc, idx) => (
                      <DoctorRow
                        key={doc.id}
                        doctor={doc}
                        nextSlot={getDoctorNextAvailable(doc.id)}
                        clinics={clinics}
                        userPincode={selectedPincode}
                        savedAddresses={savedAddresses}
                        language={language}
                        highlighted={idx === 0}
                        onOpenProfile={() => pushNav({ type: 'doctorProfile', id: doc.id })}
                        onNotify={() =>
                          pushNav({ type: 'doctorsNotifyMe', initialTopic: 'specialty' })
                        }
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-[20px] p-4 bg-white doc-card-surface text-center flex flex-col gap-3">
                    <p className="doc-body text-[#5B7480]">
                      {docCopy.noDoctorsTitle || 'No doctors match these filters.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setRefineFemale(false);
                        setRefineToday(false);
                        setRefineUnderFee(false);
                      }}
                      className="min-h-[44px] px-4 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold mx-auto cursor-pointer"
                    >
                      {docCopy.widenFiltersBtn || 'Widen filters'}
                    </button>
                  </div>
                )}
              </section>

              {/* Config-driven suggested tests */}
              {suggestedPackages.length > 0 && (
                <section className="flex flex-col gap-2.5">
                  <SectionHeader
                    title={
                      docCopy.testsLikeTheseLabel || 'Doctors often ask for tests like these'
                    }
                  />
                  <div className="flex flex-col gap-2">
                    {suggestedPackages.map((pkg) => (
                      <button
                        key={pkg!.id}
                        type="button"
                        onClick={() => pushNav({ type: 'packageDetail', id: pkg!.id })}
                        className="w-full min-h-[60px] p-3.5 rounded-[20px] bg-white doc-card-surface flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="doc-card-title text-[#0B2B33]">
                            {pkg!.name}
                          </div>
                          <div className="doc-small text-[#5B7480] tabular-nums mt-0.5">
                            {formatPrice(pkg!.price)}
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#0F5C6B] shrink-0" />
                      </button>
                    ))}
                  </div>
                </section>
              )}

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={openSeeAllForMatched}
                  className="flex-1 min-h-[44px] rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[14px] font-semibold cursor-pointer"
                >
                  {docCopy.seeAllDoctorsBtn || 'See all doctors'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSymptoms([]);
                    setSelectedRedFlags([]);
                    setSymptomQuery('');
                    setStep(1);
                  }}
                  className="min-h-[44px] px-4 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[14px] font-semibold cursor-pointer"
                >
                  {docCopy.startOverBtn || 'Start over'}
                </button>
              </div>
            </>
          )}
        </div>
      </DoctorPageShell>
    </div>
  );
};

export default DoctorMatchPage;
