import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  AlertTriangle,
  Plus,
  Search,
  Trash2,
  Building2,
  Headphones,
  Sparkles,
  CalendarClock,
  UserCheck,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import dataService, { TestItem, PackageItem } from '../../data/dataService';
import prescriptionConfig from '../../config/prescription';
import PrescriptionStepper from './PrescriptionStepper';
import {
  MatchedTestRow,
  UnavailableTestRow,
  findSmartSavingPackage,
  isPrescriptionOlderThanMonths,
  doesPatientNameMismatch,
  findDuplicateBookedOrder,
} from '../../utils/prescriptionMatcher';
import { formatPrice, formatUiDate } from '../../utils/formatters';

interface S4TestsFoundScreenProps {
  doctorName: string;
  prescribedDate: string;
  detectedPatientName: string;
  selectedMemberName: string;
  rows: MatchedTestRow[];
  unavailableRows: UnavailableTestRow[];
  needsTeamLines: string[];
  switchedPackage: PackageItem | null;
  dismissedSmartSaving: boolean;
  onUpdateRows: (rows: MatchedTestRow[]) => void;
  onSwitchToPackage: (pkg: PackageItem | null) => void;
  onDismissSmartSaving: () => void;
  onSelectMemberName: (name: string) => void;
  onBack: () => void;
  onAskAdvisor: () => void;
  onContinue: () => void;
}

export const S4TestsFoundScreen: React.FC<S4TestsFoundScreenProps> = ({
  doctorName,
  prescribedDate,
  detectedPatientName,
  selectedMemberName,
  rows,
  unavailableRows,
  needsTeamLines,
  switchedPackage,
  dismissedSmartSaving,
  onUpdateRows,
  onSwitchToPackage,
  onDismissSmartSaving,
  onSelectMemberName,
  onBack,
  onAskAdvisor,
  onContinue,
}) => {
  const { strings, language, orders, user, familyMembers } = useApp();
  const shouldReduceMotion = useReducedMotion();
  const t = strings.rxFlow.s4;
  const rxT = strings.rxFlow;

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mismatchResolved, setMismatchResolved] = useState(false);

  const liveTests = useMemo(() => dataService.getLiveTests(), []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const pool = liveTests;
    if (!q) return pool.slice(0, 12);
    return pool
      .filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          (item.alsoKnownAs || []).some((a) => a.toLowerCase().includes(q)) ||
          item.category.toLowerCase().includes(q)
      )
      .slice(0, 16);
  }, [liveTests, searchQuery]);

  const activeTests = useMemo(() => rows.map((r) => r.selectedTest), [rows]);

  // Strict Smart Saving rule: ONLY show if a live package covers all active tests AND pkg.price < sum(tests.price)
  const smartSaving = useMemo(() => {
    if (switchedPackage || dismissedSmartSaving) return null;
    return findSmartSavingPackage(activeTests);
  }, [activeTests, switchedPackage, dismissedSmartSaving]);

  const activeTestIdsSet = useMemo(() => new Set(activeTests.map((x) => x.id)), [activeTests]);

  const oldRxCheck = useMemo(
    () => isPrescriptionOlderThanMonths(prescribedDate, prescriptionConfig.prescriptionMaxAgeMonths),
    [prescribedDate]
  );

  const hasNameMismatch = useMemo(
    () => !mismatchResolved && doesPatientNameMismatch(detectedPatientName, selectedMemberName),
    [mismatchResolved, detectedPatientName, selectedMemberName]
  );

  const duplicateOrder = useMemo(
    () => findDuplicateBookedOrder(activeTests.map((a) => a.name), orders),
    [activeTests, orders]
  );

  const allPartnerOnly = useMemo(() => {
    if (switchedPackage) return dataService.isPartnerOnly(switchedPackage);
    return activeTests.length > 0 && activeTests.every((test) => dataService.isPartnerOnly(test));
  }, [switchedPackage, activeTests]);

  const totalAmount = useMemo(() => {
    if (switchedPackage) return switchedPackage.price;
    return activeTests.reduce((acc, item) => acc + item.price, 0);
  }, [switchedPackage, activeTests]);

  const handleSelectSuggestion = (rowId: string, altIndex: 0 | 1) => {
    onUpdateRows(
      rows.map((r) => {
        if (r.rowId !== rowId || !r.alternatives) return r;
        return {
          ...r,
          selectedAltIndex: altIndex,
          selectedTest: r.alternatives[altIndex],
          status: 'matched',
        };
      })
    );
  };

  const handleRemoveRow = (rowId: string) => {
    onUpdateRows(rows.filter((r) => r.rowId !== rowId));
  };

  const handleAddCatalogueTest = (test: TestItem, writtenNote?: string) => {
    if (activeTestIdsSet.has(test.id)) return;
    if (switchedPackage) onSwitchToPackage(null);
    const nextRow: MatchedTestRow = {
      rowId: `manual-${Date.now()}-${test.id}`,
      writtenText: writtenNote || '',
      status: 'matched',
      selectedTest: test,
    };
    onUpdateRows([...rows, nextRow]);
  };

  const headerTitle =
    rows.length === 1
      ? t.foundCountSingular
      : rows.length > 1
      ? t.foundCount.replace('{count}', String(rows.length))
      : t.noAutoMatched;

  const canProceed = Boolean(switchedPackage) || rows.length > 0;
  const cleanDocName = (doctorName || '').replace(/^Dr\.?\s*/i, '');

  const matchingFamilyMember = useMemo(() => {
    if (!detectedPatientName) return null;
    const all = [user.name, ...familyMembers.map((f) => f.name)];
    return all.find(
      (n) =>
        n.toLowerCase().includes(detectedPatientName.toLowerCase()) ||
        detectedPatientName.toLowerCase().includes(n.toLowerCase())
    );
  }, [detectedPatientName, user.name, familyMembers]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center bg-[#F4FAFA]">
      <div className="w-full max-w-[430px] h-full flex flex-col bg-[#F4FAFA] shadow-2xl overflow-hidden">
        {/* Top Bar */}
        <div className="bg-white px-4 pt-3.5 pb-2.5 flex items-center justify-between gap-2 border-b border-gray-100">
          <button
            type="button"
            onClick={onBack}
            aria-label={rxT.back}
            className="w-11 h-11 rounded-full hover:bg-gray-100 text-[#0C6478] flex items-center justify-center cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="text-center min-w-0 flex-1">
            <h2 className="text-[17px] font-extrabold text-[#213A58] font-heading truncate">
              {headerTitle}
            </h2>
            <p className="text-[11px] font-semibold text-[#1E9E6A] truncate">
              {t.reviewLineTrust}
            </p>
          </div>
          <div className="w-11" />
        </div>

        <PrescriptionStepper
          current={2}
          labels={{
            scan: rxT.stepperScan,
            tests: rxT.stepperTests,
            book: rxT.stepperBook,
          }}
        />

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3 pb-28">
          {/* Detected Meta Chips */}
          {(doctorName || prescribedDate || detectedPatientName) && (
            <div className="flex flex-wrap gap-1.5">
              {cleanDocName && (
                <span className="px-2.5 py-1 rounded-full bg-white border border-[#0C6478]/20 text-[11.5px] font-bold text-[#0C6478]">
                  {t.doctorChip.replace('{name}', cleanDocName)}
                </span>
              )}
              {prescribedDate && (
                <span className="px-2.5 py-1 rounded-full bg-white border border-[#0C6478]/20 text-[11.5px] font-bold text-[#213A58]">
                  {t.dateChip.replace('{date}', formatUiDate(prescribedDate))}
                </span>
              )}
              {detectedPatientName && (
                <span className="px-2.5 py-1 rounded-full bg-white border border-[#0C6478]/20 text-[11.5px] font-bold text-[#213A58]">
                  {t.patientChip.replace('{name}', detectedPatientName)}
                </span>
              )}
            </div>
          )}

          {/* Privacy & Team confirmation line */}
          <div className="px-3.5 py-2.5 rounded-2xl bg-[#EAF6F6] border border-[#0C6478]/15 flex items-center gap-2 text-[11.5px] font-semibold text-[#0C6478]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span className="leading-snug">{t.teamCheckNote}</span>
          </div>

          {/* Edge Case Warnings */}
          {oldRxCheck.isOld && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-2.5">
              <CalendarClock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[12.5px] font-extrabold text-amber-900">
                  {t.warnOldRxTitle.replace('{months}', String(prescriptionConfig.prescriptionMaxAgeMonths))}
                </div>
                <p className="text-[11.5px] text-amber-800 mt-0.5 leading-snug">
                  {t.warnOldRxBody.replace('{date}', formatUiDate(prescribedDate))}
                </p>
              </div>
            </div>
          )}

          {hasNameMismatch && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 flex flex-col gap-2">
              <div className="flex items-start gap-2.5">
                <UserCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-[12.5px] font-extrabold text-amber-900">
                    {t.warnMismatchTitle}
                  </div>
                  <p className="text-[11.5px] text-amber-800 mt-0.5 leading-snug">
                    {t.warnMismatchBody
                      .replace('{detected}', detectedPatientName)
                      .replace('{member}', selectedMemberName)}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pl-6">
                {matchingFamilyMember ? (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectMemberName(matchingFamilyMember);
                      setMismatchResolved(true);
                    }}
                    className="h-8 px-3 rounded-full bg-[#0C6478] text-white text-[11.5px] font-bold cursor-pointer"
                  >
                    {t.warnMismatchSwitch.replace('{member}', matchingFamilyMember)}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setMismatchResolved(true)}
                  className="h-8 px-3 rounded-full bg-white border border-amber-300 text-amber-900 text-[11.5px] font-bold cursor-pointer"
                >
                  {t.warnMismatchKeep}
                </button>
              </div>
            </div>
          )}

          {duplicateOrder && (
            <div className="p-3.5 rounded-2xl bg-[#EAF6F6] border border-[#0C6478]/25 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[#0C6478] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[12.5px] font-extrabold text-[#213A58]">
                  {t.warnDuplicateTitle}
                </div>
                <p className="text-[11.5px] text-[#5B7186] mt-0.5 leading-snug">
                  {t.warnDuplicateBody
                    .replace('{date}', formatUiDate(duplicateOrder.date))
                    .replace('{orderId}', duplicateOrder.orderId)}
                </p>
              </div>
            </div>
          )}

          {/* Smart Saving Card — ONLY shown when strictly cheaper package covers ALL matched tests */}
          {smartSaving && (
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
              className="rounded-[22px] p-4 bg-gradient-to-br from-[#0C6478] to-[#15919B] text-white shadow-md flex flex-col gap-2.5"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#80EE98]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t.smartSavingBadge}</span>
              </div>
              <div className="text-[14px] font-extrabold font-heading leading-snug">
                {t.smartSavingTitle
                  .replace('{pkgName}', smartSaving.pkg.name)
                  .replace('{count}', String(smartSaving.coveredCount))
                  .replace('{pkgPrice}', String(smartSaving.pkg.price))
                  .replace('{saveAmount}', String(smartSaving.savingsAmount))}
              </div>
              <div className="text-[11.5px] text-white/85">
                {t.smartSavingSub
                  .replace('{separateSum}', String(smartSaving.separateSum))
                  .replace('{pkgPrice}', String(smartSaving.pkg.price))}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onSwitchToPackage(smartSaving.pkg)}
                  className="h-9 px-4 rounded-full bg-white text-[#0C6478] text-[12px] font-extrabold cursor-pointer"
                >
                  {t.smartSavingSwap}
                </button>
                <button
                  type="button"
                  onClick={onDismissSmartSaving}
                  className="h-9 px-3 rounded-full bg-white/15 text-white text-[12px] font-bold cursor-pointer"
                >
                  {t.smartSavingDismiss}
                </button>
              </div>
            </motion.div>
          )}

          {/* Active Switched Package Banner */}
          {switchedPackage && (
            <div className="p-4 rounded-[22px] bg-[#E8F9F0] border border-[#1E9E6A]/35 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1E9E6A] text-white text-[10px] font-black uppercase mb-1">
                    <Check className="w-3 h-3" />
                    <span>{t.smartSavingBadge}</span>
                  </span>
                  <h3 className="text-[15px] font-extrabold text-[#213A58] leading-snug">
                    {switchedPackage.name}
                  </h3>
                  <p className="text-[12px] text-[#5B7186] mt-0.5">
                    {dataService.getPackageHeadlineLabel(switchedPackage, language)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[16px] font-black text-[#0C6478] tabular-nums">
                    {formatPrice(switchedPackage.price)}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSwitchToPackage(null)}
                className="self-start h-8 px-3 rounded-full bg-white border border-[#0C6478]/20 text-[#0C6478] text-[11.5px] font-bold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{t.undoPackage}</span>
              </button>
            </div>
          )}

          {/* Editable List of Matched Tests (hidden/collapsed if swapped to package, with ability to revert above) */}
          {!switchedPackage && (
            <div className="flex flex-col gap-2.5">
              {rows.map((row) => {
                const isCheck = row.status === 'check_this';
                const isPartner = dataService.isPartnerOnly(row.selectedTest);
                return (
                  <motion.div
                    key={row.rowId}
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
                    className={`rounded-2xl p-3.5 bg-white border shadow-2xs flex flex-col gap-2 ${
                      isCheck ? 'border-amber-300 bg-amber-50/30' : 'border-[#0C6478]/12'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap mb-1">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                              isCheck
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-[#1E9E6A]/12 text-[#1E9E6A]'
                            }`}
                          >
                            {isCheck ? t.statusCheckThis : t.statusMatched}
                          </span>
                          {isPartner && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                              <Building2 className="w-2.5 h-2.5 shrink-0" />
                              <span>{t.partnerBadge}</span>
                            </span>
                          )}
                        </div>
                        <h4 className="text-[14px] font-extrabold text-[#213A58] leading-snug">
                          {row.selectedTest.name}
                        </h4>
                        {row.writtenText && (
                          <div className="text-[11px] text-[#5B7186] mt-0.5 break-words">
                            <span className="font-semibold">{t.writtenPrefix}</span>{' '}
                            “{row.writtenText}”
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col items-end justify-between shrink-0 gap-2">
                        <span className="text-[14.5px] font-black text-[#0C6478] tabular-nums">
                          {formatPrice(row.selectedTest.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveRow(row.rowId)}
                          aria-label={`${t.removeLabel} ${row.selectedTest.name}`}
                          className="w-9 h-9 rounded-full hover:bg-rose-50 text-gray-400 hover:text-rose-600 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Two selectable suggestions when status === 'check_this' */}
                    {isCheck && row.alternatives && (
                      <div className="pt-2 border-t border-amber-200/70 flex flex-col gap-1.5">
                        <span className="text-[11px] font-bold text-amber-900">
                          {t.pickOneHint}
                        </span>
                        <div className="grid grid-cols-1 gap-1.5">
                          {row.alternatives.map((alt, idx) => {
                            const picked = row.selectedTest.id === alt.id;
                            return (
                              <button
                                key={`${row.rowId}-alt-${alt.id}-${idx}`}
                                type="button"
                                onClick={() => handleSelectSuggestion(row.rowId, idx as 0 | 1)}
                                className={`min-h-[40px] px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                                  picked
                                    ? 'bg-[#EAF6F6] border-[#0C6478] text-[#0C6478]'
                                    : 'bg-white border-gray-200 text-[#213A58]'
                                }`}
                              >
                                <span className="text-[12.5px] font-bold leading-snug">{alt.name}</span>
                                <span className="text-[12px] font-black tabular-nums shrink-0">
                                  {formatPrice(alt.price)}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Add a test Search Drawer Toggle */}
          <div className="bg-white rounded-2xl border border-[#0C6478]/15 overflow-hidden">
            <button
              type="button"
              onClick={() => setIsSearchOpen((v) => !v)}
              className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-2 text-[#0C6478] font-extrabold text-[13.5px] cursor-pointer hover:bg-[#F4FAFA]"
            >
              <span className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                <span>{t.addTestBtn}</span>
              </span>
              {isSearchOpen && <X className="w-4 h-4" />}
            </button>

            {isSearchOpen && (
              <div className="p-3.5 pt-2 border-t border-gray-100 flex flex-col gap-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#5B7186] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchTestPlaceholder}
                    className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F4FAFA] border border-[#0C6478]/20 text-[13px] text-[#213A58] focus:outline-none focus:border-[#0C6478]"
                  />
                </div>
                <div className="max-h-56 overflow-y-auto flex flex-col gap-1.5">
                  {searchResults.map((item) => {
                    const already = activeTestIdsSet.has(item.id);
                    return (
                      <div
                        key={item.id}
                        className="p-2.5 rounded-xl bg-[#F8FBFB] border border-gray-100 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-[12.5px] font-bold text-[#213A58] leading-snug">
                            {item.name}
                          </div>
                          <div className="text-[11px] font-bold text-[#0C6478] tabular-nums">
                            {formatPrice(item.price)}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={already}
                          onClick={() => handleAddCatalogueTest(item)}
                          className={`h-8 px-3 rounded-full text-[11.5px] font-bold shrink-0 cursor-pointer ${
                            already
                              ? 'bg-[#1E9E6A]/15 text-[#1E9E6A]'
                              : 'bg-[#0C6478] text-white'
                          }`}
                        >
                          {already ? t.addedBtn : t.addBtn}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Not Available Tests with Nearest Catalogue Alternative */}
          {unavailableRows.length > 0 && (
            <div className="rounded-2xl p-3.5 bg-white border border-gray-200 flex flex-col gap-2">
              <div className="text-[12.5px] font-extrabold text-[#213A58]">
                {t.notAvailableTitle}
              </div>
              {unavailableRows.map((u) => (
                <div
                  key={u.rowId}
                  className="p-3 rounded-xl bg-gray-50 border border-gray-200 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-bold text-[#213A58]">{u.writtenText}</span>
                    <span className="px-2 py-0.5 rounded-full bg-gray-200 text-[#5B7186] text-[10px] font-bold">
                      {t.notAvailableBadge}
                    </span>
                  </div>
                  {u.nearestTest && (
                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-gray-200">
                      <div className="min-w-0">
                        <span className="text-[10.5px] text-[#5B7186] block">{t.nearestLabel}</span>
                        <span className="text-[12px] font-bold text-[#0C6478] block">
                          {u.nearestTest.name} ({formatPrice(u.nearestTest.price)})
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={activeTestIdsSet.has(u.nearestTest.id)}
                        onClick={() => u.nearestTest && handleAddCatalogueTest(u.nearestTest, u.writtenText)}
                        className="h-8 px-3 rounded-full bg-[#0C6478] text-white text-[11px] font-bold shrink-0 cursor-pointer disabled:opacity-45"
                      >
                        {activeTestIdsSet.has(u.nearestTest.id) ? t.addedBtn : t.useNearest}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Needs Our Team (Unmatched lines) + Ask Advisor */}
          {needsTeamLines.length > 0 && (
            <div className="rounded-2xl p-4 bg-[#EAF6F6] border border-[#0C6478]/20 flex flex-col gap-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[13px] font-extrabold text-[#0C6478]">
                    {t.needsTeamTitle}
                  </div>
                  <p className="text-[11.5px] text-[#5B7186] mt-0.5 leading-snug">
                    {t.needsTeamDesc}
                  </p>
                </div>
              </div>
              <ul className="flex flex-wrap gap-1.5">
                {needsTeamLines.map((line, i) => (
                  <li
                    key={`nt-${i}`}
                    className="px-2.5 py-1 rounded-lg bg-white border border-[#0C6478]/15 text-[12px] font-bold text-[#213A58]"
                  >
                    {line}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={onAskAdvisor}
                className="self-start h-9 px-4 rounded-full bg-[#0C6478] text-white text-[12px] font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <Headphones className="w-3.5 h-3.5" />
                <span>{t.askAdvisorBtn}</span>
              </button>
            </div>
          )}

          {!canProceed && (
            <div className="text-center text-[12px] font-bold text-rose-700 py-1">
              {t.emptySelectionWarn}
            </div>
          )}
        </div>

        {/* Sticky Bottom CTA */}
        <div className="p-4 bg-white border-t border-gray-100 flex items-center justify-between gap-3">
          <div className="shrink-0">
            <div className="text-[11px] font-semibold text-[#5B7186]">{rxT.stepperTests}</div>
            <div className="text-[17px] font-black text-[#0C6478] tabular-nums">
              {formatPrice(totalAmount)}
            </div>
          </div>
          <button
            type="button"
            disabled={!canProceed}
            onClick={onContinue}
            className="flex-1 h-12 rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-extrabold text-[14px] flex items-center justify-center shadow-md disabled:opacity-45 cursor-pointer"
          >
            {allPartnerOnly ? t.proceedPartnerCallback : t.proceedToSlot}
          </button>
        </div>
      </div>
    </div>
  );
};

export default S4TestsFoundScreen;
