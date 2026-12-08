import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  AlertCircle,
  Camera,
  FileUp,
  Lock,
  RefreshCw,
  Headphones,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import prescriptionConfig from '../../config/prescription';
import PrescriptionStepper from './PrescriptionStepper';
import { ScanningDocumentIllustration } from './PrescriptionIllustrations';
import {
  splitDataUrl,
  matchExtractedLinesToCatalogue,
  VisionAnalysisResponse,
  PrescriptionMatchResult,
} from '../../utils/prescriptionMatcher';
import type { RxPageDraft } from './types';

interface S3ReadingScreenProps {
  pages: RxPageDraft[];
  onCancel: () => void;
  onRetakeCamera: () => void;
  onChooseFileAgain: () => void;
  onReadingSuccess: (vision: VisionAnalysisResponse, matched: PrescriptionMatchResult) => void;
  onFallbackAdvisor: (reason: 'timeout' | 'unreadable' | 'error') => void;
}

export const S3ReadingScreen: React.FC<S3ReadingScreenProps> = ({
  pages,
  onCancel,
  onRetakeCamera,
  onChooseFileAgain,
  onReadingSuccess,
  onFallbackAdvisor,
}) => {
  const { strings } = useApp();
  const t = strings.rxFlow.s3;
  const rxT = strings.rxFlow;

  const [stepIdx, setStepIdx] = useState<0 | 1 | 2>(0);
  const [phase, setPhase] = useState<'reading' | 'not_rx' | 'failed'>('reading');
  const [rejectionMessage, setRejectionMessage] = useState<string>('');
  const [attemptKey, setAttemptKey] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  const runAnalysis = useCallback(async () => {
    setPhase('reading');
    setStepIdx(0);
    setRejectionMessage('');

    const step1Timer = setTimeout(() => setStepIdx(1), 900);
    const step2Timer = setTimeout(() => setStepIdx(2), 2000);

    const controller = new AbortController();
    abortRef.current = controller;
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, prescriptionConfig.readingTimeoutMs);

    try {
      const payloadPages = pages.map((p) => {
        const { mimeType, dataBase64 } = splitDataUrl(p.processedDataUrl);
        return {
          mimeType: mimeType || p.mimeType || 'image/jpeg',
          dataBase64,
        };
      });

      const resp = await fetch('/api/prescription/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pages: payloadPages }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      clearTimeout(step1Timer);
      clearTimeout(step2Timer);

      if (!resp.ok) {
        setPhase('failed');
        return;
      }

      const data = (await resp.json()) as VisionAnalysisResponse;

      if (!data.isValidPrescription) {
        setRejectionMessage(data.rejectionReason || t.notRxDesc);
        setPhase('not_rx');
        return;
      }

      const matched = matchExtractedLinesToCatalogue(data.lines || []);

      const hasAnyRecognized =
        matched.rows.length > 0 || matched.unavailable.length > 0;

      if (data.overallClarity === 'unreadable' && !hasAnyRecognized) {
        onFallbackAdvisor('unreadable');
        return;
      }

      if (!hasAnyRecognized && matched.needsTeam.length > 0 && (data.lines || []).every((l) => l.confidence === 'unreadable')) {
        onFallbackAdvisor('unreadable');
        return;
      }

      onReadingSuccess(data, matched);
    } catch {
      clearTimeout(timeoutId);
      clearTimeout(step1Timer);
      clearTimeout(step2Timer);
      if (timedOut) {
        onFallbackAdvisor('timeout');
      } else {
        setPhase('failed');
      }
    }
  }, [pages, onReadingSuccess, onFallbackAdvisor, t.notRxDesc]);

  useEffect(() => {
    runAnalysis();
    return () => {
      abortRef.current?.abort();
    };
  }, [runAnalysis, attemptKey]);

  const stepLabels = [t.step1, t.step2, t.step3];
  const firstImage = pages.find((p) => p.mimeType.startsWith('image/'))?.processedDataUrl;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center bg-[#EBF7F7]">
      <div className="w-full max-w-[430px] h-full flex flex-col bg-[#EBF7F7] shadow-2xl overflow-hidden">
        {/* Stepper */}
        <PrescriptionStepper
          current={2}
          labels={{
            scan: rxT.stepperScan,
            tests: rxT.stepperTests,
            book: rxT.stepperBook,
          }}
        />

        <div className="flex-1 flex flex-col items-center justify-center px-5 py-6">
          {phase === 'reading' && (
            <div className="w-full bg-white rounded-[28px] p-6 border border-[#0C6478]/15 shadow-[0_12px_36px_rgba(12,100,120,0.1)] flex flex-col items-center text-center gap-5">
              <ScanningDocumentIllustration previewUrl={firstImage} />

              <div className="w-full flex flex-col gap-2">
                {stepLabels.map((label, idx) => {
                  const done = idx < stepIdx;
                  const active = idx === stepIdx;
                  return (
                    <div
                      key={label}
                      className={`px-3.5 py-2.5 rounded-xl flex items-center gap-2.5 text-left transition-colors ${
                        active
                          ? 'bg-[#EAF6F6] text-[#0C6478]'
                          : done
                          ? 'bg-[#1E9E6A]/10 text-[#1E9E6A]'
                          : 'bg-gray-50 text-[#5B7186]/70'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          done ? 'text-[#1E9E6A]' : active ? 'text-[#0C6478]' : 'text-gray-300'
                        }`}
                      />
                      <span className="text-[13px] font-extrabold">{label}</span>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[11.5px] font-semibold text-[#5B7186]">
                <Lock className="w-3.5 h-3.5 text-[#0C6478] shrink-0" />
                <span>{t.privacyLine}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  abortRef.current?.abort();
                  onCancel();
                }}
                className="h-11 px-6 rounded-full border border-gray-200 text-[#5B7186] hover:text-[#213A58] text-[13px] font-bold cursor-pointer"
              >
                {t.cancel}
              </button>
            </div>
          )}

          {phase === 'not_rx' && (
            <div className="w-full bg-white rounded-[28px] p-6 border border-rose-200 shadow-lg flex flex-col items-center text-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <AlertCircle className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-[17px] font-extrabold text-[#213A58] font-heading">
                  {t.notRxTitle}
                </h3>
                <p className="text-[13px] text-[#5B7186] mt-1.5 leading-relaxed">
                  {rejectionMessage || t.notRxDesc}
                </p>
              </div>
              <div className="w-full flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onRetakeCamera}
                  className="w-full min-h-[48px] rounded-full bg-[#0C6478] text-white font-extrabold text-[13.5px] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>{t.retakePhoto}</span>
                </button>
                <button
                  type="button"
                  onClick={onChooseFileAgain}
                  className="w-full min-h-[46px] rounded-full bg-[#F4FAFA] border border-[#0C6478]/20 text-[#0C6478] font-bold text-[13px] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <FileUp className="w-4 h-4" />
                  <span>{t.chooseAnotherFile}</span>
                </button>
              </div>
            </div>
          )}

          {phase === 'failed' && (
            <div className="w-full bg-white rounded-[28px] p-6 border border-[#0C6478]/20 shadow-lg flex flex-col items-center text-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <AlertCircle className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-[17px] font-extrabold text-[#213A58] font-heading">
                  {t.failTitle}
                </h3>
                <p className="text-[13px] text-[#5B7186] mt-1.5 leading-relaxed">{t.failDesc}</p>
              </div>
              <div className="w-full flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setAttemptKey((k) => k + 1)}
                  className="w-full min-h-[48px] rounded-full bg-[#0C6478] text-white font-extrabold text-[13.5px] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>{t.retryRead}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onFallbackAdvisor('error')}
                  className="w-full min-h-[46px] rounded-full bg-[#EAF6F6] text-[#0C6478] font-extrabold text-[13px] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Headphones className="w-4 h-4" />
                  <span>{t.sendToTeam}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default S3ReadingScreen;
