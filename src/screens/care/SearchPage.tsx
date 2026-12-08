import React, { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  FilePlus2,
  Mic,
  Phone,
  Search,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import dataService, {
  DoctorItem,
  PackageItem,
  ResolvedDestination,
  TestItem,
} from '../../data/dataService';
import { formatPrice } from '../../utils/formatters';
import { cleanHomeLabel } from '../home/HomeModals';
import {
  AllergyDestinationCard,
  GroupedTestList,
  PackageCatalogueCard,
  TestRowCard,
} from '../../components/CatalogueCards';
import {
  AdvisorBanner,
  Banner,
  EmptyState,
  ErrorState,
  Header,
  SearchBar,
  Skeleton,
  Tabs,
} from '../../components/ui';
import SROTAS_CONFIG from '../../config/features';

export interface SearchPageProps {
  initialQuery?: string;
}

const isDirectTestMatch = (t: TestItem, q: string): boolean => {
  const nameEn = t.name.toLowerCase();
  const aliasMatch = (t.alsoKnownAs || []).some((a) => a.toLowerCase().includes(q));
  return nameEn.includes(q) || aliasMatch;
};

const scoreTestRelevance = (t: TestItem, q: string): number => {
  const nameEn = t.name.toLowerCase();
  const aliases = (t.alsoKnownAs || []).map((a) => a.toLowerCase());
  let score = 0;
  if (nameEn === q || aliases.includes(q)) score += 100;
  if (nameEn.includes(`(${q})`)) score += 90;
  if (nameEn.startsWith(q) || aliases.some((a) => a.startsWith(q))) score += 70;
  if (nameEn.includes(q)) score += 50;
  if (aliases.some((a) => a.includes(q))) score += 40;
  if (t.popular) score += 10;
  return score;
};

const getShortTestName = (t: TestItem, q: string, language: string): string => {
  const localized = dataService.getTestName(t, language);
  const parenMatch = t.name.match(/\(([^)]+)\)/);
  if (parenMatch) {
    const inner = parenMatch[1].trim();
    if (inner.toLowerCase().includes(q) && inner.length <= 10) {
      return inner;
    }
  }
  return localized.split(' (')[0].split(' - ')[0].trim();
};

export const SearchPage: React.FC<SearchPageProps> = ({ initialQuery = '' }) => {
  const {
    language,
    strings,
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
    pushNav,
    popNav,
    resetNav,
    openUploadPrescription,
    openHelp,
    hasVisitedScreen,
    markScreenVisited,
  } = useApp();
  const [retryTick, setRetryTick] = useState(0);

  const screenKey = 'searchPage';
  const [isInitialLoading, setIsInitialLoading] = useState(() => !hasVisitedScreen(screenKey));
  const [query, setQuery] = useState(initialQuery);
  const [activeSegment, setActiveSegment] = useState<
    'all' | 'tests' | 'packages' | 'allergens' | 'doctors'
  >('all');
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [voiceHintVisible, setVoiceHintVisible] = useState(false);

  const homeStrings = strings.home;
  const catStrings = strings.catalogue;
  const placeholders = useMemo(() => dataService.getSearchPlaceholders(language), [language]);
  const tests = useMemo(() => dataService.getTests(), []);
  const packages = useMemo(
    () =>
      dataService.getPackages().filter(
        (p) =>
          SROTAS_CONFIG.flags.corporate ||
          (p.fullBodyTier || '').toLowerCase() !== 'corporate'
      ),
    []
  );
  const doctors = useMemo(() => dataService.getDoctors(), []);
  const liveSections = useMemo(() => dataService.getLiveHomeSections(), []);
  const allergySection = useMemo(
    () => dataService.getHomeSectionByAxis('Allergy Tests'),
    []
  );

  useEffect(() => {
    if (!isInitialLoading) return;
    const t = window.setTimeout(() => {
      setIsInitialLoading(false);
      markScreenVisited(screenKey);
    }, 200);
    return () => window.clearTimeout(t);
  }, [isInitialLoading, markScreenVisited]);

  useEffect(() => {
    setPlaceholderIdx(0);
    if (placeholders.length <= 1) return;
    const timer = window.setInterval(() => {
      setPlaceholderIdx((prev) => (prev + 1) % placeholders.length);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [placeholders.length]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        destinations: [] as Array<{ axis: string; slug: string; title: string }>,
        tests: [] as TestItem[],
        packages: [] as PackageItem[],
        allergens: [] as TestItem[],
        allergyDestinations: [] as ResolvedDestination[],
        doctors: [] as DoctorItem[],
      };
    }

    const destinations: Array<{ axis: string; slug: string; title: string }> = [];
    for (const sec of liveSections) {
      for (const dest of sec.liveDestinations) {
        if (
          !SROTAS_CONFIG.flags.corporate &&
          sec.axis === 'Full Body Tiers' &&
          dest.slug.toLowerCase() === 'corporate'
        ) {
          continue;
        }
        const titleEn = dest.title.toLowerCase();
        const titleHi = dataService.getDestinationTitle(sec.axis, dest.title, 'hi').toLowerCase();
        if (titleEn.includes(q) || titleHi.includes(q)) {
          destinations.push({
            axis: sec.axis,
            slug: dest.slug,
            title: dataService.getDestinationTitle(sec.axis, dest.title, language),
          });
        }
      }
    }

    const matchedTests = tests
      .filter((t) => {
        const nameEn = t.name.toLowerCase();
        const catEn = t.category.toLowerCase();
        const aliasMatch = (t.alsoKnownAs || []).some((a) => a.toLowerCase().includes(q));
        const concernMatch = (t.concerns || []).some((c) => c.toLowerCase().includes(q));
        const organMatch = (t.organs || []).some((o) => o.toLowerCase().includes(q));
        const lifestyleMatch = (t.lifestyle || []).some((l) => l.toLowerCase().includes(q));
        const paramMatch = (t.parameters || []).some((p) => p.name.toLowerCase().includes(q));
        return (
          nameEn.includes(q) ||
          catEn.includes(q) ||
          aliasMatch ||
          concernMatch ||
          organMatch ||
          lifestyleMatch ||
          paramMatch
        );
      })
      .sort((a, b) => {
        const diff = scoreTestRelevance(b, q) - scoreTestRelevance(a, q);
        if (diff !== 0) return diff;
        return a.name.localeCompare(b.name);
      });

    const matchedAllergenTests = matchedTests.filter(
      (t) =>
        t.category === 'Allergy' ||
        t.category === 'Food Intolerance' ||
        (t.concerns || []).some((c) => c.toLowerCase().includes('allergy'))
    );

    const matchedAllergyDests = (allergySection?.liveDestinations || []).filter((dest) => {
      const titleEn = dest.title.toLowerCase();
      const titleHi = dataService
        .getDestinationTitle(dest.axis, dest.title, 'hi')
        .toLowerCase();
      const hasParam = dest.liveTests.some((t) =>
        (t.parameters || []).some((p) => p.name.toLowerCase().includes(q))
      );
      return titleEn.includes(q) || titleHi.includes(q) || hasParam;
    });

    const matchedPackages = packages.filter((p) => {
      const nameEn = p.name.toLowerCase();
      const tileEn = (p.tile || '').toLowerCase();
      const whoFor = (p.whoFor || '').toLowerCase();
      const concernMatch = (p.concerns || []).some((c) => c.toLowerCase().includes(q));
      const organMatch = (p.organs || []).some((o) => o.toLowerCase().includes(q));
      const lifestyleMatch = (p.lifestyle || []).some((l) => l.toLowerCase().includes(q));
      const includesMatch = (p.includes || []).some((inc) =>
        inc.name.toLowerCase().includes(q)
      );
      return (
        nameEn.includes(q) ||
        tileEn.includes(q) ||
        whoFor.includes(q) ||
        concernMatch ||
        organMatch ||
        lifestyleMatch ||
        includesMatch
      );
    });

    const testFocusedQuery =
      !q.includes('full body') && matchedTests.some((t) => isDirectTestMatch(t, q));

    const topTest = matchedTests[0];
    const shortTopTestName = topTest ? getShortTestName(topTest, q, language) : '';
    const packagesIncludingTopTest = topTest
      ? packages.filter(
          (p) =>
            p.testIds?.includes(topTest.id) ||
            (p.includes || []).some((inc) => inc.testId === topTest.id)
        )
      : [];

    const combinedPackages =
      testFocusedQuery && packagesIncludingTopTest.length > 0
        ? [
            ...packagesIncludingTopTest,
            ...matchedPackages.filter(
              (mp) => !packagesIncludingTopTest.some((tp) => tp.id === mp.id)
            ),
          ]
        : matchedPackages;

    const matchedDoctors = doctors.filter((d) => {
      const nameClean = cleanHomeLabel(d.name).toLowerCase();
      return nameClean.includes(q) || d.specialty.toLowerCase().includes(q);
    });

    return {
      destinations: destinations.slice(0, 6),
      tests: matchedTests,
      packages: combinedPackages.slice(0, 12),
      packagesForTopTest:
        packagesIncludingTopTest.length > 0 ? packagesIncludingTopTest : matchedPackages,
      shortTopTestName,
      isTestFocusedQuery: testFocusedQuery,
      allergens: matchedAllergenTests,
      allergyDestinations: matchedAllergyDests.slice(0, 6),
      doctors: matchedDoctors.slice(0, 6),
    };
  }, [query, tests, packages, doctors, liveSections, allergySection, language]);

  const allergenTotal =
    searchResults.allergens.length + searchResults.allergyDestinations.length;
  const totalMatches =
    searchResults.destinations.length +
    searchResults.tests.length +
    searchResults.packages.length +
    searchResults.doctors.length;

  useEffect(() => {
    if (activeSegment === 'tests' && searchResults.tests.length === 0) setActiveSegment('all');
    else if (activeSegment === 'packages' && searchResults.packages.length === 0)
      setActiveSegment('all');
    else if (activeSegment === 'allergens' && allergenTotal === 0) setActiveSegment('all');
    else if (activeSegment === 'doctors' && searchResults.doctors.length === 0)
      setActiveSegment('all');
  }, [
    activeSegment,
    searchResults.tests.length,
    searchResults.packages.length,
    allergenTotal,
    searchResults.doctors.length,
  ]);

  const nearestSuggestion = useMemo(() => {
    if (!query.trim() || totalMatches > 0) return null;
    return dataService.getNearestSearchSuggestion(query, language);
  }, [query, totalMatches, language]);

  const handleSelectTest = (t: TestItem) => {
    addRecentSearch(dataService.getTestName(t, language));
    pushNav({ type: 'testDetail', id: t.id });
  };

  const handleSelectPackage = (p: PackageItem, section?: 'includes') => {
    addRecentSearch(dataService.getPackageName(p, language));
    pushNav({ type: 'packageDetail', id: p.id, initialSection: section });
  };

  const handleSelectDestination = (axis: string, slug: string, title: string) => {
    addRecentSearch(title);
    if (axis === 'Health Concern' && slug === 'allergy') {
      pushNav({ type: 'allergyLanding' });
      return;
    }
    pushNav({ type: 'destination', axis, slug });
  };

  const handleSelectDoctor = (d: DoctorItem) => {
    addRecentSearch(cleanHomeLabel(d.name));
    pushNav({ type: 'doctorProfile', id: d.id });
  };

  const activePlaceholder = `${homeStrings.searchPlaceholderPrefix} "${
    placeholders[placeholderIdx] || 'CBC'
  }"`;

  if ((!Array.isArray(tests) || !Array.isArray(packages)) || (tests.length === 0 && packages.length === 0)) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-48">
        <Header
          variant="large"
          title={homeStrings.searchOverlayTitle || 'Search tests & checkups'}
          onBack={popNav}
        />
        <div className="p-4">
          <ErrorState
            title={language === 'hi' ? 'खोज लोड नहीं हो सकी' : 'Search is unavailable'}
            message={
              language === 'hi'
                ? 'हम इस समय टेस्ट और पैकेज लोड नहीं कर सके। कृपया पुनः प्रयास करें या होम पर जाएँ।'
                : 'We could not load tests and checkups right now. Please try again or return Home.'
            }
            retryLabel={language === 'hi' ? 'पुनः प्रयास करें' : 'Try again'}
            onRetry={() => setRetryTick((prev) => prev + 1)}
            goHomeLabel={language === 'hi' ? 'होम पर जाएँ' : 'Go Home'}
            onGoHome={resetNav}
          />
        </div>
      </div>
    );
  }

  return (
    <div key={retryTick} className="min-h-screen bg-[#F3F9F9] flex flex-col pb-48">
      <Header
        variant="large"
        title={homeStrings.searchOverlayTitle || 'Search tests & checkups'}
        subtitle={
          language === 'hi'
            ? 'लैब जाँच, चेकअप और एलर्जी पैनल खोजें'
            : 'Find lab tests, checkups, and allergens'
        }
        onBack={popNav}
      />

      <div className="px-4 -mt-3 relative z-20 flex flex-col gap-3">
        <div className="relative flex items-center">
          <SearchBar
            value={query}
            onChange={(val) => {
              setQuery(val);
              if (voiceHintVisible) setVoiceHintVisible(false);
            }}
            placeholder={activePlaceholder}
            onCameraClick={() => openUploadPrescription({ initialStep: 'scanner' })}
            onVoiceClick={() => setVoiceHintVisible((v) => !v)}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-[92px] p-1.5 text-[#5B7480] hover:text-[#0B2B33] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {voiceHintVisible && (
          <Banner
            variant="info"
            title={language === 'hi' ? 'वॉइस या त्वरित खोज सुझाव' : 'Quick voice search tip'}
            message={
              language === 'hi'
                ? 'नीचे दिए गए लोकप्रिय टेस्ट चुनें या "CBC", "Thyroid", "Vitamin D", "Dust Allergy" लिखें।'
                : 'Tap a quick term below or type any symptom, organ, allergen (like "Peanut"), or test code (like "HbA1c").'
            }
          />
        )}

        {query.trim().length > 0 && totalMatches > 0 && (
          <Tabs
            value={activeSegment}
            onChange={setActiveSegment}
            items={[
              { id: 'all' as const, label: catStrings.searchAllTab || 'All', count: totalMatches },
              {
                id: 'tests' as const,
                label: strings.common.tests || 'Tests',
                count: searchResults.tests.length,
              },
              {
                id: 'packages' as const,
                label: strings.common.packages || 'Packages',
                count: searchResults.packages.length,
              },
              {
                id: 'allergens' as const,
                label: catStrings.searchAllergensTab || 'Allergens',
                count: allergenTotal,
              },
              {
                id: 'doctors' as const,
                label: language === 'hi' ? 'विशेषज्ञ' : 'Specialists',
                count: searchResults.doctors.length,
              },
            ].filter((tab) => tab.id === 'all' || tab.count > 0)}
          />
        )}
      </div>

      <div className="px-4 py-4 flex flex-col gap-5">
        {isInitialLoading ? (
          <Skeleton variant="list" count={4} />
        ) : !query.trim() ? (
          <>
            {/* Prominent Upload Prescription Shortcut (C1 Blueprint) */}
            <button
              type="button"
              onClick={() => openUploadPrescription()}
              className="w-full rounded-[18px] p-4 bg-gradient-to-r from-[#EAF7F4] to-white border border-[#0F5C6B]/20 shadow-[var(--shadow-e1)] flex items-center justify-between gap-3 text-left cursor-pointer active:scale-[0.99] transition-transform"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-11 h-11 rounded-[14px] bg-[#0F5C6B] text-white flex items-center justify-center shrink-0">
                  <FilePlus2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[14px] font-bold text-[#0B2B33] leading-snug">
                    {catStrings.searchUploadRxTitle || 'Have a doctor prescription?'}
                  </div>
                  <div className="text-[12px] text-[#5B7480] leading-snug mt-0.5">
                    {catStrings.searchUploadRxSub ||
                      'Upload photo or PDF — our care team finds your tests'}
                  </div>
                </div>
              </div>
              <span className="px-3 py-2 rounded-[12px] bg-[#0F5C6B] text-white text-[12px] font-bold shrink-0">
                {catStrings.searchUploadRxBtn || 'Upload'}
              </span>
            </button>

            {recentSearches.length > 0 && (
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13px] font-bold text-[#0B2B33]">
                    {homeStrings.searchRecentTitle}
                  </h3>
                  <button
                    type="button"
                    onClick={clearRecentSearches}
                    className="text-[12px] font-bold text-[#0F5C6B] cursor-pointer"
                  >
                    {homeStrings.searchClearRecent}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        setQuery(item);
                        addRecentSearch(item);
                      }}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white border border-[#DCE8EA] text-[12.5px] font-semibold text-[#0B2B33] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Clock className="w-3.5 h-3.5 text-[#5B7480] shrink-0" />
                      <span className="leading-snug">{item}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-[13px] font-bold text-[#0B2B33]">
                  {homeStrings.searchPopularTitle}
                </h3>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B7480]">
                  <Mic className="w-3 h-3 text-[#0F5C6B]" />
                  <span>{language === 'hi' ? 'टैप करें या टाइप करें' : 'Tap or type'}</span>
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {placeholders.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      setQuery(chip);
                      addRecentSearch(chip);
                    }}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#EAF7F4] border border-[#DCE8EA] text-[12.5px] font-semibold text-[#0B3C49] cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : totalMatches === 0 ? (
          <div className="flex flex-col gap-4">
            <EmptyState
              icon={<Search className="w-6 h-6" />}
              title={
                language === 'hi'
                  ? `"${query}" के लिए कोई परिणाम नहीं मिला`
                  : `No matches found for "${query}"`
              }
              description={
                catStrings.searchTalkToUsSub ||
                'Our Delhi care team can help find exact tests or book by prescription.'
              }
              actionLabel={
                nearestSuggestion
                  ? (catStrings.searchNearestHint || 'Did you mean "{term}"?').replace(
                      '{term}',
                      nearestSuggestion.label
                    )
                  : language === 'hi'
                  ? 'खोज साफ़ करें'
                  : 'Clear search'
              }
              onAction={() => {
                if (!nearestSuggestion) {
                  setQuery('');
                  return;
                }
                if (
                  nearestSuggestion.type === 'destination' &&
                  nearestSuggestion.axis &&
                  nearestSuggestion.slug
                ) {
                  handleSelectDestination(
                    nearestSuggestion.axis,
                    nearestSuggestion.slug,
                    nearestSuggestion.label
                  );
                } else if (nearestSuggestion.type === 'test' && nearestSuggestion.id) {
                  pushNav({ type: 'testDetail', id: nearestSuggestion.id });
                } else if (nearestSuggestion.type === 'package' && nearestSuggestion.id) {
                  pushNav({ type: 'packageDetail', id: nearestSuggestion.id });
                }
              }}
              secondaryLabel={homeStrings.callToBookPill || 'Call to Book'}
              onSecondaryAction={() => openHelp({ context: 'Search', preselected: 'call' })}
            />
            <AdvisorBanner
              title={
                language === 'hi' ? 'सही जाँच ढूँढने में मदद चाहिए?' : "Can't find your test?"
              }
              onCall={() => openHelp({ context: 'Search', preselected: 'call' })}
              onCallback={() => pushNav({ type: 'callbackPage' })}
            />
          </div>
        ) : (
          <>
            {activeSegment === 'all' && searchResults.destinations.length > 0 && (
              <div className="flex flex-col gap-2">
                <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#5B7480]">
                  {catStrings.destinationsHeading}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {searchResults.destinations.map((dest) => (
                    <button
                      key={`${dest.axis}-${dest.slug}`}
                      type="button"
                      onClick={() => handleSelectDestination(dest.axis, dest.slug, dest.title)}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-[14px] bg-white border border-[#DCE8EA] text-[12.5px] font-bold text-[#0F5C6B] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span className="leading-snug">{dest.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeSegment === 'all' && searchResults.isTestFocusedQuery && searchResults.tests.length > 0 ? (
              <>
                <div className="flex flex-col gap-2.5">
                  <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#5B7480]">
                    {catStrings.matchingTestsHeading || 'Matching tests'}
                  </h3>
                  {searchResults.tests.slice(0, 3).map((t) => (
                    <TestRowCard
                      key={t.id}
                      test={t}
                      layout="list"
                      onOpen={handleSelectTest}
                    />
                  ))}
                </div>

                {searchResults.packagesForTopTest.length > 0 && (
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#5B7480]">
                        {(
                          catStrings.packagesIncludingName ||
                          'Packages that include {name}'
                        ).replace('{name}', searchResults.shortTopTestName)}
                      </h3>
                      {searchResults.packagesForTopTest.length > 3 && (
                        <button
                          type="button"
                          onClick={() => setActiveSegment('packages')}
                          className="text-[12.5px] font-bold text-[#0F5C6B] hover:underline shrink-0 cursor-pointer"
                        >
                          {(catStrings.seeAllCount || 'See all {n}').replace(
                            '{n}',
                            String(searchResults.packagesForTopTest.length)
                          )}
                        </button>
                      )}
                    </div>
                    {searchResults.packagesForTopTest.slice(0, 3).map((pkg) => (
                      <PackageCatalogueCard
                        key={pkg.id}
                        pkg={pkg}
                        layout="list"
                        onOpen={handleSelectPackage}
                      />
                    ))}
                  </div>
                )}

                {searchResults.tests.length > 3 && (
                  <div className="flex flex-col gap-2.5">
                    <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#5B7480]">
                      {catStrings.moreTestsHeading || 'More tests'}
                    </h3>
                    <GroupedTestList
                      tests={searchResults.tests.slice(3)}
                      onOpen={handleSelectTest}
                    />
                  </div>
                )}
              </>
            ) : (
              <>
                {(activeSegment === 'all' || activeSegment === 'packages') &&
                  searchResults.packages.length > 0 && (
                    <div className="flex flex-col gap-2.5">
                      <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#5B7480]">
                        {homeStrings.searchResultsPackages}
                      </h3>
                      {searchResults.packages.map((pkg) => (
                        <PackageCatalogueCard
                          key={pkg.id}
                          pkg={pkg}
                          layout="list"
                          onOpen={handleSelectPackage}
                        />
                      ))}
                    </div>
                  )}

                {(activeSegment === 'all' || activeSegment === 'tests') &&
                  searchResults.tests.length > 0 && (
                    <div className="flex flex-col gap-2.5">
                      <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#5B7480]">
                        {homeStrings.searchResultsTests}
                      </h3>
                      <GroupedTestList
                        tests={searchResults.tests}
                        onOpen={handleSelectTest}
                      />
                    </div>
                  )}
              </>
            )}

            {activeSegment === 'allergens' && (
              <div className="flex flex-col gap-3">
                {allergenTotal === 0 ? (
                  <EmptyState
                    icon={<Phone className="w-6 h-6" />}
                    title={
                      language === 'hi'
                        ? 'कोई एलर्जी पैनल नहीं मिला'
                        : 'No matching allergen panel found'
                    }
                    description={
                      language === 'hi'
                        ? 'सभी एलर्जी पैनल देखने के लिए एलर्जी सेक्शन खोलें।'
                        : 'Browse all allergy and food intolerance panels.'
                    }
                    actionLabel={catStrings.exploreAllergyCare || 'Explore allergy care'}
                    onAction={() => pushNav({ type: 'allergyLanding' })}
                  />
                ) : (
                  <>
                    {searchResults.allergyDestinations.length > 0 && (
                      <div className="grid grid-cols-2 gap-3">
                        {searchResults.allergyDestinations.map((dest) => (
                          <AllergyDestinationCard
                            key={dest.slug}
                            dest={dest}
                            layout="grid"
                            onOpen={(d) => {
                              if (d.opens === 'destinationPage' || d.liveTestIds.length > 1) {
                                handleSelectDestination(d.axis, d.slug, d.title);
                              } else if (d.liveTestIds[0]) {
                                pushNav({ type: 'testDetail', id: d.liveTestIds[0] });
                              }
                            }}
                          />
                        ))}
                      </div>
                    )}
                    {searchResults.allergens.length > 0 && (
                      <GroupedTestList
                        tests={searchResults.allergens}
                        onOpen={handleSelectTest}
                      />
                    )}
                  </>
                )}
              </div>
            )}

            {(activeSegment === 'all' || activeSegment === 'doctors') &&
              searchResults.doctors.length > 0 && (
                <div className="flex flex-col gap-2">
                  <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#5B7480]">
                    {homeStrings.searchResultsDoctors}
                  </h3>
                  {searchResults.doctors.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => handleSelectDoctor(d)}
                      className="w-full bg-white rounded-[18px] p-3.5 border border-[#DCE8EA] flex items-center justify-between gap-3 text-left cursor-pointer hover:border-[#138A94]"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                          <Stethoscope className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-[14px] font-bold text-[#0B2B33] leading-snug break-normal [overflow-wrap:break-word]">
                            {cleanHomeLabel(d.name)}
                          </div>
                          <div className="text-[12px] text-[#5B7480] leading-snug break-normal [overflow-wrap:break-word]">
                            {dataService.getSpecialtyName(d.specialty, language)} • {d.metro}
                          </div>
                        </div>
                      </div>
                      <div className="text-[14px] font-extrabold text-[#0B3C49] tabular-nums shrink-0">
                        {formatPrice(d.fee)}
                      </div>
                    </button>
                  ))}
                </div>
              )}
          </>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
