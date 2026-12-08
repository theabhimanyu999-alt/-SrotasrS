import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  RotateCw,
  Crop,
  Sparkles,
  Trash2,
  Plus,
  ChevronLeft,
  ChevronRight,
  FileText,
  WifiOff,
  Check,
  Camera,
  FileUp,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import prescriptionConfig from '../../config/prescription';
import PrescriptionStepper from './PrescriptionStepper';
import {
  analyzeImageQuality,
  processPageImage,
  dataUrlByteLength,
  formatBytesReadable,
  readFileAsDataUrl,
} from '../../utils/prescriptionMatcher';
import type { RxPageDraft } from './types';

interface S2ReviewPagesScreenProps {
  pages: RxPageDraft[];
  notes: string;
  onUpdatePages: (pages: RxPageDraft[]) => void;
  onUpdateNotes: (notes: string) => void;
  onBack: () => void;
  onOpenScanner: () => void;
  onContinue: () => void;
  onDraftSavedOffline: () => void;
}

export const S2ReviewPagesScreen: React.FC<S2ReviewPagesScreenProps> = ({
  pages,
  notes,
  onUpdatePages,
  onUpdateNotes,
  onBack,
  onOpenScanner,
  onContinue,
  onDraftSavedOffline,
}) => {
  const { strings, queueOfflineRxDraft, activePatient, user } = useApp();
  const t = strings.rxFlow.s2;
  const rxT = strings.rxFlow;

  const addFileInputRef = useRef<HTMLInputElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isCropping, setIsCropping] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [draftSavedNotice, setDraftSavedNotice] = useState(false);

  const safeIdx = Math.min(activeIdx, Math.max(0, pages.length - 1));
  const currentPage = pages[safeIdx];
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;

  const updateCurrentPage = async (updater: (page: RxPageDraft) => RxPageDraft, reprocess = true) => {
    if (!currentPage) return;
    const draft = updater(currentPage);
    if (!reprocess || !draft.originalDataUrl.startsWith('data:image/')) {
      onUpdatePages(pages.map((p, idx) => (idx === safeIdx ? draft : p)));
      return;
    }

    setIsProcessing(true);
    try {
      const processed = await processPageImage(draft.originalDataUrl, {
        rotationDeg: draft.rotationDeg,
        crop: draft.crop,
        documentMode: draft.documentMode,
        maxBytes: prescriptionConfig.compressThresholdBytes,
      });
      const quality = await analyzeImageQuality(processed);
      const updated: RxPageDraft = {
        ...draft,
        processedDataUrl: processed,
        sizeBytes: dataUrlByteLength(processed),
        clarity: quality.clarity,
      };
      onUpdatePages(pages.map((p, idx) => (idx === safeIdx ? updated : p)));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRotate = () => {
    updateCurrentPage((p) => ({ ...p, rotationDeg: (p.rotationDeg + 90) % 360 }));
  };

  const handleToggleDocumentMode = () => {
    updateCurrentPage((p) => ({ ...p, documentMode: !p.documentMode }));
  };

  const handleCropInsetChange = (edge: 'top' | 'bottom' | 'left' | 'right', val: number) => {
    updateCurrentPage(
      (p) => ({
        ...p,
        crop: { ...p.crop, [edge]: val },
      }),
      false
    );
  };

  const handleApplyCrop = () => {
    setIsCropping(false);
    updateCurrentPage((p) => p, true);
  };

  const handleMovePage = (dir: -1 | 1) => {
    const targetIdx = safeIdx + dir;
    if (targetIdx < 0 || targetIdx >= pages.length) return;
    const copy = [...pages];
    const temp = copy[safeIdx];
    copy[safeIdx] = copy[targetIdx];
    copy[targetIdx] = temp;
    onUpdatePages(copy);
    setActiveIdx(targetIdx);
  };

  const handleDeletePage = (idxToDelete: number) => {
    if (pages.length <= 1) {
      onBack();
      return;
    }
    const next = pages.filter((_, i) => i !== idxToDelete);
    onUpdatePages(next);
    setActiveIdx((prev) => Math.max(0, Math.min(prev, next.length - 1)));
  };

  const handleAddFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const remaining = Math.max(0, prescriptionConfig.maxPages - pages.length);
    const chosen = Array.from(fileList).slice(0, remaining);
    const added: RxPageDraft[] = [];

    for (let i = 0; i < chosen.length; i += 1) {
      const f = chosen[i];
      const mime = f.type || (f.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');
      const isImg = mime.startsWith('image/');
      const rawUrl = await readFileAsDataUrl(f);
      const processed = isImg
        ? await processPageImage(rawUrl, {
            crop: { top: 0.03, right: 0.03, bottom: 0.03, left: 0.03 },
            maxBytes: prescriptionConfig.compressThresholdBytes,
          })
        : rawUrl;
      const quality = isImg ? await analyzeImageQuality(processed) : { clarity: 'good' as const };
      added.push({
        id: `pg-add-${Date.now()}-${i}`,
        name: f.name || `Page_${pages.length + i + 1}.jpg`,
        source: mime === 'application/pdf' ? 'pdf' : 'gallery',
        originalDataUrl: rawUrl,
        processedDataUrl: processed,
        mimeType: isImg ? 'image/jpeg' : 'application/pdf',
        sizeBytes: dataUrlByteLength(processed),
        wasCompressed: dataUrlByteLength(rawUrl) > prescriptionConfig.compressThresholdBytes,
        clarity: quality.clarity,
        rotationDeg: 0,
        documentMode: false,
        crop: { top: 0.03, right: 0.03, bottom: 0.03, left: 0.03 },
      });
    }

    if (added.length > 0) {
      const next = [...pages, ...added];
      onUpdatePages(next);
      setActiveIdx(next.length - 1);
    }
    if (addFileInputRef.current) addFileInputRef.current.value = '';
  };

  const handleSaveOfflineDraft = () => {
    queueOfflineRxDraft({
      id: `DRAFT-${Date.now()}`,
      pages: pages.map((p) => ({
        id: p.id,
        name: p.name,
        source: p.source,
        size: formatBytesReadable(p.sizeBytes),
        previewUrl: p.processedDataUrl,
        mimeType: p.mimeType,
        clarity: p.clarity,
        documentMode: p.documentMode,
        rotationDeg: p.rotationDeg,
      })),
      patientName: activePatient || user.name,
      notes,
      createdAt: 'Just now',
    });
    setDraftSavedNotice(true);
    setTimeout(() => {
      onDraftSavedOffline();
    }, 900);
  };

  if (!currentPage) return null;

  const isPdf = currentPage.mimeType === 'application/pdf';
  const qualityChip =
    currentPage.clarity === 'blurry'
      ? { label: t.qualityBlurry, cls: 'bg-rose-50 text-rose-700 border-rose-200', warn: true }
      : currentPage.clarity === 'dark'
      ? { label: t.qualityDark, cls: 'bg-amber-50 text-amber-800 border-amber-200', warn: true }
      : currentPage.clarity === 'glare'
      ? { label: t.qualityGlare, cls: 'bg-amber-50 text-amber-800 border-amber-200', warn: true }
      : { label: t.qualityGood, cls: 'bg-[#1E9E6A]/12 text-[#1E9E6A] border-[#1E9E6A]/25', warn: false };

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
            <h2 className="text-[16px] font-extrabold text-[#213A58] font-heading truncate">
              {t.title}
            </h2>
            <p className="text-[11px] text-[#5B7186] truncate">{t.subtitle}</p>
          </div>
          <div className="w-11" />
        </div>

        {/* 3-dot stepper */}
        <PrescriptionStepper
          current={1}
          labels={{
            scan: rxT.stepperScan,
            tests: rxT.stepperTests,
            book: rxT.stepperBook,
          }}
        />

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3.5 pb-28">
          {/* Thumbnails Strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {pages.map((pg, idx) => {
              const selected = idx === safeIdx;
              return (
                <button
                  key={pg.id}
                  type="button"
                  onClick={() => {
                    setIsCropping(false);
                    setActiveIdx(idx);
                  }}
                  className={`relative shrink-0 w-16 h-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer bg-white ${
                    selected
                      ? 'border-[#0C6478] shadow-md scale-[1.03]'
                      : 'border-gray-200 opacity-80'
                  }`}
                >
                  {pg.mimeType === 'application/pdf' ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#EAF6F6] text-[#0C6478] p-1">
                      <FileText className="w-5 h-5" />
                      <span className="text-[9px] font-bold mt-1">PDF</span>
                    </div>
                  ) : (
                    <img src={pg.processedDataUrl} alt="" className="w-full h-full object-cover" />
                  )}
                  <span className="absolute bottom-0.5 left-0.5 px-1.5 py-0.5 rounded bg-black/70 text-white text-[9px] font-bold">
                    {idx + 1}
                  </span>
                </button>
              );
            })}

            {pages.length < prescriptionConfig.maxPages && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={onOpenScanner}
                  className="w-16 h-20 rounded-xl border-2 border-dashed border-[#0C6478]/35 bg-white text-[#0C6478] flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-[#EAF6F6]"
                >
                  <Camera className="w-4 h-4" />
                  <span className="text-[9.5px] font-extrabold text-center leading-tight px-1">
                    {rxT.stepperScan}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => addFileInputRef.current?.click()}
                  className="w-16 h-20 rounded-xl border-2 border-dashed border-[#0C6478]/25 bg-white text-[#5B7186] flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-[#EAF6F6]"
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-[9.5px] font-bold text-center leading-tight px-1">
                    {t.addAnother}
                  </span>
                </button>
              </div>
            )}

            <input
              ref={addFileInputRef}
              type="file"
              accept={
                prescriptionConfig.allowPdfAndWhatsAppUpload
                  ? 'image/jpeg,image/png,image/webp,application/pdf'
                  : 'image/jpeg,image/png,image/webp'
              }
              multiple
              onChange={handleAddFiles}
              className="hidden"
            />
          </div>

          {/* Paper-White Document Preview Card */}
          <div className="bg-white rounded-[24px] p-3.5 border border-[#0C6478]/15 shadow-[0_6px_22px_rgba(12,100,120,0.08)] flex flex-col gap-3">
            {/* Quality & Compression Bar */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[12px] font-extrabold text-[#213A58]">
                  {t.pageTab.replace('{n}', String(safeIdx + 1))}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${qualityChip.cls}`}
                >
                  {qualityChip.label}
                </span>
                {currentPage.wasCompressed && (
                  <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[#EAF6F6] text-[#0C6478]">
                    {t.compressedBadge}
                  </span>
                )}
              </div>
              <span className="text-[11px] text-[#5B7186] font-mono">
                {formatBytesReadable(currentPage.sizeBytes)}
              </span>
            </div>

            {/* Active Page Preview */}
            <div className="relative rounded-2xl overflow-hidden bg-[#F8FBFB] border border-gray-200 min-h-[260px] max-h-[340px] flex items-center justify-center">
              {isPdf ? (
                <div className="p-8 flex flex-col items-center text-center gap-2">
                  <div className="w-16 h-16 rounded-2xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center">
                    <FileText className="w-8 h-8" />
                  </div>
                  <div className="text-[13.5px] font-extrabold text-[#213A58] break-all">
                    {currentPage.name}
                  </div>
                  <span className="text-[11.5px] font-semibold text-[#5B7186]">
                    {t.pdfDocument}
                  </span>
                </div>
              ) : (
                <>
                  <img
                    src={
                      isCropping ? currentPage.originalDataUrl : currentPage.processedDataUrl
                    }
                    alt={currentPage.name}
                    className={`max-h-[330px] w-auto object-contain transition-opacity ${
                      isProcessing ? 'opacity-50' : 'opacity-100'
                    }`}
                  />
                  {isCropping && (
                    <div
                      className="absolute border-2 border-[#80EE98] bg-[#80EE98]/10 pointer-events-none"
                      style={{
                        top: `${currentPage.crop.top * 100}%`,
                        bottom: `${currentPage.crop.bottom * 100}%`,
                        left: `${currentPage.crop.left * 100}%`,
                        right: `${currentPage.crop.right * 100}%`,
                      }}
                    >
                      <span className="absolute -top-1.5 -left-1.5 w-3.5 h-3.5 rounded-full bg-[#0C6478] border-2 border-white" />
                      <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-[#0C6478] border-2 border-white" />
                      <span className="absolute -bottom-1.5 -left-1.5 w-3.5 h-3.5 rounded-full bg-[#0C6478] border-2 border-white" />
                      <span className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-[#0C6478] border-2 border-white" />
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Crop Corner Sliders when Crop Mode active */}
            {isCropping && !isPdf && (
              <div className="rounded-xl bg-[#F4FAFA] border border-[#0C6478]/15 p-3 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] text-[#5B7186]">{t.cropHint}</span>
                  <button
                    type="button"
                    onClick={handleApplyCrop}
                    className="h-8 px-3 rounded-full bg-[#0C6478] text-white text-[11.5px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{t.cropDone}</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-[11px] font-bold text-[#213A58]">
                  {(['top', 'bottom', 'left', 'right'] as const).map((edge) => (
                    <label key={edge} className="flex flex-col gap-1">
                      <span className="capitalize">{edge}</span>
                      <input
                        type="range"
                        min={0}
                        max={0.28}
                        step={0.02}
                        value={currentPage.crop[edge]}
                        onChange={(e) => handleCropInsetChange(edge, Number(e.target.value))}
                        className="accent-[#0C6478]"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Blurry Retake Helper */}
            {qualityChip.warn && (
              <button
                type="button"
                onClick={onOpenScanner}
                className="w-full h-10 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[12px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{t.retakeBtn}</span>
              </button>
            )}

            {/* Page Editing Toolbar */}
            <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-gray-100 flex-wrap">
              {!isPdf && (
                <>
                  <button
                    type="button"
                    onClick={() => (isCropping ? handleApplyCrop() : setIsCropping(true))}
                    className={`h-10 px-3 rounded-xl text-[12px] font-bold flex items-center gap-1.5 cursor-pointer ${
                      isCropping
                        ? 'bg-[#0C6478] text-white'
                        : 'bg-[#F4FAFA] text-[#213A58] hover:bg-[#EAF6F6]'
                    }`}
                  >
                    <Crop className="w-3.5 h-3.5" />
                    <span>{t.cropBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRotate}
                    disabled={isProcessing}
                    className="h-10 px-3 rounded-xl bg-[#F4FAFA] hover:bg-[#EAF6F6] text-[#213A58] text-[12px] font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>{t.rotateBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleDocumentMode}
                    disabled={isProcessing}
                    className={`h-10 px-3 rounded-xl text-[12px] font-bold flex items-center gap-1.5 cursor-pointer ${
                      currentPage.documentMode
                        ? 'bg-[#1E9E6A]/15 text-[#1E9E6A] border border-[#1E9E6A]/30'
                        : 'bg-[#F4FAFA] text-[#213A58] hover:bg-[#EAF6F6]'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{currentPage.documentMode ? t.clearerActive : t.clearerBtn}</span>
                  </button>
                </>
              )}

              <div className="flex items-center gap-1 ml-auto">
                {pages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleMovePage(-1)}
                      disabled={safeIdx === 0}
                      aria-label={t.moveLeft}
                      className="w-10 h-10 rounded-xl bg-gray-100 text-[#213A58] flex items-center justify-center disabled:opacity-35 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMovePage(1)}
                      disabled={safeIdx === pages.length - 1}
                      aria-label={t.moveRight}
                      className="w-10 h-10 rounded-xl bg-gray-100 text-[#213A58] flex items-center justify-center disabled:opacity-35 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => handleDeletePage(safeIdx)}
                  aria-label={t.deletePage}
                  className="w-10 h-10 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Optional Note for Care Team */}
          <div className="bg-white rounded-2xl p-3.5 border border-[#0C6478]/12 flex flex-col gap-1.5">
            <label htmlFor="rx-notes-input" className="text-[12px] font-extrabold text-[#213A58]">
              {t.notesLabel}
            </label>
            <input
              id="rx-notes-input"
              type="text"
              value={notes}
              onChange={(e) => onUpdateNotes(e.target.value)}
              placeholder={t.notesPlaceholder}
              className="w-full h-10 px-3 rounded-xl bg-[#F4FAFA] border border-[#0C6478]/15 text-[13px] text-[#213A58] focus:outline-none focus:border-[#0C6478]"
            />
          </div>

          {/* Add more file button fallback if PDF/Gallery preferred */}
          {pages.length < prescriptionConfig.maxPages && (
            <button
              type="button"
              onClick={() => addFileInputRef.current?.click()}
              className="w-full h-11 rounded-2xl bg-white border border-[#0C6478]/20 text-[#0C6478] text-[12.5px] font-extrabold flex items-center justify-center gap-2 cursor-pointer"
            >
              <FileUp className="w-4 h-4" />
              <span>{t.addAnother}</span>
            </button>
          )}

          {draftSavedNotice && (
            <div className="p-3 rounded-2xl bg-[#1E9E6A]/12 border border-[#1E9E6A]/30 text-[12px] font-bold text-[#15754E]">
              {t.draftSavedMsg}
            </div>
          )}
        </div>

        {/* Sticky Bottom CTA */}
        <div className="p-4 bg-white border-t border-gray-100">
          {isOffline ? (
            <button
              type="button"
              onClick={handleSaveOfflineDraft}
              className="w-full h-12 rounded-full bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-[14px] flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <WifiOff className="w-4 h-4" />
              <span>{t.offlineSaveDraft}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onContinue}
              disabled={isProcessing}
              className="w-full h-12 rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-extrabold text-[14.5px] flex items-center justify-center gap-2 shadow-md active:scale-[0.99] transition-transform disabled:opacity-50 cursor-pointer"
            >
              <span>{rxT.continue}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default S2ReviewPagesScreen;
