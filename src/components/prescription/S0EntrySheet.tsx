import React, { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Camera,
  FileUp,
  MessageCircle,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  WifiOff,
  FileCheck2,
  X,
} from 'lucide-react';
import { useApp, PrescriptionRequest } from '../../state/AppContext';
import prescriptionConfig from '../../config/prescription';
import contactConfig from '../../config/contact';
import { brand } from '../../config/brand';
import {
  ValidPrescriptionSample,
  PhotoQualityExamples,
} from './PrescriptionIllustrations';
import {
  readFileAsDataUrl,
  dataUrlByteLength,
  processPageImage,
  analyzeImageQuality,
} from '../../utils/prescriptionMatcher';
import type { RxPageDraft } from './types';
import { Header } from '../ui';
import { formatUiDate } from '../../utils/formatters';

interface S0EntrySheetProps {
  onClose: () => void;
  onStartScanner: () => void;
  onFilesReady: (pages: RxPageDraft[]) => void;
  onOpenRecentRx: (rx: PrescriptionRequest) => void;
  onGoAdvisor: () => void;
  onResumeOfflineDraft: () => void;
  asPage?: boolean;
}

export const S0EntrySheet: React.FC<S0EntrySheetProps> = ({
  onClose,
  onStartScanner,
  onFilesReady,
  onOpenRecentRx,
  onGoAdvisor,
  onResumeOfflineDraft,
  asPage = false,
}) => {
  const {
    strings,
    language,
    prescriptionRequests,
    hasAcceptedRxConsent,
    setHasAcceptedRxConsent,
    rxOfflineDraft,
  } = useApp();

  const shouldReduceMotion = useReducedMotion();
  const t = strings.rxFlow.s0;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showValidGuide, setShowValidGuide] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);

  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;

  // Most recent usable prescription from Records (has doctor or matched items)
  const recentReusableRx = prescriptionRequests.find(
    (rx) =>
      rx.status !== 'Closed' &&
      Boolean(rx.prescribedBy) &&
      Array.isArray(rx.matchedItems) &&
      rx.matchedItems.length > 0
  );

  const ensureConsent = (): boolean => {
    if (hasAcceptedRxConsent) return true;
    setConsentError(true);
    return false;
  };

  const handleScanClick = () => {
    if (!ensureConsent()) return;
    onStartScanner();
  };

  const handleFileButtonClick = () => {
    if (!ensureConsent()) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setIsLoadingFiles(true);
    try {
      const selected = Array.from(fileList).slice(0, prescriptionConfig.maxPages);
      const created: RxPageDraft[] = [];

      for (let i = 0; i < selected.length; i += 1) {
        const file = selected[i];
        const mime = file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');
        const isImage = mime.startsWith('image/');
        const rawUrl = await readFileAsDataUrl(file);
        const origBytes = dataUrlByteLength(rawUrl);

        let processedUrl = rawUrl;
        let wasCompressed = false;
        let clarity: RxPageDraft['clarity'] = 'good';

        if (isImage) {
          if (origBytes > prescriptionConfig.compressThresholdBytes) {
            wasCompressed = true;
          }
          processedUrl = await processPageImage(rawUrl, {
            crop: { top: 0.03, right: 0.03, bottom: 0.03, left: 0.03 },
            maxBytes: prescriptionConfig.compressThresholdBytes,
          });
          const q = await analyzeImageQuality(processedUrl);
          clarity = q.clarity;
        }

        created.push({
          id: `pg-${Date.now()}-${i}`,
          name: file.name || `Page_${i + 1}.jpg`,
          source: mime === 'application/pdf' ? 'pdf' : 'gallery',
          originalDataUrl: rawUrl,
          processedDataUrl: processedUrl,
          mimeType: isImage ? 'image/jpeg' : 'application/pdf',
          sizeBytes: dataUrlByteLength(processedUrl),
          wasCompressed,
          clarity,
          rotationDeg: 0,
          documentMode: false,
          crop: { top: 0.03, right: 0.03, bottom: 0.03, left: 0.03 },
        });
      }

      if (created.length > 0) {
        onFilesReady(created);
      }
    } finally {
      setIsLoadingFiles(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleWhatsApp = () => {
    if (!ensureConsent()) return;
    const rawPhone = contactConfig.whatsapp.replace(/[^0-9]/g, '');
    const msg = encodeURIComponent(
      language === 'hi'
        ? `नमस्ते ${brand.nameHi}, मैं अपना पर्चा भेजकर जाँच बुक करना चाहता हूँ।`
        : `Hello ${brand.name}, I would like to share my prescription and book advised tests.`
    );
    const link = `https://wa.me/${rawPhone}?text=${msg}`;
    const win = document.createElement('a');
    win.href = link;
    win.target = '_blank';
    win.rel = 'noopener noreferrer';
    win.click();
    onGoAdvisor();
  };

  const exampleCards = [
    { kind: 'good' as const, title: t.goodFlatBright, desc: t.goodFlatBrightDesc },
    { kind: 'cropped' as const, title: t.badCropped, desc: t.badCroppedDesc },
    { kind: 'blurry' as const, title: t.badBlurry, desc: t.badBlurryDesc },
    { kind: 'glare' as const, title: t.badGlare, desc: t.badGlareDesc },
  ];

  const cleanDocName = (name?: string) => (name || 'Sharma').replace(/^Dr\.?\s*/i, '');

  const bodyContent = (
    <>
          {/* Offline Notice */}
          {isOffline && (
            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-2.5">
              <WifiOff className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[12px] font-extrabold text-amber-900">{t.offlineBannerTitle}</div>
                <p className="text-[11px] text-amber-800 leading-snug mt-0.5">{t.offlineBannerBody}</p>
              </div>
            </div>
          )}

          {/* Offline draft ready banner */}
          {rxOfflineDraft && rxOfflineDraft.status === 'ready' && !isOffline && (
            <button
              type="button"
              onClick={onResumeOfflineDraft}
              className="w-full p-3.5 rounded-2xl bg-[#E8F9F0] border border-[#1E9E6A]/30 flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-[12.5px] font-extrabold text-[#15754E]">{t.offlineDraftReady}</div>
                <div className="text-[11px] text-[#213A58]/80 mt-0.5">
                  {rxOfflineDraft.pages.length} page(s) • {rxOfflineDraft.patientName}
                </div>
              </div>
              <span className="px-3 py-1.5 rounded-full bg-[#1E9E6A] text-white text-[11px] font-extrabold shrink-0">
                {t.offlineDraftUploadNow}
              </span>
            </button>
          )}

          {/* Primary CTA: Scan with camera */}
          <button
            type="button"
            onClick={handleScanClick}
            className="w-full min-h-[60px] p-4 rounded-2xl bg-[#0C6478] hover:bg-[#094e5e] text-white flex items-center justify-between gap-3 shadow-sm active:scale-[0.985] transition-transform cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <Camera className="w-5 h-5" />
              </div>
              <div className="text-left min-w-0">
                <div className="text-[14.5px] font-extrabold font-heading leading-tight">
                  {t.scanCamera}
                </div>
                <div className="text-[11.5px] text-white/85 mt-0.5 leading-snug">
                  {t.scanCameraSub}
                </div>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-white/80 shrink-0" />
          </button>

          {/* Secondary: Choose photo or PDF */}
          <button
            type="button"
            onClick={handleFileButtonClick}
            disabled={isLoadingFiles}
            className="w-full min-h-[58px] p-3.5 rounded-2xl bg-[#F4FAFA] hover:bg-[#EAF6F6] border border-[#0C6478]/20 text-left flex items-center justify-between gap-3 active:scale-[0.985] transition-transform cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#0C6478]/15 text-[#0C6478] flex items-center justify-center shrink-0">
                <FileUp className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[14px] font-extrabold text-[#213A58] leading-tight">
                  {t.chooseFile}
                </div>
                <div className="text-[11.5px] text-[#5B7186] mt-0.5 leading-snug">
                  {t.chooseFileSub}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#0C6478] shrink-0" />
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept={
              prescriptionConfig.allowPdfAndWhatsAppUpload
                ? 'image/jpeg,image/png,image/webp,application/pdf'
                : 'image/jpeg,image/png,image/webp'
            }
            multiple
            onChange={handleFileChange}
            className="hidden"
          />

          {/* WhatsApp option (config-gated) */}
          {prescriptionConfig.allowPdfAndWhatsAppUpload && (
            <button
              type="button"
              onClick={handleWhatsApp}
              className="w-full min-h-[54px] p-3.5 rounded-2xl bg-white hover:bg-[#F7FCF9] border border-[#1E9E6A]/25 text-left flex items-center justify-between gap-3 active:scale-[0.985] transition-transform cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#1E9E6A]/12 text-[#1E9E6A] flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-extrabold text-[#213A58] leading-tight">
                    {t.sendWhatsApp}
                  </div>
                  <div className="text-[11.5px] text-[#5B7186] mt-0.5 leading-snug">
                    {t.sendWhatsAppSub}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#1E9E6A] shrink-0" />
            </button>
          )}

          {/* Recent prescription reuse button */}
          {recentReusableRx && (
            <button
              type="button"
              onClick={() => onOpenRecentRx(recentReusableRx)}
              className="w-full p-3.5 rounded-2xl bg-[#EAF6F6] border border-[#0C6478]/25 text-left flex items-center justify-between gap-3 hover:border-[#0C6478] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#0C6478] text-white flex items-center justify-center shrink-0">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-extrabold text-[#0C6478] leading-snug">
                    {t.reuseRecent
                      .replace('{name}', cleanDocName(recentReusableRx.prescribedBy))
                      .replace('{date}', formatUiDate(recentReusableRx.prescribedDate || recentReusableRx.createdAt))}
                  </div>
                  <div className="text-[11px] text-[#5B7186] mt-0.5 leading-snug">
                    {t.reuseRecentSub}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#0C6478] shrink-0" />
            </button>
          )}

          {/* First-time privacy consent (required on first upload) */}
          <div
            className={`rounded-2xl p-3.5 border transition-colors ${
              consentError && !hasAcceptedRxConsent
                ? 'bg-rose-50 border-rose-300'
                : 'bg-[#F4FAFA] border-[#0C6478]/15'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#0C6478] shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <div className="text-[12px] font-extrabold text-[#213A58]">{t.consentTitle}</div>
                <p className="text-[11px] text-[#5B7186] leading-relaxed mt-1">{t.consentBody}</p>
                <label className="mt-2.5 flex items-start gap-2.5 cursor-pointer min-h-[36px] py-1">
                  <input
                    type="checkbox"
                    checked={hasAcceptedRxConsent}
                    onChange={(e) => {
                      setHasAcceptedRxConsent(e.target.checked);
                      if (e.target.checked) setConsentError(false);
                    }}
                    className="mt-0.5 w-4 h-4 accent-[#0C6478] rounded shrink-0"
                  />
                  <span className="text-[12px] font-bold text-[#213A58] leading-snug">
                    {t.consentCheckbox}
                  </span>
                </label>
                {consentError && !hasAcceptedRxConsent && (
                  <p className="text-[11px] font-bold text-rose-700 mt-1">{t.consentRequired}</p>
                )}
              </div>
            </div>
          </div>

          {/* Collapsible "What is a valid prescription?" */}
          <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden">
            <button
              type="button"
              onClick={() => setShowValidGuide((v) => !v)}
              className="w-full min-h-[46px] px-4 py-3 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-gray-50"
            >
              <span className="text-[13px] font-extrabold text-[#213A58]">{t.validToggle}</span>
              <ChevronDown
                className={`w-4 h-4 text-[#0C6478] transition-transform ${
                  showValidGuide ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showValidGuide && (
              <div className="px-4 pb-4 pt-1 flex flex-col gap-3 border-t border-gray-100">
                <ValidPrescriptionSample
                  labels={{
                    doctor: t.validDoctor,
                    date: t.validDate,
                    patient: t.validPatient,
                    tests: t.validTests,
                  }}
                />
                <div>
                  <div className="text-[12px] font-extrabold text-[#213A58] mb-2">
                    {t.examplesHeading}
                  </div>
                  <PhotoQualityExamples
                    goodLabel={t.goodLabel}
                    badLabel={t.badLabel}
                    items={exampleCards}
                  />
                </div>
              </div>
            )}
          </div>
    </>
  );

  if (asPage) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col font-sans pb-28">
        <Header variant="plain" title={t.title} subtitle={t.subline} onBack={onClose} />
        <div className="flex-1 px-4 py-4 flex flex-col gap-3.5">
          {bodyContent}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-xs">
      <div className="absolute inset-0" onClick={onClose} />

      <motion.div
        initial={shouldReduceMotion ? { opacity: 1 } : { y: '100%' }}
        animate={{ y: 0, opacity: 1 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { y: '100%' }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-[430px] max-h-[90vh] bg-white rounded-t-[28px] shadow-2xl z-10 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={t.title}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3 border-b border-gray-100">
          <div className="min-w-0 flex-1">
            <h2 className="text-[19px] font-extrabold text-[#213A58] font-heading leading-tight">
              {t.title}
            </h2>
            <p className="text-[12.5px] font-semibold text-[#0C6478] mt-1 leading-snug">
              {t.subline}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={strings.rxFlow.close}
            className="w-11 h-11 -mr-2 -mt-1 rounded-full flex items-center justify-center text-[#5B7186] hover:bg-gray-100 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3.5 pb-8">
          {bodyContent}
        </div>
      </motion.div>
    </div>
  );
};

export default S0EntrySheet;
