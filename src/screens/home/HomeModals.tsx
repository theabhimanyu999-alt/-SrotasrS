import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Camera,
  ChevronRight,
  Clock,
  Gift,
  MessageSquare,
  Mic,
  Package,
  Phone,
  Search,
  Sparkles,
  Stethoscope,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import dataService, { TestItem, PackageItem, DoctorItem } from '../../data/dataService';
import BottomSheet from '../../components/overlay/BottomSheet';
import { formatPrice, calculateSavings } from '../../utils/formatters';
import { contactConfig } from '../../config/contact';
import { brand } from '../../config/brand';
import HomeArtwork from './HomeArtwork';
import { TestRowCard } from '../../components/CatalogueCards';
import SROTAS_CONFIG from '../../config/features';

export function cleanHomeLabel(text: string): string {
  return text
    .replace(/\s*\(demo[^)]*\)/gi, '')
    .replace(/\s*\(डेमो\)/gi, '')
    .replace(/\s*\bdemo\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface HomeSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
}

export const HomeSearchModal: React.FC<HomeSearchModalProps> = ({
  isOpen,
  onClose,
  initialQuery = '',
}) => {
  const {
    language,
    strings,
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
    pushNav,
    openUploadPrescription,
  } = useApp();
  const shouldReduceMotion = useReducedMotion();
  const [query, setQuery] = useState(initialQuery);
  const [showVoiceHint, setShowVoiceHint] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const homeStrings = strings.home;
  const catStrings = strings.catalogue;

  const placeholders = useMemo(
    () => dataService.getSearchPlaceholders(language),
    [language]
  );

  useEffect(() => {
    if (!isOpen || placeholders.length <= 1) return;
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholders.length);
    }, 2600);
    return () => clearInterval(interval);
  }, [isOpen, placeholders.length]);

  useEffect(() => {
    if (isOpen) {
      setQuery(initialQuery);
      setShowVoiceHint(false);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
    }
  }, [isOpen, initialQuery]);

  const tests = useMemo(() => dataService.getTests(), []);
  const packages = useMemo(() => dataService.getPackages(), []);
  const doctors = useMemo(() => dataService.getDoctors(), []);
  const liveSections = useMemo(() => dataService.getLiveHomeSections(), []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        destinations: [] as Array<{ axis: string; slug: string; title: string; count: number }>,
        tests: [] as TestItem[],
        packages: [] as PackageItem[],
        doctors: [] as DoctorItem[],
      };
    }

    const matchedDestinations: Array<{ axis: string; slug: string; title: string; count: number }> = [];
    for (const sec of liveSections) {
      for (const dest of sec.liveDestinations) {
        const titleEn = dest.title.toLowerCase();
        const titleHi = dataService.getDestinationTitle(sec.axis, dest.title, 'hi').toLowerCase();
        if (titleEn.includes(q) || titleHi.includes(q)) {
          matchedDestinations.push({
            axis: sec.axis,
            slug: dest.slug,
            title: dataService.getDestinationTitle(sec.axis, dest.title, language),
            count: dest.totalLiveCount,
          });
        }
      }
    }

    const matchedTests = tests
      .filter((t) => {
        const nameEn = t.name.toLowerCase();
        const catEn = t.category.toLowerCase();
        const catHi = dataService.getCategoryName(t.category, 'hi').toLowerCase();
        const aliasMatch = (t.alsoKnownAs || []).some((a) => a.toLowerCase().includes(q));
        const concernMatch = (t.concerns || []).some(
          (c) => c.toLowerCase().includes(q) || dataService.getConcernName(c, 'hi').toLowerCase().includes(q)
        );
        const organMatch = (t.organs || []).some(
          (o) => o.toLowerCase().includes(q) || dataService.getOrganName(o, 'hi').toLowerCase().includes(q)
        );
        const lifestyleMatch = (t.lifestyle || []).some(
          (l) => l.toLowerCase().includes(q) || dataService.getLifestyleName(l, 'hi').toLowerCase().includes(q)
        );
        const paramMatch = (t.parameters || []).some((p) =>
          p.name.toLowerCase().includes(q)
        );
        return (
          nameEn.includes(q) ||
          catEn.includes(q) ||
          catHi.includes(q) ||
          aliasMatch ||
          concernMatch ||
          organMatch ||
          lifestyleMatch ||
          paramMatch
        );
      })
      .slice(0, 8);

    const matchedPackages = packages
      .filter((p) => {
        const nameEn = p.name.toLowerCase();
        const whoFor = (p.whoFor || '').toLowerCase();
        const concernMatch = (p.concerns || []).some(
          (c) => c.toLowerCase().includes(q) || dataService.getConcernName(c, 'hi').toLowerCase().includes(q)
        );
        const organMatch = (p.organs || []).some(
          (o) => o.toLowerCase().includes(q) || dataService.getOrganName(o, 'hi').toLowerCase().includes(q)
        );
        const lifestyleMatch = (p.lifestyle || []).some(
          (l) => l.toLowerCase().includes(q) || dataService.getLifestyleName(l, 'hi').toLowerCase().includes(q)
        );
        const tierMatch = (p.fullBodyTier || '').toLowerCase().includes(q);
        const carePlanMatch = (p.carePlan || '').toLowerCase().includes(q);
        return (
          nameEn.includes(q) ||
          whoFor.includes(q) ||
          concernMatch ||
          organMatch ||
          lifestyleMatch ||
          tierMatch ||
          carePlanMatch
        );
      })
      .slice(0, 8);

    const matchedDoctors = doctors
      .filter((d) => {
        const nameClean = cleanHomeLabel(d.name).toLowerCase();
        const specEn = d.specialty.toLowerCase();
        const specHi = dataService.getSpecialtyName(d.specialty, 'hi').toLowerCase();
        const metro = d.metro.toLowerCase();
        return (
          nameClean.includes(q) ||
          specEn.includes(q) ||
          specHi.includes(q) ||
          metro.includes(q)
        );
      })
      .slice(0, 4);

    return {
      destinations: matchedDestinations.slice(0, 5),
      tests: matchedTests,
      packages: matchedPackages,
      doctors: matchedDoctors,
    };
  }, [query, tests, packages, doctors, liveSections, language]);

  const totalMatches =
    searchResults.destinations.length +
    searchResults.tests.length +
    searchResults.packages.length +
    searchResults.doctors.length;

  const handleSelectChip = (term: string) => {
    setQuery(term);
    addRecentSearch(term);
  };

  const handleSelectTest = (t: TestItem) => {
    addRecentSearch(dataService.getTestName(t, language));
    onClose();
    pushNav({ type: 'testDetail', id: t.id });
  };

  const handleSelectPackage = (p: PackageItem) => {
    addRecentSearch(dataService.getPackageName(p, language));
    onClose();
    pushNav({ type: 'packageDetail', id: p.id });
  };

  const handleSelectDestination = (axis: string, slug: string, title: string) => {
    addRecentSearch(title);
    onClose();
    if (axis === 'Health Concern' && slug === 'allergy') {
      pushNav({ type: 'allergyLanding' });
      return;
    }
    pushNav({ type: 'destination', axis, slug });
  };

  const handleSelectDoctor = (d: DoctorItem) => {
    addRecentSearch(cleanHomeLabel(d.name));
    onClose();
    pushNav({ type: 'doctorProfile', id: d.id });
  };

  const popularChips = placeholders;
  const activePlaceholder = `${homeStrings.searchPlaceholderPrefix} “${placeholders[placeholderIndex] || 'CBC'}”`;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-center bg-black/45 backdrop-blur-xs">
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={homeStrings.searchOverlayTitle}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: shouldReduceMotion ? 0.08 : 0.22 }}
            className="w-full max-w-[430px] min-h-screen bg-[#F4FAFA] flex flex-col overflow-hidden"
          >
            {/* Dark teal header with rotating placeholder input */}
            <div
              className="px-4 pt-3 pb-4 text-white shrink-0"
              style={{
                background: 'linear-gradient(155deg, #213A58 0%, #0C6478 65%, #0E7987 100%)',
              }}
            >
              <div className="flex items-center gap-2.5 mb-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={homeStrings.searchClose}
                  className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5 text-white" />
                </button>
                <h2 className="text-[15px] font-extrabold font-heading truncate">
                  {homeStrings.searchOverlayTitle}
                </h2>
              </div>

              <div className="relative flex items-center bg-white rounded-2xl px-3.5 h-12 shadow-sm">
                <Search className="w-4 h-4 text-[#0C6478] shrink-0 mr-2.5" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={activePlaceholder}
                  className="flex-1 text-[14px] text-[#213A58] placeholder:text-[#5B7186]/75 bg-transparent focus:outline-none min-w-0"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={strings.common.clearAll}
                    className="p-2 text-[#5B7186] hover:text-[#213A58] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openUploadPrescription({ initialStep: 'scanner' });
                  }}
                  aria-label={strings.rxFlow.s0.scanCamera}
                  className="p-2 rounded-xl text-[#0C6478] hover:bg-[#EAF6F6] transition-colors cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowVoiceHint((v) => !v)}
                  aria-label={homeStrings.searchVoiceHint}
                  className={`p-2 rounded-xl transition-colors cursor-pointer ${
                    showVoiceHint ? 'bg-[#EAF6F6] text-[#0C6478]' : 'text-[#0C6478]'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                </button>
              </div>

              {showVoiceHint && (
                <p className="mt-2 text-[12px] text-[#CCF4EF] px-1">
                  {homeStrings.searchVoiceHint}
                </p>
              )}
            </div>

            {/* Results or chips */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5 pb-12">
              {!query.trim() ? (
                <>
                  {recentSearches.length > 0 && (
                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-center justify-between">
                        <h3 className="text-[13px] font-extrabold text-[#213A58] font-heading">
                          {homeStrings.searchRecentTitle}
                        </h3>
                        <button
                          type="button"
                          onClick={clearRecentSearches}
                          className="text-[12px] font-bold text-[#0C6478] hover:underline cursor-pointer"
                        >
                          {homeStrings.searchClearRecent}
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {recentSearches.map((item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => handleSelectChip(item)}
                            className="h-9 px-3.5 rounded-full bg-white border border-[#0C6478]/15 text-[12.5px] font-semibold text-[#213A58] flex items-center gap-1.5 hover:border-[#0C6478] transition-colors cursor-pointer"
                          >
                            <Clock className="w-3.5 h-3.5 text-[#5B7186]" />
                            <span>{item}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col gap-2.5">
                    <h3 className="text-[13px] font-extrabold text-[#213A58] font-heading">
                      {homeStrings.searchPopularTitle}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {popularChips.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => handleSelectChip(chip)}
                          className="h-9 px-3.5 rounded-full bg-[#EAF6F6] border border-[#0C6478]/15 text-[12.5px] font-bold text-[#0C6478] hover:bg-[#0C6478] hover:text-white transition-colors cursor-pointer"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : totalMatches === 0 ? (
                <div className="bg-white rounded-3xl p-8 border border-[#0C6478]/12 text-center flex flex-col items-center gap-3 mt-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center">
                    <Search className="w-6 h-6" />
                  </div>
                  <p className="text-[14px] font-bold text-[#213A58]">
                    {homeStrings.searchNoResults}
                  </p>
                </div>
              ) : (
                <>
                  {searchResults.destinations.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <h3 className="text-[12px] font-extrabold uppercase tracking-wider text-[#5B7186]">
                        {catStrings.destinationsHeading}
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {searchResults.destinations.map((dest) => (
                          <button
                            key={`${dest.axis}-${dest.slug}`}
                            type="button"
                            onClick={() => handleSelectDestination(dest.axis, dest.slug, dest.title)}
                            className="h-10 px-3.5 rounded-2xl bg-white border border-[#0C6478]/20 text-[12.5px] font-bold text-[#0C6478] flex items-center gap-1.5 shadow-2xs hover:bg-[#EAF6F6] cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>{dest.title}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.packages.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <h3 className="text-[12px] font-extrabold uppercase tracking-wider text-[#5B7186]">
                        {homeStrings.searchResultsPackages}
                      </h3>
                      {searchResults.packages.map((pkg) => {
                        const savings = calculateSavings(pkg.mrp, pkg.price);
                        const isPartner = dataService.isPartnerOnly(pkg);
                        return (
                          <button
                            key={pkg.id}
                            type="button"
                            onClick={() => handleSelectPackage(pkg)}
                            className="w-full bg-white rounded-2xl p-3.5 border border-[#0C6478]/12 flex items-center justify-between gap-3 text-left hover:border-[#0C6478]/35 transition-all cursor-pointer"
                          >
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <div className="w-10 h-10 rounded-xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
                                <Package className="w-5 h-5" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-[14px] font-extrabold text-[#213A58] leading-snug">
                                  {dataService.getPackageName(pkg, language)}
                                </div>
                                <div className="text-[12px] text-[#5B7186] flex items-center gap-1.5 flex-wrap">
                                  <span>{dataService.getPackageHeadlineLabel(pkg, language)}</span>
                                  <span>•</span>
                                  <span>{dataService.getPackageSubLabel(pkg, language)}</span>
                                  {isPartner && (
                                    <span className="inline-flex items-center gap-0.5 text-amber-800 font-bold">
                                      • {catStrings.atPartnerCentre}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-[14px] font-black text-[#0C6478] tabular-nums">
                                {formatPrice(pkg.price)}
                              </div>
                              {savings > 0 && (
                                <div className="text-[11px] text-[#5B7186] line-through tabular-nums">
                                  {formatPrice(pkg.mrp)}
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {searchResults.tests.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <h3 className="text-[12px] font-extrabold uppercase tracking-wider text-[#5B7186]">
                        {homeStrings.searchResultsTests}
                      </h3>
                      {searchResults.tests.map((t) => (
                        <TestRowCard
                          key={t.id}
                          test={t}
                          layout="list"
                          onOpen={handleSelectTest}
                        />
                      ))}
                    </div>
                  )}

                  {searchResults.doctors.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <h3 className="text-[12px] font-extrabold uppercase tracking-wider text-[#5B7186]">
                        {homeStrings.searchResultsDoctors}
                      </h3>
                      {searchResults.doctors.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => handleSelectDoctor(d)}
                          className="w-full bg-white rounded-2xl p-3.5 border border-[#0C6478]/12 flex items-center justify-between gap-3 text-left hover:border-[#0C6478]/35 transition-all cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className="w-10 h-10 rounded-xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
                              <Stethoscope className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-[14px] font-extrabold text-[#213A58] leading-snug">
                                {cleanHomeLabel(d.name)}
                              </div>
                              <div className="text-[12px] text-[#5B7186] leading-snug">
                                {dataService.getSpecialtyName(d.specialty, language)} • {d.metro}
                              </div>
                            </div>
                          </div>
                          <div className="text-[14px] font-black text-[#0C6478] tabular-nums shrink-0">
                            {formatPrice(d.fee)}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export const KnowYouBetterSheet: React.FC = () => {
  const {
    strings,
    isKnowYouBetterOpen,
    closeKnowYouBetter,
    completeKnowYouBetter,
  } = useApp();

  const homeStrings = strings.home;
  const [name, setName] = useState('');
  const [ageStr, setAgeStr] = useState('');
  const [gender, setGender] = useState<string>('');
  const [referralCode, setReferralCode] = useState('');

  useEffect(() => {
    if (isKnowYouBetterOpen) {
      setName('');
      setAgeStr('');
      setGender('');
      setReferralCode('');
    }
  }, [isKnowYouBetterOpen]);

  const parsedAge = Number(ageStr);
  const isAgeValid =
    ageStr.trim() !== '' &&
    Number.isInteger(parsedAge) &&
    parsedAge >= 5 &&
    parsedAge <= 99;
  const isFormValid = name.trim().length >= 2 && isAgeValid && gender !== '';

  const genderOptions = [
    { key: 'Male', label: homeStrings.genderMale },
    { key: 'Female', label: homeStrings.genderFemale },
    { key: 'Other', label: homeStrings.genderOther },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;
    completeKnowYouBetter({
      name: name.trim(),
      age: parsedAge,
      gender,
      referralCode: referralCode.trim() || undefined,
    });
  };

  return (
    <BottomSheet
      isOpen={isKnowYouBetterOpen}
      onClose={closeKnowYouBetter}
      title={homeStrings.knowYouBetterTitle}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#EAF6F6] border border-[#0C6478]/15">
          <div className="w-10 h-10 rounded-xl bg-[#0C6478] text-white flex items-center justify-center shrink-0">
            <UserPlus className="w-5 h-5" />
          </div>
          <p className="text-[12.5px] text-[#213A58] leading-snug pt-0.5">
            {homeStrings.knowYouBetterSub}
          </p>
        </div>

        <div>
          <label className="block text-[12px] font-bold text-[#213A58] mb-1">
            {homeStrings.knowYouBetterName}
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={homeStrings.knowYouBetterNamePlaceholder}
            className="w-full h-11 px-3.5 rounded-xl border border-gray-300 focus:border-[#0C6478] focus:outline-none text-[14px] text-[#213A58]"
          />
        </div>

        <div>
          <label className="block text-[12px] font-bold text-[#213A58] mb-1">
            {homeStrings.knowYouBetterAge}
          </label>
          <input
            type="number"
            min={5}
            max={99}
            inputMode="numeric"
            value={ageStr}
            onChange={(e) => setAgeStr(e.target.value)}
            placeholder={homeStrings.knowYouBetterAgePlaceholder}
            className="w-full h-11 px-3.5 rounded-xl border border-gray-300 focus:border-[#0C6478] focus:outline-none text-[14px] text-[#213A58] tabular-nums"
          />
          {ageStr.trim() !== '' && !isAgeValid && (
            <p className="text-[11px] text-[#E8503A] font-semibold mt-1">
              {homeStrings.knowYouBetterAgeError}
            </p>
          )}
        </div>

        <div>
          <label className="block text-[12px] font-bold text-[#213A58] mb-1.5">
            {homeStrings.knowYouBetterGender}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {genderOptions.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setGender(opt.key)}
                className={`h-11 rounded-xl text-[13px] font-bold border transition-all cursor-pointer ${
                  gender === opt.key
                    ? 'bg-[#0C6478] text-white border-[#0C6478]'
                    : 'bg-white text-[#213A58] border-gray-200 hover:border-[#0C6478]/40'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-bold text-[#213A58] mb-1">
            {homeStrings.knowYouBetterReferral}
          </label>
          <input
            type="text"
            value={referralCode}
            onChange={(e) => setReferralCode(e.target.value)}
            placeholder={homeStrings.knowYouBetterReferralPlaceholder}
            className="w-full h-11 px-3.5 rounded-xl border border-gray-300 focus:border-[#0C6478] focus:outline-none text-[14px] text-[#213A58]"
          />
        </div>

        <button
          type="submit"
          disabled={!isFormValid}
          className={`w-full h-[50px] rounded-full font-extrabold text-[14px] transition-all mt-1 ${
            isFormValid
              ? 'bg-[#0C6478] hover:bg-[#094e5e] text-white shadow-md cursor-pointer active:scale-[0.99]'
              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
          }`}
        >
          {homeStrings.knowYouBetterSave}
        </button>

        <button
          type="button"
          onClick={() => completeKnowYouBetter()}
          className="w-full h-10 rounded-full text-[13px] font-bold text-[#5B7186] hover:text-[#213A58] cursor-pointer"
        >
          {homeStrings.knowYouBetterSkip}
        </button>
      </form>
    </BottomSheet>
  );
};

export const CallToBookPill: React.FC = () => {
  const {
    strings,
    activeTab,
    currentNavScreen,
    isCallToBookOpen,
    openCallToBook,
    pushNav,
    isHelpSheetOpen,
    isKnowYouBetterOpen,
    isCartOpen,
  } = useApp();
  const shouldReduceMotion = useReducedMotion();
  const [isExpanded, setIsExpanded] = useState(true);
  const collapseTimerRef = useRef<number | null>(null);
  const collapseAfterMs = SROTAS_CONFIG.decisions.callToBook.collapseAfterMs;

  const isDetailWithCtaBar =
    currentNavScreen?.type === 'packageDetail' ||
    currentNavScreen?.type === 'testDetail' ||
    currentNavScreen?.type === 'comparePackages' ||
    currentNavScreen?.type === 'reportTimesPage' ||
    currentNavScreen?.type === 'makeYourOwnPackage' ||
    currentNavScreen?.type === 'doctorMatch';

  const isAnyDoctorsScreen =
    activeTab === 'doctors' ||
    currentNavScreen?.type === 'doctorsHome' ||
    currentNavScreen?.type === 'doctorsSearch' ||
    currentNavScreen?.type === 'doctorsSpecialities' ||
    currentNavScreen?.type === 'doctorConcerns' ||
    currentNavScreen?.type === 'doctorCheckups' ||
    currentNavScreen?.type === 'doctorMatch' ||
    currentNavScreen?.type === 'doctorsList' ||
    currentNavScreen?.type === 'doctorsFilters' ||
    currentNavScreen?.type === 'doctorsSort' ||
    currentNavScreen?.type === 'doctorsNotifyMe' ||
    currentNavScreen?.type === 'doctorsEmergency' ||
    currentNavScreen?.type === 'doctorReportConsult' ||
    currentNavScreen?.type === 'doctorProfile' ||
    currentNavScreen?.type === 'doctorClinic' ||
    currentNavScreen?.type === 'doctorReviews' ||
    currentNavScreen?.type === 'doctorBooking' ||
    currentNavScreen?.type === 'doctorBookingConfirmed' ||
    currentNavScreen?.type === 'doctorReceipt' ||
    currentNavScreen?.type === 'doctorVisits' ||
    currentNavScreen?.type === 'myDoctors' ||
    currentNavScreen?.type === 'doctorReschedule' ||
    currentNavScreen?.type === 'doctorCancelVisit' ||
    currentNavScreen?.type === 'doctorRateVisit';

  const isBookingOrDoctorSubPage =
    isAnyDoctorsScreen ||
    currentNavScreen?.type === 'selectMembersPage' ||
    currentNavScreen?.type === 'cartPage' ||
    currentNavScreen?.type === 'couponsPage' ||
    currentNavScreen?.type === 'selectAddressPage' ||
    currentNavScreen?.type === 'addAddressPage' ||
    currentNavScreen?.type === 'selectSlotPage' ||
    currentNavScreen?.type === 'reviewPayPage' ||
    currentNavScreen?.type === 'paymentProcessingPage' ||
    currentNavScreen?.type === 'paymentFailedPage' ||
    currentNavScreen?.type === 'bookingConfirmedPage' ||
    currentNavScreen?.type === 'reschedulePage' ||
    currentNavScreen?.type === 'cancelBookingPage';

  const isVisibleScreen =
    !isCallToBookOpen &&
    !isHelpSheetOpen &&
    !isKnowYouBetterOpen &&
    !isCartOpen &&
    !isBookingOrDoctorSubPage &&
    currentNavScreen?.type !== 'callbackPage' &&
    currentNavScreen?.type !== 'firstProfilePage';

  const isDoctorsHome = false;
  const pillLabel = strings.home.callToBookPill;

  const handlePillClick = () => {
    openCallToBook();
  };

  const screenKey = `${activeTab}:${currentNavScreen?.type || 'root'}:${
    currentNavScreen && 'id' in currentNavScreen ? currentNavScreen.id : ''
  }:${currentNavScreen && 'slug' in currentNavScreen ? currentNavScreen.slug : ''}:${
    currentNavScreen && 'tileId' in currentNavScreen ? currentNavScreen.tileId : ''
  }`;

  useEffect(() => {
    if (!isVisibleScreen) return;
    if (isDoctorsHome) {
      setIsExpanded(false);
      return;
    }
    setIsExpanded(true);
    if (collapseTimerRef.current !== null) {
      window.clearTimeout(collapseTimerRef.current);
    }
    collapseTimerRef.current = window.setTimeout(() => {
      setIsExpanded(false);
      collapseTimerRef.current = null;
    }, collapseAfterMs);

    return () => {
      if (collapseTimerRef.current !== null) {
        window.clearTimeout(collapseTimerRef.current);
        collapseTimerRef.current = null;
      }
    };
  }, [screenKey, isVisibleScreen, isDoctorsHome, collapseAfterMs]);

  if (!isVisibleScreen) return null;

  const bottomClass = isDetailWithCtaBar
    ? 'bottom-[calc(174px+max(0.5rem,env(safe-area-inset-bottom,0px)))]'
    : 'bottom-[calc(88px+max(0.5rem,env(safe-area-inset-bottom,0px)))]';

  const showLabel = isExpanded && !isDoctorsHome;

  return (
    <aside
      aria-label={pillLabel}
      className={`fixed left-0 right-0 z-30 flex justify-center pointer-events-none ${bottomClass}`}
    >
      <div className="w-full max-w-[430px] px-3.5 flex justify-end pointer-events-none">
        <motion.button
          type="button"
          onClick={handlePillClick}
          aria-label={pillLabel}
          layout={!shouldReduceMotion}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
          className={`pointer-events-auto h-[52px] rounded-full bg-white border border-[#E8503A]/25 shadow-[0_8px_24px_rgba(33,58,88,0.16)] flex items-center cursor-pointer transition-all ${
            showLabel ? 'pl-2.5 pr-4 gap-2' : 'w-[52px] justify-center p-0'
          }`}
        >
          <span className="w-8 h-8 rounded-full bg-[#E8503A] text-white flex items-center justify-center shrink-0">
            <Phone className="w-4 h-4" />
          </span>
          {showLabel && (
            <span className="text-[12.5px] font-extrabold text-[#213A58] whitespace-nowrap font-heading">
              {pillLabel}
            </span>
          )}
        </motion.button>
      </div>
    </aside>
  );
};

export const CallToBookSheet: React.FC = () => {
  const {
    strings,
    isCallToBookOpen,
    closeCallToBook,
    openHelp,
    openUploadPrescription,
    selectedPincode,
  } = useApp();

  const homeStrings = strings.home;
  const rawPhone = contactConfig.phone.replace(/[^0-9+]/g, '');
  const waText = encodeURIComponent(
    `${brand.name} • Pincode ${selectedPincode || '110016'}`
  );

  return (
    <BottomSheet
      isOpen={isCallToBookOpen}
      onClose={closeCallToBook}
      title={homeStrings.callToBookTitle}
    >
      <div className="flex flex-col gap-3.5">
        <p className="text-[13px] text-[#5B7186] leading-relaxed">
          {homeStrings.callToBookSub}
        </p>

        <div className="p-3.5 rounded-2xl bg-[#F4FAFA] border border-[#0C6478]/15 flex items-center justify-between">
          <span className="text-[15px] font-black text-[#0C6478] tabular-nums">
            {contactConfig.phoneDisplay}
          </span>
          <span className="text-[11px] font-semibold text-[#5B7186]">
            {contactConfig.hours}
          </span>
        </div>

        <a
          href={`tel:${rawPhone}`}
          className="w-full h-12 rounded-full bg-[#E8503A] hover:bg-[#d3422c] text-white font-extrabold text-[14px] flex items-center justify-center gap-2 shadow-sm transition-colors"
        >
          <Phone className="w-4 h-4" />
          <span>{homeStrings.callToBookCallBtn}</span>
        </a>

        <a
          href={`https://wa.me/${rawPhone.replace(/^\+/, '')}?text=${waText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full h-12 rounded-full bg-[#1E9E6A] hover:bg-[#178559] text-white font-extrabold text-[14px] flex items-center justify-center gap-2 shadow-sm transition-colors"
        >
          <MessageSquare className="w-4 h-4" />
          <span>{homeStrings.callToBookChatBtn}</span>
        </a>

        <button
          type="button"
          onClick={() => {
            closeCallToBook();
            openUploadPrescription();
          }}
          className="w-full h-11 rounded-full bg-white border border-[#0C6478]/20 hover:bg-[#F4FAFA] text-[#0C6478] font-bold text-[13px] flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span>{strings.rxFlow.s0.title}</span>
          <ChevronRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => {
            closeCallToBook();
            openHelp({ context: homeStrings.callToBookPill, preselected: 'callback' });
          }}
          className="w-full h-11 rounded-full bg-[#EAF6F6] hover:bg-[#d9efef] text-[#0C6478] font-bold text-[13px] flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span>{homeStrings.callToBookCallbackBtn}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </BottomSheet>
  );
};

export interface WalletSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WalletSheet: React.FC<WalletSheetProps> = ({ isOpen, onClose }) => {
  const { strings, walletBalance, openShare } = useApp();
  const homeStrings = strings.home;

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title={homeStrings.walletTitle}>
      <div className="flex flex-col gap-4">
        <div
          className="rounded-3xl p-5 text-white relative overflow-hidden"
          style={{
            background: 'linear-gradient(145deg, #213A58 0%, #0C6478 65%, #15919B 100%)',
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[12px] font-bold text-[#9FE9E2] uppercase tracking-wider">
              {homeStrings.walletBalanceLabel}
            </span>
            <Wallet className="w-5 h-5 text-[#80EE98]" />
          </div>
          <div className="text-[32px] font-black font-heading tabular-nums">
            {formatPrice(walletBalance)}
          </div>
          <p className="text-[12.5px] text-white/90 mt-2 leading-relaxed">
            {homeStrings.walletDesc}
          </p>
        </div>

        <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F4FAFA] border border-[#0C6478]/12">
          <HomeArtwork
            icon="gift"
            variant="tile"
            iconSize="sm"
            className="w-11 h-11 rounded-2xl shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-extrabold text-[#213A58]">
              {homeStrings.referEarnTitle}
            </div>
            <div className="text-[11.5px] text-[#5B7186] leading-snug">
              {homeStrings.referEarnSub}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onClose();
            openShare();
          }}
          className="w-full h-12 rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-extrabold text-[14px] flex items-center justify-center gap-2 shadow-sm cursor-pointer"
        >
          <Gift className="w-4 h-4" />
          <span>{homeStrings.walletInviteCta}</span>
        </button>
      </div>
    </BottomSheet>
  );
};
