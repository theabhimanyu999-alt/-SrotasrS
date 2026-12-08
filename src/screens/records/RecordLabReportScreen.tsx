import React, { useState } from 'react';
import {
  ArrowLeft,
  Download,
  Share2,
  Printer,
  CheckCircle2,
  Clock,
  FileText,
  Building2,
  QrCode,
  Stethoscope,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { PaperTexture } from '../../components/texture';
import FitLabel from '../../components/FitLabel';
import { formatDemoLabel } from '../../config/demo';
import { formatUiDate, formatUiDateTime } from '../../utils/formatters';
import { openDoctorMatch } from '../../data/doctorsDiscovery';

interface RecordLabReportScreenProps {
  recordId: string;
  onBack: () => void;
  onNavigateToJourneys?: () => void;
}

export const RecordLabReportScreen: React.FC<RecordLabReportScreenProps> = ({
  recordId,
  onBack,
  onNavigateToJourneys,
}) => {
  const { pushNav, resetNav, getResolvedRecordById, strings, language } = useApp();
  const record = getResolvedRecordById(recordId);
  const t = strings.recordsFlow || {};

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  if (!record) {
    return (
      <div className="flex flex-col items-center justify-center p-6 text-center font-sans min-h-[60vh]">
        <h2 className="text-lg font-bold text-[#213A58]">{t.recordNotFound || 'Record not found'}</h2>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 px-5 py-2.5 rounded-full bg-[#0C6478] text-white font-bold text-xs"
        >
          {t.backToRecords || (language === 'hi' ? 'वापस जाएं' : 'Back')}
        </button>
      </div>
    );
  }

  // If report is not ready yet
  if (record.status !== 'ready') {
    return (
      <div className="flex flex-col gap-4 px-5 pb-28 pt-3 font-sans select-none min-w-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-white border border-gray-200 text-[#0C6478] flex items-center justify-center hover:bg-[#EAF6F6] transition-colors shadow-2xs shrink-0 cursor-pointer"
            aria-label={language === 'hi' ? 'वापस जाएं' : 'Back'}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0 flex-1">
            <FitLabel as="h1" maxLines={1} className="text-[17px] font-extrabold text-[#213A58] font-heading">
              {t.labReportTitle || 'Lab report'}
            </FitLabel>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-[24px] p-6 border border-[#0C6478]/15 shadow-sm text-center flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center">
            <Clock className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="text-[16px] font-extrabold text-[#213A58] font-heading">
            {t.notReadyYet || 'Your report is not ready yet'}
          </h2>
          <p className="text-[13px] text-[#5B7186] max-w-[280px]">
            {record.expectedReadyTime
              ? formatUiDateTime(record.expectedReadyTime)
              : `Expected by ${formatUiDate(new Date())}, 08:30 PM`}. Testing is currently in progress at a partner lab.
          </p>
          <button
            type="button"
            onClick={() => {
              if (onNavigateToJourneys) {
                onNavigateToJourneys();
              } else {
                resetNav();
                pushNav({ type: 'bookingsPage' });
              }
            }}
            className="mt-2 px-5 py-2.5 rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-bold text-xs transition-colors shadow-xs cursor-pointer"
          >
            {t.trackInJourneys || 'Track in Bookings'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 px-5 pb-28 pt-3 font-sans select-none min-w-0">
      {/* Top Bar */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 rounded-full bg-white border border-gray-200 text-[#0C6478] flex items-center justify-center hover:bg-[#EAF6F6] transition-colors shadow-2xs shrink-0 cursor-pointer"
          aria-label={language === 'hi' ? 'वापस जाएं' : 'Back'}
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="min-w-0 flex-1">
          <FitLabel as="h1" maxLines={1} className="text-[17px] font-extrabold text-[#213A58] font-heading">
            {t.labReportTitle || 'Lab report'}
          </FitLabel>
          <span className="text-[11px] text-[#5B7186] block truncate">
            {record.title} • {formatUiDate(record.dateFormatted)}
          </span>
        </div>
      </div>

      {/* Toast feedback */}
      {toastMessage && (
        <div className="p-3 bg-[#0C6478] text-white text-xs font-bold rounded-2xl shadow-lg text-center animate-fade-in flex items-center justify-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#46DFB1]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Paper-style first-page preview (clearly labelled sample page) */}
      <PaperTexture className="rounded-[24px] p-5 border border-gray-300 shadow-[0_8px_30px_rgba(12,100,120,0.08)] bg-white flex flex-col gap-4 relative overflow-hidden">
        {/* Report Preview Watermark Banner */}
        <div className="bg-[#EAF6F6] text-[#0C6478] font-extrabold text-[11px] uppercase tracking-wider py-1 px-3 rounded-md text-center border border-[#0C6478]/15">
          {t.reportPreviewLabel?.replace('{id}', record.id) || (language === 'hi' ? `रिपोर्ट पूर्वावलोकन · ${record.id}` : `Report preview · ${record.id}`)}
        </div>

        {/* Lab Header */}
        <div className="flex items-start justify-between border-b-2 border-gray-800 pb-3">
          <div>
            <div className="flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-[#0C6478]" />
              <h2 className="text-[14px] font-black uppercase text-[#213A58] tracking-tight">
                {formatDemoLabel(record.lab)}
              </h2>
            </div>
            <p className="text-[10px] text-[#5B7186] mt-0.5">
              {language === 'hi' ? 'पार्टनर प्रयोगशाला रिपोर्ट' : 'Partner Laboratory Report'}
            </p>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-bold text-[#0C6478] block">LAB REF: {record.id.toUpperCase()}-DEL</span>
            <span className="text-[9px] text-[#5B7186]">DELHI NCR</span>
          </div>
        </div>

        {/* Patient & Sample Meta */}
        <div className="grid grid-cols-2 gap-2 text-[11px] bg-gray-50 p-3 rounded-xl border border-gray-200/80">
          <div>
            <span className="text-[#5B7186] block text-[10px]">PATIENT NAME:</span>
            <strong className="text-[#213A58]">{record.patient}</strong>
          </div>
          <div>
            <span className="text-[#5B7186] block text-[10px]">REPORT DATE:</span>
            <strong className="text-[#213A58]">{formatUiDate(record.dateFormatted)}</strong>
          </div>
          <div>
            <span className="text-[#5B7186] block text-[10px]">SAMPLE TYPE:</span>
            <span className="text-[#213A58] font-medium">Venous Whole Blood</span>
          </div>
          <div>
            <span className="text-[#5B7186] block text-[10px]">STATUS:</span>
            <span className="text-[#1E9E6A] font-bold">Authorised & Released</span>
          </div>
        </div>

        {/* Results Table Header & Rows */}
        <div className="flex flex-col">
          <div className="grid grid-cols-12 text-[10px] font-black uppercase tracking-wider bg-gray-100 py-1.5 px-2 rounded-t-lg border-b border-gray-200 text-[#213A58]">
            <span className="col-span-5">Investigation</span>
            <span className="col-span-3 text-right">Result</span>
            <span className="col-span-4 text-right">Ref. Interval</span>
          </div>

          <div className="divide-y divide-gray-100 border-x border-b border-gray-100 rounded-b-lg">
            {(record.values || []).length > 0 ? (
              (record.values || []).map((v) => {
                const isAbnormal = v.status !== 'in';
                return (
                  <div key={v.test} className="grid grid-cols-12 text-[11px] py-2 px-2 items-center">
                    <div className="col-span-5 pr-1">
                      <span className="font-bold text-[#213A58] block leading-tight">{v.test}</span>
                    </div>
                    <div className="col-span-3 text-right">
                      <span className={`font-black tabular-nums ${isAbnormal ? 'text-amber-800 underline' : 'text-[#213A58]'}`}>
                        {v.value} {v.unit}
                      </span>
                    </div>
                    <div className="col-span-4 text-right text-[10px] text-[#5B7186] tabular-nums">
                      {v.range_low} - {v.range_high} {v.unit}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="grid grid-cols-12 text-[11px] py-3 px-2 items-center">
                <div className="col-span-8 pr-1">
                  <span className="font-bold text-[#213A58] block leading-tight">{record.title}</span>
                  <span className="text-[10px] text-[#5B7186] block mt-0.5">{record.summary}</span>
                </div>
                <div className="col-span-4 text-right text-[10px] font-semibold text-[#0C6478]">
                  {language === 'hi' ? 'अपलोड की गई प्रति' : 'Uploaded PDF'}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer of preview: End of report */}
        <div className="pt-2 border-t border-gray-200 flex items-center justify-end text-[10px] font-bold text-[#213A58]">
          <span>{t.endOfReport || (language === 'hi' ? 'रिपोर्ट समाप्त' : 'END OF REPORT')}</span>
        </div>
      </PaperTexture>

      {/* Page indicator & Document attribution line */}
      <div className="text-center flex flex-col items-center gap-1 py-1">
        <span className="text-[12px] font-bold text-[#213A58]">
          {t.pageIndicator?.replace('{cur}', '1').replace('{total}', '2') || 'Page 1 of 2'}
        </span>
        <p className="text-[12px] text-[#5B7186]">
          {t.asIssuedByLab || 'Report as issued by the lab partner.'}
        </p>
      </div>

      {/* Bottom Action Row: Download, Share, Print */}
      <div className="grid grid-cols-3 gap-2 pt-1">
        <button
          type="button"
          onClick={() => showToast(t.toastDownload || 'Report download started')}
          className="h-11 rounded-2xl bg-white border border-[#0C6478]/20 hover:border-[#0C6478] text-[#0C6478] font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs hover:bg-[#EAF6F6] transition-all cursor-pointer active:scale-95"
        >
          <Download className="w-4 h-4" />
          <span>{t.btnDownload || 'Download'}</span>
        </button>

        <button
          type="button"
          onClick={() => showToast(t.toastShare || 'Opening sharing options')}
          className="h-11 rounded-2xl bg-white border border-[#0C6478]/20 hover:border-[#0C6478] text-[#0C6478] font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs hover:bg-[#EAF6F6] transition-all cursor-pointer active:scale-95"
        >
          <Share2 className="w-4 h-4" />
          <span>{t.btnShare || 'Share'}</span>
        </button>

        <button
          type="button"
          onClick={() => showToast(t.toastPrint || 'Sending to print queue')}
          className="h-11 rounded-2xl bg-[#0C6478] hover:bg-[#094e5e] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer active:scale-95"
        >
          <Printer className="w-4 h-4" />
          <span>{t.btnPrint || 'Print'}</span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => openDoctorMatch(record.id)}
        className="w-full min-h-[44px] rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13.5px] font-semibold flex items-center justify-center gap-2 cursor-pointer"
      >
        <Stethoscope className="w-4 h-4" />
        <span>
          {(strings as any).doctorsSection?.discussWithDoctorBtn ||
            (language === 'hi' ? 'डॉक्टर से चर्चा करें' : 'Discuss with a doctor')}
        </span>
      </button>
    </div>
  );
};

export default RecordLabReportScreen;
