import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  FileText,
  Lock,
  Trash2,
  Camera,
  Headphones,
  ChevronRight,
  Sparkles,
  User,
  Calendar,
  Eye,
  X,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import FitLabel from '../../components/FitLabel';
import {
  RX_SIX_STAGE_ORDER,
  getRxStageLabel,
  resolveRxTrackingStage,
  getPrescriptionStatusLabel,
  getPrescriptionStatusStyle,
  resolveMatchedCatalogueItems,
} from '../../utils/prescriptionHelper';
import { formatPrice, formatUiDateTime } from '../../utils/formatters';

interface PrescriptionStatusScreenProps {
  recordId: string;
  focusSection?: 'tests';
  onBack: () => void;
}

export const PrescriptionStatusScreen: React.FC<PrescriptionStatusScreenProps> = ({
  recordId,
  onBack,
}) => {
  const {
    prescriptionRequests,
    orders,
    openUploadPrescription,
    deletePrescriptionRequest,
    openReportStory,
    pushNav,
    strings,
    language,
  } = useApp();

  const [previewPageUrl, setPreviewPageUrl] = useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const rx = prescriptionRequests.find((r) => r.id === recordId);
  const linkedOrder = useMemo(
    () => (rx?.linkedOrderId ? orders.find((o) => o.id === rx.linkedOrderId) : undefined),
    [rx?.linkedOrderId, orders]
  );

  const t = strings.rxFlow.s9;
  const rxDetailStr = strings.prescriptionDetail;

  if (!rx) {
    return (
      <div className="flex flex-col items-center justify-center p-6 text-center font-sans min-h-[60vh]">
        <h2 className="text-lg font-bold text-[#213A58]">
          {rxDetailStr?.notFoundTitle || 'Prescription not found'}
        </h2>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 px-5 py-2.5 rounded-full bg-[#0C6478] text-white font-bold text-xs cursor-pointer"
        >
          {strings.rxFlow.back}
        </button>
      </div>
    );
  }

  const currentStage = resolveRxTrackingStage(rx, linkedOrder);
  const currentStageIdx = RX_SIX_STAGE_ORDER.indexOf(currentStage);
  const statusStyle = getPrescriptionStatusStyle(rx.status);
  const statusLabel = getPrescriptionStatusLabel(rx.status, strings, language);
  const resolvedItems = resolveMatchedCatalogueItems(rx.matchedItems, language);

  const handleDeleteConfirm = () => {
    deletePrescriptionRequest(rx.id);
    setConfirmDeleteOpen(false);
    onBack();
  };

  return (
    <div className="flex flex-col gap-4 px-5 pb-28 pt-3 font-sans select-none min-w-0">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label={strings.rxFlow.back}
            className="w-10 h-10 rounded-full bg-white border border-gray-200 text-[#0C6478] flex items-center justify-center hover:bg-[#EAF6F6] shadow-2xs shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <FitLabel as="h1" maxLines={1} className="text-[17px] font-extrabold text-[#213A58] font-heading">
              {(rxDetailStr?.rxHeaderLabel || 'Prescription {id}').replace('{id}', rx.id)}
            </FitLabel>
            <div className="flex items-center gap-2 text-[11px] text-[#5B7186]">
              <span className="flex items-center gap-1">
                <User className="w-3 h-3 text-[#0C6478]" />
                <span>{rx.patientName}</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#0C6478]" />
                <span>{formatUiDateTime(rx.createdAt)}</span>
              </span>
            </div>
          </div>
        </div>

        <span
          className={`shrink-0 px-2.5 py-1 rounded-full border text-[11px] font-bold ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}
        >
          {statusLabel}
        </span>
      </div>

      {/* S9 6-Stage Tracker Card */}
      <section className="bg-white rounded-[24px] p-4 border border-[#0C6478]/14 shadow-[0_6px_22px_rgba(12,100,120,0.06)] flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[14.5px] font-extrabold text-[#213A58] font-heading">
            {t.trackerHeading}
          </h2>
          {linkedOrder && (
            <button
              type="button"
              onClick={() => pushNav({ type: 'orderDetail', orderId: linkedOrder.id })}
              className="text-[11.5px] font-extrabold text-[#0C6478] flex items-center gap-0.5 cursor-pointer"
            >
              <span>{linkedOrder.id}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* 6 Vertical Milestone Rows */}
        <div className="flex flex-col">
          {RX_SIX_STAGE_ORDER.map((stageKey, idx) => {
            const done = idx <= currentStageIdx;
            const active = idx === currentStageIdx;
            const label = getRxStageLabel(stageKey, language);
            const isLast = idx === RX_SIX_STAGE_ORDER.length - 1;

            return (
              <div key={stageKey} className="flex items-stretch gap-3">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black shrink-0 ${
                      done
                        ? active
                          ? 'bg-[#0C6478] text-white ring-4 ring-[#EAF6F6]'
                          : 'bg-[#1E9E6A] text-white'
                        : 'bg-gray-100 text-gray-400 border border-gray-200'
                    }`}
                  >
                    {done && !active ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                  </div>
                  {!isLast && (
                    <div
                      className={`w-0.5 flex-1 min-h-[18px] ${
                        idx < currentStageIdx ? 'bg-[#1E9E6A]' : 'bg-gray-200'
                      }`}
                    />
                  )}
                </div>
                <div className={`pb-3.5 flex-1 min-w-0 ${active ? 'pt-0.5' : 'pt-0.5'}`}>
                  <div
                    className={`text-[13px] font-extrabold leading-tight ${
                      done ? 'text-[#213A58]' : 'text-[#5B7186]/70'
                    }`}
                  >
                    {label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Banner for Report Ready / Tests Found / Needs Clearer Photo */}
        {currentStage === 'report_ready' && (
          <button
            type="button"
            onClick={openReportStory}
            className="w-full h-11 rounded-full bg-[#1E9E6A] hover:bg-[#178358] text-white font-extrabold text-[13px] flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t.openReportStory}</span>
          </button>
        )}

        {rx.status === 'Tests found' && (
          <button
            type="button"
            onClick={() => openUploadPrescription({ resumeRxId: rx.id, initialStep: 'tests' })}
            className="w-full h-11 rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-extrabold text-[13px] flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            <span>{t.resumeTests}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {rx.status === 'Needs a clearer photo' && (
          <button
            type="button"
            onClick={() =>
              openUploadPrescription({
                patientName: rx.patientName,
                notes: rx.notes || '',
                replaceRxId: rx.id,
                initialStep: 'scanner',
              })
            }
            className="w-full h-11 rounded-full bg-[#E8503A] hover:bg-[#d3422c] text-white font-extrabold text-[13px] flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>{t.retakeClearer}</span>
          </button>
        )}
      </section>

      {/* Matched Tests Summary Card */}
      {resolvedItems.length > 0 && (
        <section className="bg-white rounded-[24px] p-4 border border-[#0C6478]/12 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[14px] font-extrabold text-[#213A58] font-heading">
              {rxDetailStr?.testsInRxTitle || 'Tests in your prescription'}
            </h3>
            {rx.prescribedBy && (
              <span className="text-[11px] font-bold text-[#0C6478] truncate">
                {rx.prescribedBy}
              </span>
            )}
          </div>
          <div className="flex flex-col gap-2">
            {resolvedItems.map((it) => (
              <div
                key={it.id}
                className="p-3 rounded-2xl bg-[#F4FAFA] border border-[#0C6478]/10 flex items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-bold text-[#213A58] leading-snug">
                    {it.localizedName}
                  </div>
                  {it.writtenText && (
                    <div className="text-[11px] text-[#5B7186]">{it.writtenText}</div>
                  )}
                </div>
                <span className="text-[13px] font-black text-[#0C6478] tabular-nums shrink-0">
                  {formatPrice(it.price)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Uploaded Pages Card */}
      <section className="bg-white rounded-[24px] p-4 border border-[#0C6478]/12 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[14px] font-extrabold text-[#213A58] font-heading">
            {rxDetailStr?.uploadedPagesTitle || 'Uploaded pages'} ({rx.thumbnails.length})
          </h3>
          <button
            type="button"
            onClick={() =>
              openUploadPrescription({
                patientName: rx.patientName,
                replaceRxId: rx.id,
                initialStep: 'scanner',
              })
            }
            className="text-[12px] font-bold text-[#0C6478] cursor-pointer"
          >
            {t.reuploadBtn}
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {rx.thumbnails.map((th, idx) => (
            <div
              key={th.id}
              className="p-2.5 rounded-2xl bg-[#F8FBFB] border border-gray-200 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-[#EAF6F6] border border-[#0C6478]/15 overflow-hidden flex items-center justify-center shrink-0">
                  {th.previewUrl && th.source !== 'pdf' ? (
                    <img src={th.previewUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <FileText className="w-5 h-5 text-[#0C6478]" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-[12.5px] font-bold text-[#213A58] truncate">
                    {th.name || `Page ${idx + 1}`}
                  </div>
                  <div className="text-[11px] text-[#5B7186]">{th.size}</div>
                </div>
              </div>

              {th.previewUrl && th.source !== 'pdf' && (
                <button
                  type="button"
                  onClick={() => setPreviewPageUrl(th.previewUrl || null)}
                  className="h-9 px-3 rounded-full bg-white border border-[#0C6478]/20 text-[#0C6478] text-[11.5px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{rxDetailStr?.viewPage || 'View'}</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Privacy & Advisor Actions */}
      <div className="p-3.5 rounded-2xl bg-[#EAF6F6] border border-[#0C6478]/15 flex items-center gap-2 text-[11.5px] font-semibold text-[#0C6478]">
        <Lock className="w-4 h-4 shrink-0" />
        <span>{t.privacyBadge}</span>
      </div>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => openUploadPrescription({ resumeRxId: rx.id, initialStep: 'advisor' })}
          className="w-full h-11 rounded-full bg-white border border-[#0C6478]/20 text-[#0C6478] font-extrabold text-[13px] flex items-center justify-center gap-2 cursor-pointer"
        >
          <Headphones className="w-4 h-4" />
          <span>{t.requestAdvisorHelp}</span>
        </button>

        <button
          type="button"
          onClick={() => setConfirmDeleteOpen(true)}
          className="w-full h-11 rounded-full bg-rose-50 border border-rose-200 text-rose-700 font-bold text-[12.5px] flex items-center justify-center gap-2 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          <span>{t.deleteRxBtn}</span>
        </button>
      </div>

      {/* Page Lightbox Modal */}
      {previewPageUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setPreviewPageUrl(null)}
        >
          <div
            className="relative w-full max-w-[400px] bg-white rounded-3xl overflow-hidden shadow-2xl p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewPageUrl(null)}
              aria-label={strings.rxFlow.close}
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img src={previewPageUrl} alt="" className="w-full max-h-[75vh] object-contain rounded-2xl" />
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {confirmDeleteOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-5">
          <div className="w-full max-w-[360px] bg-white rounded-3xl p-5 shadow-2xl flex flex-col gap-3">
            <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
              {t.confirmDeleteTitle}
            </h3>
            <p className="text-[12.5px] text-[#5B7186] leading-relaxed">
              {t.confirmDeleteBody.replace('{id}', rx.id)}
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                className="h-10 rounded-full bg-gray-100 text-[#213A58] text-[12.5px] font-bold cursor-pointer"
              >
                {strings.myUploads?.cancel || 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="h-10 rounded-full bg-rose-600 text-white text-[12.5px] font-extrabold cursor-pointer"
              >
                {strings.myUploads?.delete || 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrescriptionStatusScreen;
