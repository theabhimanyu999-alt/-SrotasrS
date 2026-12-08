import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Calendar,
  Building2,
  User,
  TrendingUp,
  FileCheck2,
  Stethoscope,
  ChevronRight,
  CheckCircle2,
  Clock,
  Download,
  Share2,
  Printer,
  FlaskConical,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import FitLabel from '../../components/FitLabel';
import ExploreMore from '../../components/ExploreMore';
import FlowContextChip from '../../components/FlowContextChip';
import { formatDemoLabel } from '../../config/demo';
import { formatUiDate } from '../../utils/formatters';
import { openDoctorMatch } from '../../data/doctorsDiscovery';

interface RecordDetailScreenProps {
  recordId: string;
  onBack: () => void;
  onNavigateToCare: (options?: {
    type: 'tests' | 'packages' | 'doctors';
    categoryOrConcern?: string;
  }) => void;
}

export const RecordDetailScreen: React.FC<RecordDetailScreenProps> = ({
  recordId,
  onBack,
}) => {
  const { pushNav, navigate, getSpecialtiesFromReport, getResolvedRecordById, strings, language } = useApp();
  const record = getResolvedRecordById(recordId);
  const t = strings.recordsFlow || {};

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  const hasHistory = useMemo(() => {
    return (record?.values || []).some((v) => v.history && v.history.length > 0);
  }, [record]);

  const inRangeCount = useMemo(() => {
    return (record?.values || []).filter((v) => v.status === 'in').length;
  }, [record]);

  const toDiscussCount = useMemo(() => {
    return (record?.values || []).filter((v) => v.status !== 'in').length;
  }, [record]);

  if (!record) {
    return (
      <div className="flex flex-col items-center justify-center p-6 text-center font-sans min-h-[60vh]">
        <h2 className="text-lg font-bold text-[#213A58]">
          {language === 'hi' ? 'रिकॉर्ड नहीं मिला' : 'Record not found'}
        </h2>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 px-5 py-2.5 rounded-full bg-[#0C6478] text-white font-bold text-xs"
        >
          {language === 'hi' ? 'वापस जाएं' : 'Back to Records'}
        </button>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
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
          <span>{strings.rxStatus?.reviewing || (language === 'hi' ? 'समीक्षा में' : 'Reviewing')}</span>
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

  // Formatted summary line: e.g. "4 in range · 1 to discuss"
  const summaryLineText =
    inRangeCount > 0 || toDiscussCount > 0
      ? (t.resultsSummary || '{in} in range · {discuss} to discuss')
          .replace('{in}', String(inRangeCount))
          .replace('{discuss}', String(toDiscussCount))
      : record.summary || (language === 'hi' ? 'सभी परिणाम शामिल' : 'All results included');

  return (
    <div className="flex flex-col gap-4 px-5 pb-28 pt-3 font-sans select-none min-w-0">
      {/* Top Bar with Back Button and Title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 rounded-full bg-white border border-gray-200 text-[#0C6478] flex items-center justify-center hover:bg-[#EAF6F6] transition-colors shadow-2xs shrink-0 cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="min-w-0 flex-1">
          <FitLabel as="h1" maxLines={1} className="text-[17px] font-extrabold text-[#213A58] font-heading">
            {record.title}
          </FitLabel>
        </div>
      </div>

      <FlowContextChip className="-mx-5 px-5" />

      {/* Toast notification feedback */}
      {toastMessage && (
        <div className="p-3 bg-[#0C6478] text-white text-xs font-bold rounded-2xl shadow-lg text-center animate-fade-in flex items-center justify-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#46DFB1]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* (a) HEADER: Report name, date, patient, lab and status */}
      <div className="bg-white rounded-[24px] p-5 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-3 min-w-0">
        <div className="flex items-start justify-between gap-2 min-w-0">
          <div className="min-w-0 flex-1 pr-1">
            <FitLabel as="h2" maxLines={1} className="text-[18px] font-extrabold text-[#213A58] font-heading">
              {record.title}
            </FitLabel>
          </div>
          <div className="shrink-0">{getStatusBadge(record.status)}</div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#5B7186] pt-1 border-t border-gray-100">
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

        <div className="flex items-center justify-between text-[13px] text-[#5B7186] pt-1 border-t border-gray-100">
          <span className="flex items-center gap-1.5 truncate pr-2">
            <Building2 className="w-3.5 h-3.5 text-[#0C6478] shrink-0" />
            <span className="truncate">{formatDemoLabel(record.lab)}</span>
          </span>
        </div>
      </div>

      {/* (b) SUMMARY LINE: "4 in range · 1 to discuss" */}
      <div className="px-4 py-2.5 rounded-2xl bg-[#EAF6F6] border border-[#0C6478]/15 flex items-center justify-between text-[13px]">
        <div className="flex items-center gap-2 font-bold text-[#0C6478]">
          <span className="w-2 h-2 rounded-full bg-[#1E9E6A]" />
          <span>{summaryLineText}</span>
        </div>
        <span className="text-[11px] font-medium text-[#5B7186]">
          {language === 'hi' ? 'लैब सीमा अनुसार' : 'As per lab ranges'}
        </span>
      </div>

      {/* (c) RESULTS: rows grouped by test or panel, name, value, unit, reference, status badge; opens Result detail */}
      {record.values && record.values.length > 0 && (
        <div className="flex flex-col gap-2.5 mt-1 min-w-0">
          <span className="text-[12px] font-extrabold text-[#5B7186] uppercase tracking-wider px-1">
            {t.resultsTitle || 'Results'}
          </span>

          <div className="bg-white rounded-[24px] p-2 border border-[#0C6478]/10 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.05)] flex flex-col divide-y divide-gray-100">
            {record.values.map((v) => {
              const isIn = v.status === 'in';
              const isAbove = v.status === 'above';
              const isBelow = v.status === 'below';

              return (
                <button
                  key={v.test}
                  type="button"
                  onClick={() =>
                    pushNav({
                      type: 'recordResultDetail',
                      recordId: record.id,
                      testName: v.test,
                    })
                  }
                  className="p-3 rounded-xl flex items-center justify-between gap-3 text-left hover:bg-[#F4FAFA] active:scale-[0.99] transition-all cursor-pointer group select-none min-w-0"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-8 h-8 rounded-lg bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0 group-hover:bg-[#0C6478] group-hover:text-white transition-colors">
                      <FlaskConical className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1 pr-1">
                      <FitLabel as="span" maxLines={1} className="text-[14px] font-bold text-[#213A58] block leading-snug group-hover:text-[#0C6478] transition-colors">
                        {v.test}
                      </FitLabel>
                      <span className="text-[12px] text-[#5B7186] block leading-tight mt-0.5">
                        <span className="font-semibold text-[#213A58]">
                          {v.value} {v.unit}
                        </span>{' '}
                        • {language === 'hi' ? 'रेंज' : 'Range'} {v.range_low} - {v.range_high} {v.unit}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isIn && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#1E9E6A]/10 text-[#1E9E6A]">
                        {language === 'hi' ? 'सामान्य' : 'In range'}
                      </span>
                    )}
                    {isAbove && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8A317]/15 text-[#E8A317]">
                        {language === 'hi' ? 'अधिक' : 'Above'}
                      </span>
                    )}
                    {isBelow && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8A317]/15 text-[#E8A317]">
                        {language === 'hi' ? 'कम' : 'Below'}
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#0C6478] group-hover:translate-x-0.5 transition-all" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* (d) LAB REPORT ROW: with Download, Share, Print */}
      <div className="bg-white rounded-[24px] p-4 border border-[#0C6478]/10 shadow-2xs flex flex-col gap-3 min-w-0">
        <button
          type="button"
          onClick={() => pushNav({ type: 'recordLabReport', recordId: record.id })}
          className="flex items-center justify-between text-left group cursor-pointer w-full"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0 group-hover:bg-[#0C6478] group-hover:text-white transition-colors shadow-2xs">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-[14px] font-bold text-[#213A58] group-hover:text-[#0C6478] transition-colors leading-snug">
                {t.labReportTitle || 'Lab report'}
              </h3>
              <p className="text-[12px] text-[#5B7186] mt-0.5 truncate">
                {t.labReportDesc || 'As issued by the lab'}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#0C6478] group-hover:translate-x-0.5 transition-all shrink-0" />
        </button>

        {/* Quick actions: Download, Share, Print */}
        <div className="grid grid-cols-3 gap-2 pt-1 border-t border-gray-100">
          <button
            type="button"
            onClick={() => showToast(t.toastDownload || 'Report download started')}
            className="h-9 rounded-xl bg-[#F4FAFA] hover:bg-[#EAF6F6] text-[#0C6478] font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-95 border border-[#0C6478]/10"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.btnDownload || 'Download'}</span>
          </button>

          <button
            type="button"
            onClick={() => showToast(t.toastShare || 'Opening sharing options')}
            className="h-9 rounded-xl bg-[#F4FAFA] hover:bg-[#EAF6F6] text-[#0C6478] font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-95 border border-[#0C6478]/10"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{t.btnShare || 'Share'}</span>
          </button>

          <button
            type="button"
            onClick={() => showToast(t.toastPrint || 'Sending to print queue')}
            className="h-9 rounded-xl bg-[#F4FAFA] hover:bg-[#EAF6F6] text-[#0C6478] font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-95 border border-[#0C6478]/10"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t.btnPrint || 'Print'}</span>
          </button>
        </div>
      </div>

      {/* (e) TRENDS ROW: when at least one result has history */}
      {hasHistory && (
        <button
          type="button"
          onClick={() => pushNav({ type: 'recordTrends', recordId: record.id })}
          className="bg-white rounded-[24px] p-4 border border-[#0C6478]/10 shadow-2xs flex items-center justify-between text-left hover:border-[#0C6478]/35 transition-all cursor-pointer group min-w-0"
        >
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0 group-hover:bg-[#0C6478] group-hover:text-white transition-colors shadow-2xs">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[14px] font-bold text-[#213A58] block leading-snug group-hover:text-[#0C6478] transition-colors">
                {t.trendsTitle || 'Trends'}
              </span>
              <span className="text-[12px] text-[#5B7186] block leading-tight mt-0.5 truncate">
                {t.trendsDesc || 'Compare with earlier'}
              </span>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#0C6478] group-hover:translate-x-0.5 transition-all shrink-0" />
        </button>
      )}

      {/* (f) DOCTOR SUGGESTION CARD: "Doctors you can see to discuss these results" */}
      <div className="p-4 bg-white rounded-[24px] border border-[#0C6478]/15 shadow-2xs flex items-center justify-between gap-3 min-w-0">
        <div className="flex-1 min-w-0 pr-2">
          <div className="flex items-center gap-1.5 mb-1">
            <Stethoscope className="w-4 h-4 text-[#0C6478]" />
            <h4 className="text-[13px] font-bold text-[#213A58] leading-snug">
              {t.doctorsToDiscuss || 'Doctors you can see to discuss these results'}
            </h4>
          </div>
          <p className="text-[11px] text-[#5B7186] leading-snug">
            {t.doctorsToDiscussSub || 'Consult a qualified doctor in Delhi for clinical guidance.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openDoctorMatch(record.id)}
          className="h-9 px-3.5 rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white text-xs font-bold shrink-0 shadow-xs flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
        >
          <span>
            {(strings as any).doctorsSection?.discussWithDoctorBtn ||
              t.seeDoctor ||
              'Discuss with a doctor'}
          </span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* (g) EXPLORE RELATED: ExploreMore */}
      <div className="mt-2 -mx-5 px-5">
        <ExploreMore context={{ type: 'reportStory', id: record.id }} />
      </div>
    </div>
  );
};

export default RecordDetailScreen;
