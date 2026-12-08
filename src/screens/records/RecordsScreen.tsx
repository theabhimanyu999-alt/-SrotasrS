import React, { useState, useMemo } from 'react';
import {
  FileText,
  Search,
  Plus,
  Calendar,
  Building2,
  ChevronRight,
  User,
  X,
  UploadCloud,
  CheckCircle2,
  Clock,
  Stethoscope,
  FileSpreadsheet,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../../state/AppContext';
import { PullToRefresh, useTabSessionLoading, Shimmer, SkeletonBlock } from '../../components/loading';
import FitLabel from '../../components/FitLabel';
import { initialRecords, RecordItem } from '../../data/recordsData';
import { formatDemoLabel } from '../../config/demo';
import { formatUiDate, formatUiDateTime } from '../../utils/formatters';
import {
  getPrescriptionStatusLabel,
  getPrescriptionStatusStyle,
  resolveMatchedCatalogueItems,
} from '../../utils/prescriptionHelper';
import { openDoctorMatch } from '../../data/doctorsDiscovery';
import { DoctorAllVisitsPage } from '../doctors';

interface RecordsScreenProps {
  onNavigateToCare?: (filter?: { type: 'tests' | 'packages' | 'doctors'; categoryOrConcern?: string }) => void;
}

type RecordsTab = 'reports' | 'doctorVisits' | 'prescriptions';

export const RecordsScreen: React.FC<RecordsScreenProps> = ({ onNavigateToCare }) => {
  const {
    language,
    pushNav,
    activePatient,
    setActivePatient,
    user,
    familyMembers,
    uploadedRecords,
    appointments,
    prescriptionRequests,
    openUploadPrescription,
    openUploadReport,
    strings,
  } = useApp();

  const [activeTab, setActiveTab] = useState<RecordsTab>('reports');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddOptions, setShowAddOptions] = useState(false);
  const { isLoading, refresh } = useTabSessionLoading('records', 600);

  const t = strings.recordsFlow || {};

  // =========================================================================
  // 1. REPORTS DATA
  // =========================================================================
  const allReports = useMemo<RecordItem[]>(() => {
    const list: RecordItem[] = initialRecords.filter((r) => r.type === 'report');

    // Add user uploaded records
    if (uploadedRecords && uploadedRecords.length > 0) {
      uploadedRecords.forEach((ur) => {
        const dateObj = new Date(ur.date);
        const monthKey = !isNaN(dateObj.getTime())
          ? dateObj.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
          : 'Recent';

        list.push({
          id: ur.id,
          type: 'report',
          title: ur.title,
          date: ur.date,
          dateFormatted: formatUiDate(ur.date),
          monthKey,
          patient: ur.patientName || activePatient || user.name,
          lab: 'User Upload (Archived)',
          status: 'ready',
          summary: language === 'hi' ? 'अपलोड किया गया स्वास्थ्य रिकॉर्ड' : 'Uploaded health record',
        });
      });
    }

    return list;
  }, [uploadedRecords, activePatient, user.name, language]);

  const filteredReports = useMemo(() => {
    return allReports.filter((rec) => {
      // Patient filter
      if (activePatient && activePatient !== user.name) {
        if (rec.patient && rec.patient.toLowerCase() !== activePatient.toLowerCase()) {
          return false;
        }
      }
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = rec.title.toLowerCase().includes(q);
        const matchLab = rec.lab.toLowerCase().includes(q);
        const matchPatient = rec.patient.toLowerCase().includes(q);
        const matchSummary = (rec.summary || '').toLowerCase().includes(q);
        if (!matchTitle && !matchLab && !matchPatient && !matchSummary) {
          return false;
        }
      }
      return true;
    });
  }, [allReports, activePatient, user.name, searchQuery]);

  const groupedReportsByMonth = useMemo(() => {
    const sorted = [...filteredReports].sort((a, b) => {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

    const groups: { [month: string]: RecordItem[] } = {};
    sorted.forEach((rec) => {
      const month = rec.monthKey || 'Other';
      if (!groups[month]) groups[month] = [];
      groups[month].push(rec);
    });

    return Object.entries(groups).map(([month, items]) => ({
      month,
      items,
    }));
  }, [filteredReports]);

  // =========================================================================
  // 2. DOCTOR VISITS DATA (Upcoming first, then past)
  // =========================================================================
  const filteredAppointments = useMemo(() => {
    return appointments.filter((appt) => {
      // Patient filter
      if (activePatient && activePatient !== user.name) {
        if (appt.patientName && appt.patientName.toLowerCase() !== activePatient.toLowerCase()) {
          return false;
        }
      }
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchDoc = appt.doctorName.toLowerCase().includes(q);
        const matchSpec = appt.specialty.toLowerCase().includes(q);
        const matchClinic = appt.clinic.toLowerCase().includes(q);
        if (!matchDoc && !matchSpec && !matchClinic) {
          return false;
        }
      }
      return true;
    });
  }, [appointments, activePatient, user.name, searchQuery]);

  const upcomingVisits = useMemo(() => {
    return filteredAppointments.filter((a) => a.status === 'confirmed');
  }, [filteredAppointments]);

  const pastVisits = useMemo(() => {
    return filteredAppointments.filter((a) => a.status !== 'confirmed');
  }, [filteredAppointments]);

  // =========================================================================
  // 3. PRESCRIPTIONS DATA
  // =========================================================================
  const prescriptionItems = useMemo(() => {
    return prescriptionRequests.filter((p) => {
      if (activePatient && activePatient !== user.name) {
        if (p.patientName && p.patientName.toLowerCase() !== activePatient.toLowerCase()) {
          return false;
        }
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchId = p.id.toLowerCase().includes(q);
        const matchPatient = p.patientName.toLowerCase().includes(q);
        const matchNotes = (p.notes || '').toLowerCase().includes(q);
        if (!matchId && !matchPatient && !matchNotes) {
          return false;
        }
      }
      return true;
    });
  }, [prescriptionRequests, activePatient, user.name, searchQuery]);

  // Helpers
  const getStatusBadge = (status: RecordItem['status']) => {
    if (status === 'ready') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#1E9E6A]/10 text-[#1E9E6A]">
          <CheckCircle2 className="w-3 h-3" />
          <span>{t.statusReportReady || 'Report ready'}</span>
        </span>
      );
    }
    if (status === 'under_review') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E8A317]/15 text-[#E8A317]">
          <Clock className="w-3 h-3" />
          <span>{getPrescriptionStatusLabel('Reviewing', strings, language)}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#0C6478]/10 text-[#0C6478]">
        <Clock className="w-3 h-3" />
        <span>{t.statusProcessing || 'Processing'}</span>
      </span>
    );
  };

  const getPrescriptionStatusBadge = (status: string) => {
    const st = getPrescriptionStatusStyle(status);
    const lbl = getPrescriptionStatusLabel(status, strings, language);
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${st.bg} ${st.text} ${st.border}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
        <span>{lbl}</span>
      </span>
    );
  };

  const isItemUploaded = (recId: string, lab: string) => {
    return (
      (uploadedRecords && uploadedRecords.some((ur) => ur.id === recId)) ||
      lab.toLowerCase().includes('upload')
    );
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4 px-5 pb-28 pt-2 font-sans select-none animate-pulse">
        <div className="flex items-center justify-between">
          <SkeletonBlock className="h-7 w-32 rounded-md" />
          <SkeletonBlock className="h-8 w-24 rounded-full" />
        </div>
        <SkeletonBlock className="h-11 w-full rounded-2xl" />
        <SkeletonBlock className="h-10 w-full rounded-2xl" />
        <div className="flex flex-col gap-3 mt-2">
          {[1, 2, 3].map((i) => (
            <Shimmer key={i} className="h-28 rounded-[22px] bg-white border border-gray-100 p-4" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <PullToRefresh onRefresh={() => refresh(600)}>
      <div className="flex flex-col gap-4 px-5 pb-28 pt-2 font-sans select-none min-w-0">
        {/* Header with Title and Add Records button */}
        <div className="flex items-center justify-between gap-3 min-w-0">
          <div>
            <h1 className="text-[22px] font-extrabold text-[#213A58] font-heading tracking-tight">
              {t.records || 'Records'}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setShowAddOptions((prev) => !prev)}
            className="h-9 px-3.5 rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white text-xs font-bold shrink-0 shadow-xs flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addRecords || 'Add records'}</span>
          </button>
        </div>

        {/* Inline Add Record Choice Card (replaces popup sheet) */}
        {showAddOptions && (
          <div className="bg-white rounded-[20px] p-3.5 border border-[#0C6478]/20 shadow-sm flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#213A58]">
                {strings.upload?.chooseRecordType || 'Choose record type'}
              </span>
              <button
                type="button"
                onClick={() => setShowAddOptions(false)}
                className="p-1 text-[#5B7186] hover:text-[#213A58] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowAddOptions(false);
                  openUploadPrescription();
                }}
                className="p-3 rounded-xl bg-[#EAF6F6] text-left cursor-pointer"
              >
                <span className="text-[12.5px] font-bold text-[#0C6478] block">
                  {strings.upload?.uploadPrescriptionChoice || 'Upload prescription'}
                </span>
                <span className="text-[11px] text-[#5B7186] block mt-0.5">Scan or PDF</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddOptions(false);
                  openUploadReport();
                }}
                className="p-3 rounded-xl bg-[#F4FAFA] border border-[#DCE8EA] text-left cursor-pointer"
              >
                <span className="text-[12.5px] font-bold text-[#213A58] block">
                  {strings.upload?.uploadOldReportChoice || 'Upload old report'}
                </span>
                <span className="text-[11px] text-[#5B7186] block mt-0.5">Prior lab file</span>
              </button>
            </div>
          </div>
        )}

        {/* Patient Switcher (routes to P3 Family page) */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => pushNav({ type: 'profileSubpage', page: 'family' })}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#0C6478]/15 text-[#0C6478] text-[11px] font-bold hover:bg-[#EAF6F6] transition-all shadow-2xs cursor-pointer active:scale-95"
          >
            <User className="w-3 h-3 text-[#0C6478]" />
            <span className="truncate max-w-[220px]">
              {activePatient === user.name ? `${user.name} (Self)` : activePatient}
            </span>
            <ChevronRight className="w-3 h-3 opacity-60" />
          </button>
        </div>

        {/* Search Field */}
        <div className="relative w-full">
          <Search className="w-4 h-4 text-[#5B7186] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder || 'Search records'}
            className="w-full h-11 pl-10 pr-9 rounded-2xl bg-white border border-gray-200 text-[13px] text-[#213A58] placeholder:text-[#5B7186] focus:outline-none focus:border-[#0C6478] shadow-2xs transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Three-Tab Segmented Control: Reports | Doctor visits | Prescriptions (Hindi: रिपोर्ट | डॉक्टर विज़िट | पर्चे) */}
        <div className="grid grid-cols-3 p-1 rounded-2xl bg-[#EAF6F6]/70 border border-[#0C6478]/12 shadow-2xs">
          <button
            type="button"
            onClick={() => setActiveTab('reports')}
            className={`py-2 px-1 text-center text-xs font-extrabold rounded-xl transition-all cursor-pointer truncate ${
              activeTab === 'reports'
                ? 'bg-white text-[#0C6478] shadow-xs'
                : 'text-[#5B7186] hover:text-[#213A58]'
            }`}
          >
            {t.tabReports || (language === 'hi' ? 'रिपोर्ट' : 'Reports')}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('doctorVisits')}
            className={`py-2 px-1 text-center text-xs font-extrabold rounded-xl transition-all cursor-pointer truncate ${
              activeTab === 'doctorVisits'
                ? 'bg-white text-[#0C6478] shadow-xs'
                : 'text-[#5B7186] hover:text-[#213A58]'
            }`}
          >
            {t.tabDoctorVisits || (language === 'hi' ? 'डॉक्टर विज़िट' : 'Doctor visits')}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('prescriptions')}
            className={`py-2 px-1 text-center text-xs font-extrabold rounded-xl transition-all cursor-pointer truncate ${
              activeTab === 'prescriptions'
                ? 'bg-white text-[#0C6478] shadow-xs'
                : 'text-[#5B7186] hover:text-[#213A58]'
            }`}
          >
            {t.tabPrescriptions || (language === 'hi' ? 'पर्चे' : 'Prescriptions')}
          </button>
        </div>

        {/* =============================================================== */}
        {/* TAB 1: REPORTS VIEW                                             */}
        {/* =============================================================== */}
        {activeTab === 'reports' && (
          <div className="flex flex-col gap-5 mt-1">
            {groupedReportsByMonth.length === 0 ? (
              <div className="py-12 bg-white rounded-[24px] border border-dashed border-gray-200 p-6 text-center flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center">
                  <FileText className="w-6 h-6" />
                </div>
                <p className="text-[14px] font-semibold text-[#213A58] max-w-[280px] leading-relaxed">
                  {t.recordsEmptyReportStory || (language === 'hi' ? 'आपकी रिपोर्ट यहाँ दिखेंगी।' : 'Your reports will appear here.')}
                </p>
                {onNavigateToCare && (
                  <button
                    type="button"
                    onClick={() => onNavigateToCare({ type: 'tests' })}
                    className="mt-1 h-10 px-5 rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-bold text-xs transition-colors shadow-xs cursor-pointer flex items-center justify-center"
                  >
                    {t.bookATest || (language === 'hi' ? 'जाँच बुक करें' : 'Book a test')}
                  </button>
                )}
              </div>
            ) : (
              groupedReportsByMonth.map(({ month, items }) => (
                <div key={month} className="flex flex-col gap-2.5">
                  <span className="text-[11px] font-extrabold text-[#5B7186] uppercase tracking-wider px-1">
                    {month}
                  </span>

                  <div className="flex flex-col gap-3">
                    {items.map((record) => {
                      const uploaded = isItemUploaded(record.id, record.lab);
                      return (
                        <button
                          key={record.id}
                          type="button"
                          onClick={() => pushNav({ type: 'recordDetail', recordId: record.id })}
                          className="w-full text-left bg-white p-4 rounded-[22px] border border-[#0C6478]/12 shadow-[0_4px_16px_-2px_rgba(12,100,120,0.05)] hover:border-[#0C6478]/35 transition-all flex flex-col gap-2.5 active:scale-[0.99] cursor-pointer group select-none min-w-0"
                        >
                          {/* Top: Title, Status Chip, Uploaded tag */}
                          <div className="flex items-start justify-between gap-2 min-w-0">
                            <div className="flex-1 min-w-0 pr-1">
                              <FitLabel
                                as="h3"
                                maxLines={1}
                                className="text-[15px] font-extrabold text-[#213A58] group-hover:text-[#0C6478] transition-colors"
                              >
                                {record.title}
                              </FitLabel>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {uploaded && (
                                <span className="px-2 py-0.5 rounded-full bg-[#EAF6F6] text-[#0C6478] text-[10px] font-bold">
                                  {t.uploadedTag || 'Uploaded'}
                                </span>
                              )}
                              {getStatusBadge(record.status)}
                            </div>
                          </div>

                          {/* Meta: Date & Patient */}
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#5B7186]">
                            <span className="flex items-center gap-1 shrink-0">
                              <Calendar className="w-3.5 h-3.5 text-[#0C6478]" />
                              <span>{formatUiDate(record.dateFormatted)}</span>
                            </span>
                            <span className="text-gray-300">•</span>
                            <span className="flex items-center gap-1 shrink-0">
                              <User className="w-3.5 h-3.5 text-[#0C6478]" />
                              <span>{record.patient}</span>
                            </span>
                          </div>

                          {/* Lab Partner line */}
                          <div className="flex items-center justify-between text-[12px] text-[#5B7186] pt-1 border-t border-gray-100">
                            <span className="flex items-center gap-1.5 truncate pr-2">
                              <Building2 className="w-3.5 h-3.5 text-[#0C6478] shrink-0" />
                              <span className="truncate">{formatDemoLabel(record.lab)}</span>
                            </span>
                            <ChevronRight className="w-4 h-4 text-[#0C6478] group-hover:translate-x-0.5 transition-transform shrink-0" />
                          </div>

                          {/* One-line summary + Discuss with a doctor link */}
                          {record.summary && (
                            <div className="pt-1.5 border-t border-gray-50 flex items-center justify-between text-[12px]">
                              <span className="font-semibold text-[#0C6478] truncate pr-2">
                                {record.summary}
                              </span>
                              <span className="text-[11px] text-[#5B7186] shrink-0">
                                {language === 'hi' ? 'विवरण' : 'Details'} →
                              </span>
                            </div>
                          )}

                          {record.status === 'ready' && (
                            <div className="pt-1 border-t border-gray-50 flex justify-end">
                              <span
                                role="button"
                                tabIndex={0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openDoctorMatch(record.id);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    openDoctorMatch(record.id);
                                  }
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[12px] font-semibold cursor-pointer"
                              >
                                <Stethoscope className="w-3.5 h-3.5" />
                                <span>
                                  {(strings as any).doctorsSection?.discussWithDoctorBtn ||
                                    (language === 'hi' ? 'डॉक्टर से चर्चा करें' : 'Discuss with a doctor')}
                                </span>
                              </span>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* =============================================================== */}
        {/* TAB 2: DOCTOR VISITS VIEW (unified v3 Visits view)              */}
        {/* =============================================================== */}
        {activeTab === 'doctorVisits' && (
          <DoctorAllVisitsPage embedded />
        )}

        {/* =============================================================== */}
        {/* TAB 3: PRESCRIPTIONS VIEW                                       */}
        {/* =============================================================== */}
        {activeTab === 'prescriptions' && (
          <div className="flex flex-col gap-3 mt-1">
            <button
              type="button"
              onClick={openUploadPrescription}
              className="w-full h-11 rounded-2xl bg-[#EAF6F6] hover:bg-[#0C6478] text-[#0C6478] hover:text-white border border-[#0C6478]/20 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <UploadCloud className="w-4 h-4" />
              <span>{strings.upload?.uploadPrescriptionCta || 'Upload a prescription'}</span>
            </button>

            {prescriptionItems.length === 0 ? (
              <div className="py-12 bg-white rounded-[24px] border border-dashed border-gray-200 p-6 text-center flex flex-col items-center gap-2.5">
                <div className="w-12 h-12 rounded-full bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center">
                  <FileSpreadsheet className="w-6 h-6" />
                </div>
                <h3 className="text-[15px] font-bold text-[#213A58]">
                  {t.noPrescriptionsFound || (language === 'hi' ? 'कोई पर्चा उपलब्ध नहीं' : 'No prescriptions found')}
                </h3>
                <p className="text-[12px] text-[#5B7186] max-w-[260px]">
                  {t.noPrescriptionsDesc ||
                    (language === 'hi'
                      ? 'अपना पर्चा अपलोड करें, हमारी टीम इसमें लिखी जाँचें ढूँढ देगी।'
                      : 'Upload your prescription so our care team can find the tests written in it.')}
                </p>
                <button
                  type="button"
                  onClick={openUploadPrescription}
                  className="mt-2 px-5 py-2 rounded-full bg-[#0C6478] text-white font-bold text-xs shadow-xs cursor-pointer"
                >
                  {strings.upload?.uploadPrescriptionCta || 'Upload a prescription'}
                </button>
              </div>
            ) : (
              prescriptionItems.map((p) => {
                const resolvedTests = resolveMatchedCatalogueItems(p.matchedItems, language);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => pushNav({ type: 'prescriptionStatus', recordId: p.id })}
                    className="w-full text-left bg-white p-4 rounded-[22px] border border-[#0C6478]/12 shadow-[0_4px_16px_-2px_rgba(12,100,120,0.05)] hover:border-[#0C6478]/35 transition-all flex flex-col gap-2.5 active:scale-[0.99] cursor-pointer group select-none min-w-0"
                  >
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <div className="flex-1 min-w-0 pr-1">
                        <FitLabel
                          as="h3"
                          maxLines={1}
                          className="text-[15px] font-extrabold text-[#213A58] group-hover:text-[#0C6478] transition-colors"
                        >
                          {(strings.prescriptionDetail?.rxHeaderLabel || 'Prescription {id}').replace('{id}', p.id)}
                        </FitLabel>
                      </div>
                      <div className="shrink-0">{getPrescriptionStatusBadge(p.status)}</div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#5B7186]">
                      <span className="flex items-center gap-1 shrink-0">
                        <Calendar className="w-3.5 h-3.5 text-[#0C6478]" />
                        <span>{formatUiDateTime(p.createdAt)}</span>
                      </span>
                      <span className="text-gray-300">•</span>
                      <span className="flex items-center gap-1 shrink-0">
                        <User className="w-3.5 h-3.5 text-[#0C6478]" />
                        <span>{p.patientName}</span>
                      </span>
                    </div>

                    {p.thumbnails && p.thumbnails.length > 0 && (
                      <div className="flex items-center justify-between text-[12px] text-[#5B7186] bg-[#F4FAFA] px-3 py-2 rounded-xl">
                        <span className="flex items-center gap-1.5 truncate pr-2">
                          <FileText className="w-3.5 h-3.5 text-[#0C6478] shrink-0" />
                          <span className="truncate">{p.thumbnails[0].name}</span>
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#0C6478] group-hover:translate-x-0.5 transition-transform shrink-0" />
                      </div>
                    )}

                    {resolvedTests.length > 0 && (
                      <div className="pt-0.5 flex items-center justify-between text-[12px] gap-2">
                        <span className="font-semibold text-[#0C6478] truncate">
                          {resolvedTests.map((it) => it.localizedName).join(', ')}
                        </span>
                        <span className="text-[11px] font-bold text-[#0C6478] shrink-0">
                          {strings.prescriptionDetail?.viewTests || (language === 'hi' ? 'जाँचें देखें' : 'View tests')}
                        </span>
                      </div>
                    )}

                    {p.status === 'Needs a clearer photo' && (
                      <div className="text-[12px] font-semibold text-rose-700 break-words">
                        {(language === 'hi' ? p.clarityReasonHi : p.clarityReason) ||
                          strings.prescriptionDetail?.defaultClarityReason ||
                          'Part of the page is blurred.'}
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        )}

      </div>
    </PullToRefresh>
  );
};

export default RecordsScreen;
