import React, { useEffect, useMemo, useState } from 'react';
import { Clock } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import dataService from '../../data/dataService';
import {
  Accordion,
  BottomActionBar,
  Chip,
  EmptyState,
  ErrorState,
  Header,
  Skeleton,
} from '../../components/ui';

interface ExpandedReportEntry {
  key: string;
  title: string;
  sourceLabel?: string;
  reportHours: number;
  patientName: string;
}

export const ReportTimesPage: React.FC = () => {
  const {
    cart,
    activePatient,
    user,
    familyMembers,
    popNav,
    resetNav,
    navigate,
    language,
    strings,
    hasVisitedScreen,
    markScreenVisited,
  } = useApp();

  const catStrings = strings.catalogue;
  const screenKey = 'reportTimesPage';
  const [isInitialLoading, setIsInitialLoading] = useState(() => !hasVisitedScreen(screenKey));
  const [selectedMember, setSelectedMember] = useState<string>('All');
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    if (!isInitialLoading) return;
    const t = window.setTimeout(() => {
      setIsInitialLoading(false);
      markScreenVisited(screenKey);
    }, 200);
    return () => window.clearTimeout(t);
  }, [isInitialLoading, markScreenVisited]);

  const members = useMemo(
    () => ['All', activePatient || user.name, ...familyMembers.map((m) => m.name)],
    [activePatient, user.name, familyMembers]
  );

  const uniqueMembers = Array.from(new Set(members));

  const expandedEntries = useMemo(() => {
    const items =
      selectedMember === 'All'
        ? cart
        : cart.filter((c) => (c.patientName || activePatient || user.name).includes(selectedMember));

    const entries: ExpandedReportEntry[] = [];

    items.forEach((it) => {
      const patient = it.patientName || activePatient || user.name;
      if (it.customTestIds?.length) {
        it.customTestIds.forEach((tid) => {
          const tData = dataService.getTestById(tid);
          entries.push({
            key: `${it.id}-${tid}`,
            title: tData ? dataService.getTestName(tData, language) : tid,
            sourceLabel: it.name,
            reportHours: tData?.reportHours || it.reportHours || 24,
            patientName: patient,
          });
        });
        return;
      }

      if (it.type === 'package') {
        const pkg = dataService.getPackageById(it.id);
        const pkgName = dataService.getPackageName(it.id, language);
        const testIds =
          pkg?.testIds?.length
            ? pkg.testIds
            : (pkg?.includes || []).map((inc) => inc.testId);

        if (testIds.length > 0) {
          testIds.forEach((tid) => {
            const tData = dataService.getTestById(tid);
            const incMatch = pkg?.includes?.find((inc) => inc.testId === tid);
            entries.push({
              key: `${it.id}-${tid}`,
              title: tData
                ? dataService.getTestName(tData, language)
                : incMatch?.name || pkgName,
              sourceLabel: pkgName,
              reportHours: tData?.reportHours || pkg?.reportHours || it.reportHours || 24,
              patientName: patient,
            });
          });
        } else {
          entries.push({
            key: it.id,
            title: pkgName,
            reportHours: it.reportHours || 24,
            patientName: patient,
          });
        }
        return;
      }

      entries.push({
        key: it.id,
        title: dataService.getTestName(it.id, language),
        reportHours: it.reportHours || 24,
        patientName: patient,
      });
    });

    return entries;
  }, [cart, selectedMember, activePatient, user.name, language]);

  const groupedByHours = useMemo(() => {
    const map = new Map<number, ExpandedReportEntry[]>();
    expandedEntries.forEach((entry) => {
      const h = entry.reportHours || 24;
      const arr = map.get(h) || [];
      arr.push(entry);
      map.set(h, arr);
    });
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [expandedEntries]);

  const maxHours = useMemo(() => {
    if (expandedEntries.length === 0) {
      if (cart.length === 0) return 24;
      return Math.max(...cart.map((c) => c.reportHours || 24));
    }
    return Math.max(...expandedEntries.map((e) => e.reportHours || 24));
  }, [expandedEntries, cart]);

  if (!Array.isArray(cart) || !catStrings) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-56">
        <Header
          variant="plain"
          title={language === 'hi' ? 'रिपोर्ट समय' : 'Report Timelines'}
          onBack={popNav}
        />
        <div className="p-4">
          <ErrorState
            title={language === 'hi' ? 'रिपोर्ट समय लोड नहीं हो सके' : 'Report timelines unavailable'}
            message={
              language === 'hi'
                ? 'हम इस समय रिपोर्ट समय विवरण लोड नहीं कर सके। कृपया पुनः प्रयास करें या होम पर जाएँ।'
                : 'We could not load report timelines right now. Please try again or return Home.'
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
    <div key={retryTick} className="min-h-screen bg-[#F3F9F9] flex flex-col pb-56">
      <Header
        variant="plain"
        title={language === 'hi' ? 'रिपोर्ट समय' : 'Report Timelines'}
        subtitle={
          cart.length > 0
            ? (catStrings.reportTimesTitle || 'All reports available within {hours} hours').replace(
                '{hours}',
                String(maxHours)
              )
            : undefined
        }
        onBack={popNav}
      />

      <div className="px-4 py-4 flex flex-col gap-4">
        {isInitialLoading ? (
          <Skeleton variant="list" count={4} />
        ) : cart.length === 0 ? (
          <EmptyState
            icon={<Clock className="w-6 h-6" />}
            title={language === 'hi' ? 'आपकी कार्ट खाली है' : 'No tests in your cart yet'}
            description={
              language === 'hi'
                ? 'प्रत्येक जाँच के रिपोर्ट आने का समय देखने के लिए टेस्ट या पैकेज जोड़ें।'
                : 'Add tests or packages to view exact report availability timelines per test.'
            }
            actionLabel={language === 'hi' ? 'जाँच देखें' : 'Browse tests'}
            onAction={() => navigate('tests')}
          />
        ) : (
          <>
            <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex items-center gap-3">
              <div className="w-11 h-11 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[14px] font-bold text-[#0B2B33] leading-snug">
                  {(
                    catStrings.reportTimesTitle || 'All reports available within {hours} hours'
                  ).replace('{hours}', String(maxHours))}
                </div>
                <p className="text-[12px] text-[#5B7480] leading-snug mt-0.5">
                  {language === 'hi'
                    ? 'लैब में हर पैरामीटर की जांच पूरी होते ही रिपोर्ट उपलब्ध होती जाती है।'
                    : 'Individual reports unlock as soon as each parameter is verified at the lab.'}
                </p>
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {uniqueMembers.map((m) => (
                <Chip
                  key={m}
                  label={m === 'All' ? catStrings.reportTimesAllMembers || 'All items' : m}
                  variant="choice"
                  selected={selectedMember === m}
                  onClick={() => setSelectedMember(m)}
                />
              ))}
            </div>

            <div className="flex flex-col gap-3">
              {groupedByHours.map(([hours, items], idx) => (
                <Accordion
                  key={hours}
                  title={(
                    catStrings.reportTimesGroupHeading || 'Reports within {hours} hours'
                  ).replace('{hours}', String(hours))}
                  subtitle={(catStrings.reportTimesGroupCount || '{n} reports').replace(
                    '{n}',
                    String(items.length)
                  )}
                  defaultOpen={idx === 0}
                >
                  <div className="flex flex-col gap-2 pt-2">
                    {items.map((it) => (
                      <div
                        key={it.key}
                        className="flex items-start justify-between gap-3 text-[13px] py-1.5 border-b border-[#DCE8EA]/50 last:border-none"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-[#0B2B33] leading-snug break-normal [overflow-wrap:break-word]">
                            {it.title}
                          </div>
                          {it.sourceLabel && (
                            <div className="text-[11px] text-[#5B7480] leading-snug">
                              {it.sourceLabel}
                            </div>
                          )}
                        </div>
                        <span className="text-[12px] font-bold text-[#0F5C6B] shrink-0">
                          {dataService.getReportTimeLabel(it.reportHours, language)}
                        </span>
                      </div>
                    ))}
                  </div>
                </Accordion>
              ))}
            </div>
          </>
        )}
      </div>

      <BottomActionBar
        ctaLabel={catStrings.reportTimesBackToCart || 'Back to cart'}
        onCtaClick={popNav}
        withBottomNavOffset
      />
    </div>
  );
};

export default ReportTimesPage;
