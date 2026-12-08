import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  TrendingUp,
  Plus,
  Calendar,
  CheckCircle2,
  AlertCircle,
  UploadCloud,
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, ReferenceLine } from 'recharts';
import { useApp } from '../../state/AppContext';
import { PaperTexture } from '../../components/texture';
import FitLabel from '../../components/FitLabel';
import { dataService } from '../../data/dataService';
import { formatUiDate } from '../../utils/formatters';

interface RecordTrendsScreenProps {
  recordId: string;
  initialParam?: string;
  onBack: () => void;
}

export const RecordTrendsScreen: React.FC<RecordTrendsScreenProps> = ({
  recordId,
  initialParam,
  onBack,
}) => {
  const { openUploadReport, getResolvedRecordById, strings, language } = useApp();
  const record = getResolvedRecordById(recordId);
  const t = strings.recordsFlow || {};

  // Find all parameters with history in this record
  const paramsWithHistory = useMemo(() => {
    return (record?.values || []).filter((v) => v.history && v.history.length > 0);
  }, [record]);

  // Selected parameter
  const [selectedParamName, setSelectedParamName] = useState<string>(() => {
    if (initialParam && paramsWithHistory.some((p) => p.test === initialParam)) {
      return initialParam;
    }
    return paramsWithHistory[0]?.test || '';
  });

  const selectedParam = useMemo(() => {
    return paramsWithHistory.find((p) => p.test === selectedParamName) || paramsWithHistory[0];
  }, [paramsWithHistory, selectedParamName]);

  const chartData = useMemo(() => {
    if (!selectedParam || !selectedParam.history) return [];
    return selectedParam.history.map((h) => ({
      date: formatUiDate(h.date),
      value: h.value,
      limit: selectedParam.normalLimit || selectedParam.range_high,
    }));
  }, [selectedParam]);

  // Sorted newest first for readings list
  const readingsList = useMemo(() => {
    if (!selectedParam || !selectedParam.history) return [];
    return [...selectedParam.history].reverse();
  }, [selectedParam]);

  if (!record || paramsWithHistory.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-6 text-center font-sans min-h-[60vh]">
        <h2 className="text-lg font-bold text-[#213A58]">{t.noHistoryData || 'No history data'}</h2>
        <p className="text-xs text-[#5B7186] mt-1">
          {t.noHistoryDesc || 'None of the test parameters in this record have prior historical readings.'}
        </p>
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

  const upperLimit = selectedParam?.normalLimit || selectedParam?.range_high || 5.6;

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
            {t.trendsTitle || 'Trends'}
          </FitLabel>
          <span className="text-[11px] text-[#5B7186] block truncate">
            {t.trendsDesc || 'Compare with earlier'} • {record.title}
          </span>
        </div>
      </div>

      {/* Parameter Chips at the top (only parameters that have history) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
        {paramsWithHistory.map((param) => {
          const isSelected = param.test === selectedParam?.test;
          return (
            <button
              key={param.test}
              type="button"
              onClick={() => setSelectedParamName(param.test)}
              className={`h-8 px-4 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer active:scale-95 ${
                isSelected
                  ? 'bg-[#0C6478] text-white shadow-xs'
                  : 'bg-white text-[#5B7186] border border-gray-200 hover:border-gray-300'
              }`}
            >
              {dataService.getTestName(param.test, language)}
            </button>
          );
        })}
      </div>

      {/* History Trend Chart (Recharts) */}
      {selectedParam && (
        <PaperTexture className="rounded-[24px] p-5 border border-[#0C6478]/10 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-3.5 bg-white">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-[14px] font-bold text-[#0C6478] font-heading">
                <TrendingUp className="w-4 h-4" />
                <span>{dataService.getTestName(selectedParam.test, language)} {t.readingsSuffix || 'readings'}</span>
              </div>
              <p className="text-[12px] text-[#5B7186] mt-0.5">
                {language === 'hi'
                  ? `${selectedParam.history?.length || 0} परिणाम दर्ज`
                  : `${selectedParam.history?.length || 0} readings recorded`}
              </p>
            </div>

            <span className="text-[12px] font-black text-[#0C6478] bg-[#EAF6F6] px-2.5 py-1 rounded-full tabular-nums">
              {selectedParam.value} {selectedParam.unit}
            </span>
          </div>

          {/* Recharts Container */}
          <div className="h-44 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5B7186' }} />
                <YAxis
                  domain={['dataMin - 0.5', 'dataMax + 0.5']}
                  tick={{ fontSize: 11, fill: '#5B7186' }}
                />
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
                  name={`${dataService.getTestName(selectedParam.test, language)} ${selectedParam.unit}`}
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

      {/* Plain list of readings with dates */}
      <div className="flex flex-col gap-2 mt-1">
        <span className="text-[12px] font-extrabold text-[#5B7186] uppercase tracking-wider px-1">
          {t.historicalReadings || 'Historical readings'}
        </span>

        <div className="bg-white rounded-[22px] p-2 border border-[#0C6478]/10 shadow-[0_4px_16px_-2px_rgba(12,100,120,0.05)] flex flex-col divide-y divide-gray-100">
          {readingsList.map((reading, idx) => {
            const isLatest = idx === 0;
            const isAbove = reading.value > upperLimit;

            return (
              <div key={reading.date} className="p-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-[#213A58] block">{formatUiDate(reading.date)}</span>
                    <span className="text-[11px] text-[#5B7186]">
                      {isLatest
                        ? (t.currentReportReading || 'Current report reading')
                        : (t.priorReading || 'Prior reading')}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-black text-[#213A58] text-[14px] tabular-nums font-heading block">
                    {reading.value} {selectedParam?.unit}
                  </span>
                  {isAbove ? (
                    <span className="text-[10px] font-bold text-[#E8A317] inline-flex items-center gap-0.5">
                      <AlertCircle className="w-3 h-3" />
                      {t.aboveLimit || 'Above limit'}
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-[#1E9E6A] inline-flex items-center gap-0.5">
                      <CheckCircle2 className="w-3 h-3" />
                      {t.inRange || 'In range'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* "Add an older report to extend this trend" which opens Add records */}
      <div className="p-4 bg-[#EAF6F6]/60 rounded-[22px] border border-[#0C6478]/15 flex items-center justify-between gap-3 mt-1">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-xl bg-[#0C6478] text-white flex items-center justify-center shrink-0 shadow-2xs">
            <UploadCloud className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-[13px] font-bold text-[#213A58] leading-snug">
              {t.addOlderReportPrompt || 'Add an older report to extend this trend'}
            </h4>
            <p className="text-[11px] text-[#5B7186] mt-0.5 leading-tight">
              {t.comparePreviousDesc || 'Compare your previous laboratory values over time'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openUploadReport}
          className="h-9 px-3.5 rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white text-xs font-bold shrink-0 shadow-xs flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t.btnAddOlder || 'Add older report'}</span>
        </button>
      </div>
    </div>
  );
};

export default RecordTrendsScreen;
