import React from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Info,
  ArrowRight,
  HelpCircle,
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, ReferenceLine } from 'recharts';
import { useApp } from '../../state/AppContext';
import { PaperTexture } from '../../components/texture';
import FitLabel from '../../components/FitLabel';
import { formatUiDate } from '../../utils/formatters';
import { openDoctorMatch } from '../../data/doctorsDiscovery';

interface RecordResultDetailScreenProps {
  recordId: string;
  testName: string;
  onBack: () => void;
  onNavigateToCare: (options?: {
    type: 'tests' | 'packages' | 'doctors';
    categoryOrConcern?: string;
  }) => void;
}

export const RecordResultDetailScreen: React.FC<RecordResultDetailScreenProps> = ({
  recordId,
  testName,
  onBack,
}) => {
  const { strings, language, navigate, getSpecialtiesFromReport, getResolvedRecordById } = useApp();
  const record = getResolvedRecordById(recordId);
  const t = strings.recordsFlow || {};

  const param = record?.values?.find((v) => v.test.toLowerCase() === testName.toLowerCase());

  // Visual helper for range position
  const getPositionPercent = (val: number, low: number, high: number) => {
    const minVal = low === 0 ? 0 : low * 0.7;
    const maxVal = high * 1.3;
    const clamped = Math.max(minVal, Math.min(val, maxVal));
    return Math.round(((clamped - minVal) / (maxVal - minVal)) * 100);
  };

  if (!record || !param) {
    return (
      <div className="flex flex-col items-center justify-center p-6 text-center font-sans min-h-[60vh]">
        <h2 className="text-lg font-bold text-[#213A58]">{t.recordNotFound || 'Parameter not found'}</h2>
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

  const isAbove = param.status === 'above';
  const isBelow = param.status === 'below';
  const isIn = param.status === 'in';
  const markerPos = getPositionPercent(param.value, param.range_low, param.range_high);

  const hasHistory = param.history && param.history.length > 0;
  const upperLimit = param.normalLimit || param.range_high || 5.6;

  const chartData = hasHistory
    ? param.history!.map((h) => ({
        date: formatUiDate(h.date),
        value: h.value,
        limit: upperLimit,
      }))
    : [];

  return (
    <div className="flex flex-col gap-4 px-5 pb-28 pt-3 font-sans select-none min-w-0">
      {/* Top Bar with Back Button */}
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
            {param.test}
          </FitLabel>
          <span className="text-[11px] text-[#5B7186] block truncate">
            {record.title} • {formatUiDate(record.dateFormatted)}
          </span>
        </div>
      </div>

      {/* 1. Range Card for that parameter at the top */}
      <PaperTexture className="rounded-[24px] p-5 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-3 bg-white">
        <div className="flex items-start justify-between gap-2 min-w-0">
          <div className="flex-1 min-w-0 pr-2">
            <span className="text-[11px] font-bold text-[#5B7186] uppercase tracking-wider block mb-0.5">
              Measured Parameter
            </span>
            <FitLabel as="h2" maxLines={1} className="text-[18px] font-extrabold text-[#213A58] font-heading">
              {param.test}
            </FitLabel>
            <span className="text-[12px] text-[#5B7186] block mt-0.5">
              Lab printed range: {param.range_low} - {param.range_high} {param.unit}
            </span>
          </div>

          <div className="text-right shrink-0">
            <span className="text-[20px] font-black text-[#213A58] tabular-nums font-heading">
              {param.value} <span className="text-[13px] font-normal text-[#5B7186]">{param.unit}</span>
            </span>

            <div className="flex justify-end mt-1">
              {isIn && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#1E9E6A]/10 text-[#1E9E6A]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {t.inRange || 'In range'}
                </span>
              )}
              {isAbove && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E8A317]/15 text-[#E8A317]">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {t.aboveRange || 'Above range'}
                </span>
              )}
              {isBelow && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E8A317]/15 text-[#E8A317]">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {t.belowRange || 'Below range'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Range Bar Visualizer */}
        <div className="mt-2 pt-2 border-t border-gray-100">
          <div className="relative h-2.5 w-full rounded-full bg-gray-200 overflow-visible">
            {/* Safe in-range band in middle */}
            <div className="absolute left-[25%] right-[25%] top-0 bottom-0 bg-[#1E9E6A]/30 rounded-full" />

            {/* Marker Indicator */}
            <div
              className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white shadow-md -ml-2 transition-all"
              style={{
                left: `${markerPos}%`,
                backgroundColor: isIn ? '#1E9E6A' : '#E8A317',
              }}
            />
          </div>

          {/* Range labels */}
          <div className="flex justify-between text-[11px] text-[#5B7186] mt-2 tabular-nums">
            <span>{t.lowerLimit || 'Lower Limit'} ({param.range_low})</span>
            <span className="font-semibold text-[#1E9E6A]">{t.printedLabRange || 'Printed Lab Range'}</span>
            <span>{t.upperLimit || 'Upper Limit'} ({param.range_high})</span>
          </div>
        </div>
      </PaperTexture>

      {/* 2. Existing History Chart below it (WHEN HISTORY EXISTS) */}
      {hasHistory && (
        <PaperTexture className="rounded-[24px] p-5 border border-[#0C6478]/10 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-3.5 bg-white">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-[14px] font-bold text-[#0C6478] font-heading">
                <TrendingUp className="w-4 h-4" />
                <span>{t.historicalReadings || 'Historical Readings'}</span>
              </div>
              <p className="text-[12px] text-[#5B7186] mt-0.5">
                {language === 'hi'
                  ? `पिछले परीक्षणों के ${param.history?.length} रिकॉर्ड्स`
                  : `${param.history?.length} readings across prior checkups`}
              </p>
            </div>
            <span className="text-[12px] font-extrabold text-[#E8A317] bg-[#E8A317]/10 px-2.5 py-0.5 rounded-full">
              {param.value} {param.unit} {t.currentBadge || 'Current'}
            </span>
          </div>

          <div className="h-44 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5B7186' }} />
                <YAxis domain={['dataMin - 0.5', 'dataMax + 0.5']} tick={{ fontSize: 11, fill: '#5B7186' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid rgba(12,100,120,0.2)',
                    fontSize: '12px',
                  }}
                />
                <ReferenceLine
                  y={upperLimit}
                  stroke="#1E9E6A"
                  strokeDasharray="3 3"
                  label={{
                    value: t.limitLabel ? t.limitLabel.replace('{val}', String(upperLimit)) : `Limit ${upperLimit}`,
                    fill: '#1E9E6A',
                    fontSize: 10,
                    position: 'insideTopLeft',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  name={`${param.test} ${param.unit}`}
                  stroke="#0C6478"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#0C6478', strokeWidth: 2, stroke: '#FFFFFF' }}
                  activeDot={{ r: 7, fill: '#46DFB1' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </PaperTexture>
      )}

      {/* 3. Plain-language note ("What this test shows", from data summary) */}
      <div className="p-4 bg-[#EAF6F6] rounded-[22px] border border-[#0C6478]/15 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#0C6478] shrink-0 mt-0.5" />
        <div className="flex-1">
          <h3 className="text-[13px] font-bold text-[#0C6478] font-heading">
            {t.whatThisShows || 'What this test shows'}
          </h3>
          <p className="text-[12px] text-[#213A58] mt-1 leading-relaxed">
            {param.showsNote}
          </p>
        </div>
      </div>

      {/* 4. Doctors you can see to discuss these results card */}
      <div className="p-4 bg-white rounded-[24px] border border-[#0C6478]/15 shadow-2xs flex items-center justify-between gap-3">
        <div className="flex-1 min-w-0 pr-2">
          <h4 className="text-[13px] font-bold text-[#213A58]">
            {t.doctorsToDiscuss || 'Doctors you can see to discuss these results'}
          </h4>
          <p className="text-[11px] text-[#5B7186] mt-0.5 leading-snug">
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

      {/* 5. Questions to ask your doctor block with three generic questions */}
      <div className="bg-white rounded-[24px] p-4 border border-[#0C6478]/12 shadow-2xs flex flex-col gap-2.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center">
            <HelpCircle className="w-4 h-4" />
          </div>
          <h3 className="text-[13px] font-bold text-[#213A58]">
            {t.questionsTitle || 'Questions to ask your doctor'}
          </h3>
        </div>

        <ul className="flex flex-col gap-2 pt-1">
          {[
            t.q1 || 'What could explain this result?',
            t.q2 || 'Should I repeat the test, and when?',
            t.q3 || 'Do I need other tests?',
          ].map((q, idx) => (
            <li
              key={idx}
              className="p-2.5 rounded-xl bg-[#F4FAFA] border border-[#0C6478]/10 text-[12px] text-[#213A58] flex items-center gap-2 font-medium"
            >
              <span className="w-5 h-5 rounded-full bg-white text-[#0C6478] font-bold text-[10px] flex items-center justify-center shrink-0 shadow-2xs">
                {idx + 1}
              </span>
              <span>{q}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 6. Standing Medical Disclaimer (EXACT sentence mandated) */}
      <div className="p-4 rounded-2xl bg-white border border-gray-200 text-center text-[12px] text-[#5B7186] leading-relaxed">
        Ranges are as printed by the lab. This is not a diagnosis. Please discuss your results with a doctor.
      </div>
    </div>
  );
};

export default RecordResultDetailScreen;
