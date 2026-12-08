import React, { useState, useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Phone,
  MapPin,
  Clock,
  CreditCard,
  Check,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  AlertTriangle,
  RefreshCw,
  FileText,
  SlidersHorizontal,
  ShieldCheck,
  Calendar,
  User,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { dataService } from '../../data/dataService';
import { formatPrice } from '../../utils/formatters';
import AuroraGraphic from '../../components/AuroraGraphic';
import { resolveOrderView, getLocalizedOrderItems } from './orderHelpers';

interface OrderDetailScreenProps {
  orderId: string;
  onBack: () => void;
  onNavigateToCare: (options?: { type: 'tests' | 'packages' | 'doctors' }) => void;
}

export const OrderDetailScreen: React.FC<OrderDetailScreenProps> = ({
  orderId,
  onBack,
  onNavigateToCare,
}) => {
  const {
    orders,
    updateOrder,
    cancelOrder,
    pushNav,
    openHelp,
    strings,
    language,
    addToCart,
    cart,
  } = useApp();

  const order = orders.find((o) => o.id === orderId);
  const t = strings.journeysFlow || {};
  const shouldReduceMotion = useReducedMotion();

  const [isOrderDetailsOpen, setIsOrderDetailsOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  if (!order) {
    return (
      <div className="min-h-screen bg-[#F4FAFA] flex flex-col items-center justify-center p-6 text-center font-sans">
        <h2 className="text-[20px] font-bold text-[#213A58] font-heading">
          {t.orderNotFoundTitle || 'Order not found'}
        </h2>
        <p className="text-[14px] text-[#5B7186] mt-1 max-w-[280px]">
          {t.orderNotFoundDesc || 'This order may have been updated or removed.'}
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 h-[48px] px-6 rounded-full bg-[#0C6478] text-white font-bold text-[14px] shadow-xs flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.backToCareFlow || 'Back to Care Flow'}</span>
        </button>
      </div>
    );
  }

  const view = resolveOrderView(order, strings, language);
  const localizedItems = getLocalizedOrderItems(order.items, language);

  const itemTotal = order.subtotal ?? order.total ?? 1499;
  const collectionFee = order.collectionFee ?? 0;
  const totalPaid = order.total ?? itemTotal + collectionFee;
  const showHomeCollectionBillLine = !view.isLab && collectionFee > 0;

  const mapsHref = `https://maps.google.com/?q=${encodeURIComponent(
    `${view.centreName}, ${view.centreAddress}`
  )}`;

  const cleanTel = (phone: string) => `tel:${phone.replace(/[^0-9+]/g, '')}`;

  const handleBookAgain = () => {
    order.items.forEach((itemName) => {
      const pkg = dataService
        .getPackages()
        .find((p) => p.name.toLowerCase() === itemName.toLowerCase() || p.id.toLowerCase() === itemName.toLowerCase());
      if (pkg && !cart.some((c) => c.id === pkg.id)) {
        addToCart({
          id: pkg.id,
          type: 'package',
          name: pkg.name,
          price: pkg.price,
          reportHours: pkg.reportHours,
          fasting: pkg.fasting,
          patientName: order.patient,
          homeCollection: !dataService.isPartnerOnly(pkg),
          mrp: pkg.mrp,
        });
        return;
      }
      const test = dataService
        .getTests()
        .find((tst) => tst.name.toLowerCase() === itemName.toLowerCase() || tst.id.toLowerCase() === itemName.toLowerCase());
      if (test && !cart.some((c) => c.id === test.id)) {
        addToCart({
          id: test.id,
          type: 'test',
          name: test.name,
          price: test.price,
          reportHours: test.reportHours,
          fasting: test.fasting,
          patientName: order.patient,
          homeCollection: !dataService.isPartnerOnly(test),
          mrp: test.mrp,
        });
      }
    });
    onNavigateToCare({ type: 'tests' });
  };

  const handleViewReport = () => {
    pushNav({ type: 'recordDetail', recordId: order.reportId || 'rec-1' });
  };

  const headerGraphic = view.isCompleted
    ? 'scene-report-ready'
    : view.stage === 'at_lab' || view.stage === 'testing'
    ? 'scene-lab-processing'
    : view.isLab
    ? 'scene-centre-pickup'
    : 'scene-sample-transit';

  const statusPillStyle = view.isCancelled
    ? 'bg-gray-100 text-[#5B7186]'
    : order.exception === 'fresh_sample'
    ? 'bg-rose-50 text-rose-700'
    : view.isCompleted
    ? 'bg-[#1E9E6A]/15 text-[#1E9E6A]'
    : 'bg-[#EAF6F6] text-[#0C6478]';

  return (
    <div className="min-h-screen bg-[#F4FAFA] flex flex-col font-sans pb-28">
      {/* ================= a) HEADER & AURORA ORDER CARD ================= */}
      <div className="px-5 pt-4 pb-1 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[#0C6478] hover:bg-[#EAF6F6] transition-colors shadow-2xs active:scale-95 cursor-pointer shrink-0"
            aria-label={strings.details?.back || 'Back'}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <span className="text-[13px] font-medium text-[#5B7186]">
            {(t.orderLabel || 'Order {id}').replace('{id}', order.id)}
          </span>
        </div>

        {/* Rich Aurora Summary Card matching RecordDetailScreen & DoctorVisitDetailScreen */}
        <div className="bg-white rounded-[24px] p-5 border border-[#0C6478]/15 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.07)] flex flex-col gap-3.5 relative overflow-hidden">
          <div
            className="absolute top-0 inset-x-0 h-1.5"
            style={{
              background: view.isCancelled
                ? '#CBD5E1'
                : 'linear-gradient(90deg, #0C6478 0%, #15919B 55%, #46DFB1 100%)',
            }}
          />

          <div className="flex items-start justify-between gap-3 pt-1">
            <div className="flex-1 min-w-0">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold mb-2 ${statusPillStyle}`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    view.isCancelled
                      ? 'bg-[#5B7186]'
                      : view.isCompleted
                      ? 'bg-[#1E9E6A]'
                      : 'bg-[#0C6478]'
                  }`}
                />
                <span>
                  {view.isLab
                    ? t.labVisitMode || 'Lab visit'
                    : t.homeCollectionMode || 'Home collection'}
                </span>
              </span>

              <h1 className="text-[22px] font-bold text-[#213A58] font-heading leading-snug break-words">
                {view.headline}
              </h1>
              {view.etaLine && (
                <p className="text-[14px] text-[#5B7186] mt-1 leading-relaxed break-words">
                  {view.etaLine}
                </p>
              )}
            </div>

            <AuroraGraphic
              name={headerGraphic}
              width={56}
              height={56}
              aspect="w-14 h-14"
              className="shrink-0 !rounded-2xl shadow-2xs"
            />
          </div>

          {/* Order Meta Strip: Patient, Slot, Items & Amount */}
          <div className="bg-[#F4FAFA] rounded-2xl p-3 border border-[#0C6478]/10 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] text-[#5B7186]">
            <span className="flex items-center gap-1.5 font-semibold text-[#213A58]">
              <User className="w-3.5 h-3.5 text-[#0C6478]" />
              <span>{order.patient}</span>
            </span>
            <span className="text-[#0C6478]/30">•</span>
            <span className="flex items-center gap-1.5 font-semibold text-[#0C6478]">
              <Calendar className="w-3.5 h-3.5" />
              <span>{order.slot || '07:00-08:00 AM'}</span>
            </span>
            <span className="text-[#0C6478]/30">•</span>
            <span className="font-bold text-[#213A58] tabular-nums ml-auto">
              {formatPrice(totalPaid)}
            </span>
          </div>

          {view.isCompleted && (
            <button
              type="button"
              onClick={handleViewReport}
              className="w-full h-[48px] rounded-full bg-gradient-to-r from-[#0C6478] to-[#15919B] hover:opacity-95 text-white font-bold text-[14px] shadow-sm flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>{t.viewReport || 'View report'}</span>
            </button>
          )}
        </div>
      </div>

      {/* ================= CONTENT STACK ================= */}
      <div className="px-5 pt-3 flex flex-col gap-3.5">
        {/* ================= 3. EXCEPTIONS ================= */}
        {order.exception === 'delay' && !view.isCancelled && !view.isCompleted && (
          <div className="bg-amber-50 border border-amber-200 rounded-[22px] p-4 flex items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <p className="text-[13px] font-semibold text-amber-950 leading-snug break-words">
                {(t.delayCardText || 'Running a little late. New arrival {window}.').replace(
                  '{window}',
                  order.delayWindow || '08:30-09:30 AM'
                )}
              </p>
            </div>
            <a
              href={cleanTel(view.isLab ? view.centrePhone : view.collectorPhone)}
              className="shrink-0 h-9 px-3.5 rounded-full bg-amber-900 text-white text-[12px] font-bold flex items-center gap-1.5 hover:bg-amber-800 transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{t.call || 'Call'}</span>
            </a>
          </div>
        )}

        {order.exception === 'fresh_sample' && !view.isCancelled && (
          <div className="bg-white border border-rose-200 rounded-[24px] p-5 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.05)] flex flex-col gap-3">
            <div className="flex items-start gap-2.5">
              <RefreshCw className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-[15px] font-bold text-[#213A58] font-heading">
                  {t.freshSampleTitle || 'We need a fresh sample'}
                </h3>
                <p className="text-[13px] text-[#5B7186] mt-0.5 leading-relaxed">
                  {order.freshSampleReason ||
                    t.freshSampleDefaultReason ||
                    'The sample tube could not be processed.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => pushNav({ type: 'reschedulePage', orderId: order.id })}
              className="w-full h-[46px] rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-bold text-[13px] transition-colors cursor-pointer"
            >
              {t.chooseNewSlot || 'Choose a new slot'}
            </button>
          </div>
        )}

        {view.isCancelled && (
          <div className="bg-white border border-[#0C6478]/12 rounded-[24px] p-5 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.05)] flex flex-col gap-3">
            <p className="text-[13px] text-[#5B7186] leading-relaxed">
              {t.cancelledCardText || 'This order has been cancelled.'}
            </p>
            <button
              type="button"
              onClick={handleBookAgain}
              className="w-full h-[46px] rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-bold text-[13px] transition-colors cursor-pointer"
            >
              {t.bookAgain || 'Book again'}
            </button>
          </div>
        )}

        {/* ================= b) CONTACT CARD ================= */}
        {view.isBeforeCollection && !view.isLab && (
          <div className="bg-white rounded-[24px] p-5 border border-[#0C6478]/15 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className="w-12 h-12 rounded-2xl text-white font-extrabold text-[18px] flex items-center justify-center shrink-0 shadow-xs"
                  style={{
                    background: 'linear-gradient(135deg, #0C6478 0%, #15919B 65%, #46DFB1 100%)',
                  }}
                >
                  {view.collectorInitial}
                </div>
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0C6478] bg-[#EAF6F6] px-2 py-0.5 rounded-full">
                    <ShieldCheck className="w-3 h-3 text-[#15919B]" />
                    <span>{t.yourCollector || 'Your collector'}</span>
                  </span>
                  <div className="text-[16px] font-bold text-[#213A58] font-heading mt-0.5 break-words">
                    {view.collectorName}
                  </div>
                  <div className="text-[12px] font-medium text-[#5B7186] tabular-nums">
                    {view.collectorPhone}
                  </div>
                </div>
              </div>

              <a
                href={cleanTel(view.collectorPhone)}
                aria-label={t.call || 'Call'}
                className="w-11 h-11 rounded-full bg-gradient-to-br from-[#0C6478] to-[#15919B] hover:opacity-95 text-white flex items-center justify-center shrink-0 shadow-sm transition-all active:scale-95"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>

            {view.showOtpInContactCard && (
              <div
                className="rounded-2xl px-4 py-3 border border-[#15919B]/25 flex items-center justify-between gap-3"
                style={{
                  background: 'linear-gradient(135deg, rgba(234,246,246,0.95) 0%, rgba(128,238,152,0.18) 100%)',
                }}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <ShieldCheck className="w-4 h-4 text-[#0C6478] shrink-0" />
                  <span className="text-[12px] font-bold text-[#213A58] leading-snug">
                    {t.shareCodeArrival || 'Share this code on arrival'}
                  </span>
                </div>
                <span className="bg-white border border-[#0C6478]/20 rounded-xl px-3.5 py-1.5 text-[20px] font-extrabold tracking-[0.22em] text-[#0C6478] font-mono tabular-nums shadow-2xs shrink-0">
                  {view.otpCode}
                </span>
              </div>
            )}
          </div>
        )}

        {view.isBeforeCollection && view.isLab && (
          <div className="bg-white rounded-[24px] p-5 border border-[#0C6478]/15 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <AuroraGraphic
                name="scene-centre-pickup"
                width={48}
                height={48}
                aspect="w-12 h-12"
                className="shrink-0 !rounded-2xl"
              />
              <div className="flex flex-col gap-1 min-w-0">
                <h3 className="text-[16px] font-bold text-[#213A58] font-heading">
                  {view.centreName}
                </h3>
                <p className="text-[13px] text-[#5B7186] leading-relaxed">
                  {view.centreAddress}
                </p>
                <p className="text-[12px] font-semibold text-[#0C6478] mt-0.5">
                  {view.centreHours}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 h-[42px] rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white text-[13px] font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{t.directions || 'Directions'}</span>
              </a>
              <a
                href={cleanTel(view.centrePhone)}
                className="flex-1 h-[42px] rounded-full bg-[#EAF6F6] hover:bg-[#0C6478] text-[#0C6478] hover:text-white text-[13px] font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{t.callLab || 'Call lab'}</span>
              </a>
            </div>

            {view.showOtpInContactCard && (
              <div
                className="rounded-2xl px-4 py-3 border border-[#15919B]/25 flex items-center justify-between gap-3"
                style={{
                  background: 'linear-gradient(135deg, rgba(234,246,246,0.95) 0%, rgba(128,238,152,0.18) 100%)',
                }}
              >
                <span className="text-[12px] font-bold text-[#213A58]">
                  {t.showCodeAtLab || 'Show this code at the lab'}
                </span>
                <span className="bg-white border border-[#0C6478]/20 rounded-xl px-3.5 py-1.5 text-[20px] font-extrabold tracking-[0.22em] text-[#0C6478] font-mono tabular-nums shadow-2xs shrink-0">
                  {view.otpCode}
                </span>
              </div>
            )}
          </div>
        )}

        {/* ================= c) PREPARATION CARD ================= */}
        {view.isBeforeCollection && (
          <div className="bg-white rounded-[24px] p-5 border border-[#0C6478]/15 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-3.5">
            <div className="flex items-center gap-3">
              <AuroraGraphic
                name="scene-fasting-clock"
                width={48}
                height={48}
                aspect="w-12 h-12"
                className="shrink-0 !rounded-2xl"
              />
              <div className="min-w-0">
                <h2 className="text-[15px] font-bold text-[#213A58] font-heading">
                  {t.prepTitle || 'Before collection'}
                </h2>
                <p className="text-[13px] font-bold text-[#0C6478] leading-snug mt-0.5">
                  {view.requiresFasting
                    ? t.fastingRequiredLine || 'No food after 9 PM. Water is fine.'
                    : t.noFastingLine || 'No fasting needed. Normal meals and water are fine.'}
                </p>
              </div>
            </div>

            <div className="bg-[#F4FAFA] p-3.5 rounded-2xl border border-[#0C6478]/10 flex flex-col gap-2.5 text-[13px] text-[#213A58]">
              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-lg bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
                  <Clock className="w-3.5 h-3.5" />
                </div>
                <span className="leading-snug pt-0.5">
                  {view.requiresFasting
                    ? t.fastingRequiredLine || 'No food after 9 PM. Water is fine.'
                    : t.noFastingLine || 'No fasting needed. Normal meals and water are fine.'}
                </span>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-lg bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
                  <CreditCard className="w-3.5 h-3.5" />
                </div>
                <span className="leading-snug pt-0.5">
                  {t.keepPhotoId || 'Keep your photo ID ready.'}
                </span>
              </div>

              {!view.isLab && (
                <div className="flex items-start gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
                    <MapPin className="w-3.5 h-3.5" />
                  </div>
                  <span className="leading-snug pt-0.5 break-words">
                    {(t.beAtAddress || 'Be at {address} between {window}.')
                      .replace('{address}', view.address)
                      .replace('{window}', order.slot || '07:00-08:00 AM')}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= d) PROGRESS STEPPER ================= */}
        <div className="bg-white rounded-[24px] p-5 border border-[#0C6478]/10 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.05)] flex flex-col gap-4">
          <h2 className="text-[15px] font-bold text-[#213A58] font-heading">
            {t.progressTitle || 'Progress'}
          </h2>

          <div className="relative flex flex-col gap-5 pl-8">
            {view.stepperRows.map((step, idx) => {
              const isLast = idx === view.stepperRows.length - 1;
              return (
                <div key={step.key} className="relative flex items-start">
                  {/* Connecting vertical line (solid green when done, dashed teal when current, dashed muted for upcoming) */}
                  {!isLast && (
                    <div
                      className="absolute -left-[22px] top-6 w-0.5 flex justify-center pointer-events-none"
                      style={{ height: 'calc(100% + 2px)' }}
                    >
                      {step.state === 'done' ? (
                        <div className="w-0.5 h-full bg-[#1E9E6A]" />
                      ) : step.state === 'current' ? (
                        <div className="w-0 h-full border-l-2 border-dashed border-[#0C6478]/50" />
                      ) : (
                        <div className="w-0 h-full border-l-2 border-dashed border-gray-300" />
                      )}
                    </div>
                  )}

                  {/* Step marker matching OrderTrackerIndicator */}
                  <div className="absolute -left-8 top-0.5 flex items-center justify-center w-6 h-6">
                    {step.state === 'done' ? (
                      <div className="w-6 h-6 rounded-full bg-[#1E9E6A] text-white flex items-center justify-center shadow-2xs">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    ) : step.state === 'current' ? (
                      <div className="relative w-6 h-6 flex items-center justify-center">
                        {shouldReduceMotion ? (
                          <div className="absolute inset-0 rounded-full bg-[#46DFB1]/35 opacity-75" />
                        ) : (
                          <motion.div
                            className="absolute inset-0 rounded-full bg-[#46DFB1]"
                            initial={{ scale: 1, opacity: 0.6 }}
                            animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0.15, 0.6] }}
                            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                          />
                        )}
                        <div className="relative z-10 w-5 h-5 rounded-full bg-white border-2 border-[#0C6478] flex items-center justify-center shadow-2xs">
                          <span className="w-2 h-2 rounded-full bg-[#0C6478]" />
                        </div>
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-white border-2 border-gray-300" />
                    )}
                  </div>

                  {/* Step text content (no right-hand icon tiles) */}
                  <div
                    className={`flex-1 min-w-0 ${
                      step.state === 'current'
                        ? 'bg-[#EAF6F6]/75 border border-[#0C6478]/15 rounded-2xl px-3.5 py-2.5 -mt-1.5'
                        : ''
                    }`}
                  >
                    <h3
                      className={`text-[14px] font-semibold leading-snug break-words ${
                        step.state === 'current'
                          ? 'text-[#0C6478] font-bold'
                          : step.state === 'done'
                          ? 'text-[#213A58]'
                          : 'text-[#5B7186]'
                      }`}
                    >
                      {step.title}
                    </h3>
                    <p className="text-[13px] text-[#5B7186] mt-0.5 leading-snug break-words">
                      {step.description}
                    </p>
                    <div
                      className={`text-[12px] font-medium mt-1 ${
                        step.state === 'current'
                          ? 'text-[#0C6478]'
                          : step.state === 'done'
                          ? 'text-[#1E9E6A]'
                          : 'text-[#5B7186]'
                      }`}
                    >
                      {step.timeText}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Attached prescription surfaced before collapsed accordion */}
        {order.prescriptionId && (
          <button
            type="button"
            onClick={() =>
              pushNav({ type: 'prescriptionStatus', recordId: order.prescriptionId! })
            }
            className="w-full bg-white hover:bg-[#EAF6F6] border border-[#0C6478]/15 rounded-[20px] px-4 py-3.5 flex items-center justify-between gap-3 text-left shadow-2xs transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-medium text-[#5B7186] block">
                  {t.attachedRxLabel || 'Attached prescription'}
                </span>
                <span className="text-[13px] font-bold text-[#0C6478] block">
                  {(strings.prescriptionDetail?.rxHeaderLabel || 'Prescription {id}').replace(
                    '{id}',
                    order.prescriptionId
                  )}
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#0C6478] shrink-0" />
          </button>
        )}

        {/* ================= e) ORDER DETAILS (COLLAPSED) ================= */}
        <div className="bg-white rounded-[24px] border border-[#0C6478]/15 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] overflow-hidden">
          <button
            type="button"
            onClick={() => setIsOrderDetailsOpen((prev) => !prev)}
            aria-expanded={isOrderDetailsOpen}
            className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[#F4FAFA]/60 transition-colors"
          >
            <div className="min-w-0">
              <span className="text-[15px] font-bold text-[#213A58] font-heading block">
                {t.orderDetailsTitle || 'Order details'}
              </span>
              {!isOrderDetailsOpen && (
                <span className="text-[12px] text-[#5B7186] truncate block mt-0.5">
                  {localizedItems.join(', ')} • {formatPrice(totalPaid)}
                </span>
              )}
            </div>
            {isOrderDetailsOpen ? (
              <ChevronUp className="w-4 h-4 text-[#0C6478] shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#0C6478] shrink-0" />
            )}
          </button>

          {isOrderDetailsOpen && (
            <div className="px-5 pb-5 pt-1 flex flex-col gap-3.5 text-[13px]">
              {/* Tests or packages */}
              <div>
                <span className="text-[12px] font-medium text-[#5B7186] block">
                  {t.testsAndPackagesLabel || 'Tests & packages'}
                </span>
                <span className="font-semibold text-[#213A58] block mt-0.5 break-words">
                  {localizedItems.join(', ')}
                </span>
              </div>

              {/* Patient */}
              <div>
                <span className="text-[12px] font-medium text-[#5B7186] block">
                  {t.patientLabel || 'Patient'}
                </span>
                <span className="font-semibold text-[#213A58] block mt-0.5">
                  {order.patient}
                </span>
              </div>

              {/* Mode and address or centre */}
              <div>
                <span className="text-[12px] font-medium text-[#5B7186] block">
                  {t.modeAndLocationLabel || 'Collection'}
                </span>
                <span className="font-semibold text-[#213A58] block mt-0.5 break-words">
                  {view.isLab
                    ? `${t.labVisitMode || 'Lab visit'} · ${view.centreName}, ${view.centreAddress}`
                    : `${t.homeCollectionMode || 'Home collection'} · ${view.address}`}
                </span>
              </div>

              {/* Bill summary */}
              <div className="bg-[#F4FAFA] rounded-2xl p-3.5 flex flex-col gap-2">
                <span className="text-[12px] font-bold text-[#213A58]">
                  {t.billSummaryLabel || 'Bill summary'}
                </span>
                <div className="flex items-center justify-between text-[#5B7186]">
                  <span>{t.itemTotalLabel || 'Item total'}</span>
                  <span className="font-medium text-[#213A58] tabular-nums">{formatPrice(itemTotal)}</span>
                </div>
                {showHomeCollectionBillLine && (
                  <div className="flex items-center justify-between text-[#5B7186]">
                    <span>{t.homeCollectionLine || 'Home collection'}</span>
                    <span className="font-medium text-[#213A58] tabular-nums">
                      {formatPrice(collectionFee)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between font-bold text-[#213A58] pt-1">
                  <span>{t.totalPaidLabel || 'Total paid'}</span>
                  <span className="tabular-nums">{formatPrice(totalPaid)}</span>
                </div>
              </div>

              {/* Attached prescription (tappable when present) */}
              {order.prescriptionId && (
                <button
                  type="button"
                  onClick={() =>
                    pushNav({ type: 'prescriptionStatus', recordId: order.prescriptionId! })
                  }
                  className="w-full bg-[#EAF6F6] hover:bg-[#0C6478]/15 rounded-2xl px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-4 h-4 text-[#0C6478] shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[12px] font-medium text-[#5B7186] block">
                        {t.attachedRxLabel || 'Attached prescription'}
                      </span>
                      <span className="text-[13px] font-bold text-[#0C6478] block">
                        {(strings.prescriptionDetail?.rxHeaderLabel || 'Prescription {id}').replace(
                          '{id}',
                          order.prescriptionId
                        )}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#0C6478] shrink-0" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* ================= f) QUIET TEXT BUTTONS ================= */}
        <div className="flex items-center justify-between flex-wrap gap-3 px-1 pt-1 text-[13px]">
          <div className="flex items-center gap-5">
            {!view.isCompleted && !view.isCancelled && (view.isBeforeCollection || order.exception === 'fresh_sample') && (
              <button
                type="button"
                onClick={() => pushNav({ type: 'reschedulePage', orderId: order.id })}
                className="font-semibold text-[#0C6478] hover:underline cursor-pointer"
              >
                {t.reschedule || 'Reschedule'}
              </button>
            )}

            {!view.isCompleted && !view.isCancelled && (
              <button
                type="button"
                onClick={() => pushNav({ type: 'cancelBookingPage', orderId: order.id })}
                className="font-medium text-[#5B7186] hover:text-rose-700 hover:underline cursor-pointer"
              >
                {t.cancelOrder || 'Cancel order'}
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              openHelp({
                context: `${(t.orderLabel || 'Order {id}').replace('{id}', order.id)} (${localizedItems.join(', ')})`,
              })
            }
            className="font-semibold text-[#5B7186] hover:text-[#0C6478] hover:underline cursor-pointer"
          >
            {t.needHelp || 'Need help?'}
          </button>
        </div>

        {/* ================= PROTOTYPE STATE TOGGLES (COLLAPSED) ================= */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setIsPreviewOpen((prev) => !prev)}
            className="flex items-center gap-1.5 text-[12px] font-medium text-[#5B7186] hover:text-[#0C6478] px-1 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{t.previewStatesTitle || 'Preview order states'}</span>
            {isPreviewOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {isPreviewOpen && (
            <div className="mt-2 bg-white rounded-[20px] p-4 border border-[#0C6478]/10 flex flex-col gap-3 text-[12px]">
              {/* Mode */}
              <div className="flex flex-col gap-1.5">
                <span className="font-bold text-[#5B7186]">{t.modeLabel || 'Mode'}</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateOrder(order.id, {
                        collectionMode: 'home',
                        type: 'home_collection',
                        status: view.stage === 'visit_day' ? 'Collector assigned' : order.status,
                      })
                    }
                    className={`px-3 py-1.5 rounded-full font-semibold cursor-pointer ${
                      !view.isLab ? 'bg-[#0C6478] text-white' : 'bg-[#F4FAFA] text-[#213A58]'
                    }`}
                  >
                    {t.homeCollectionMode || 'Home collection'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateOrder(order.id, {
                        collectionMode: 'lab',
                        type: 'centre_visit',
                        selectedCentre: order.selectedCentre || 'Green Park Collection Centre',
                        status: view.stage === 'on_the_way' ? 'Visit day' : order.status,
                      })
                    }
                    className={`px-3 py-1.5 rounded-full font-semibold cursor-pointer ${
                      view.isLab ? 'bg-[#0C6478] text-white' : 'bg-[#F4FAFA] text-[#213A58]'
                    }`}
                  >
                    {t.labVisitMode || 'Lab visit'}
                  </button>
                </div>
              </div>

              {/* Stage */}
              <div className="flex flex-col gap-1.5">
                <span className="font-bold text-[#5B7186]">{t.stageLabel || 'Stage'}</span>
                <div className="flex flex-wrap gap-1.5">
                  {(view.isLab
                    ? [
                        { label: t.stepBooked || 'Booked', status: 'Booked' },
                        { label: t.statuses?.visitDayHeadline || 'Visit the lab today', status: 'Visit day' },
                        { label: t.stepCollected || 'Sample collected', status: 'Sample collected' },
                        { label: t.stepAtLab || 'At the lab', status: 'At the lab' },
                        { label: t.stepTesting || 'Testing', status: 'Testing' },
                        { label: t.stepReportReady || 'Report ready', status: 'Report ready' },
                      ]
                    : [
                        { label: t.stepBooked || 'Booked', status: 'Booked' },
                        { label: t.stepAssigned || 'Collector assigned', status: 'Collector assigned' },
                        { label: t.statuses?.onTheWayHeadline || 'On the way', status: 'On the way' },
                        { label: t.stepCollected || 'Sample collected', status: 'Sample collected' },
                        { label: t.stepAtLab || 'At the lab', status: 'At the lab' },
                        { label: t.stepTesting || 'Testing', status: 'Testing' },
                        { label: t.stepReportReady || 'Report ready', status: 'Report ready' },
                      ]
                  ).map((opt) => (
                    <button
                      key={opt.status}
                      type="button"
                      onClick={() =>
                        updateOrder(order.id, {
                          status: opt.status,
                          exception: 'none',
                          reportId: opt.status === 'Report ready' ? order.reportId || 'rec-1' : order.reportId,
                        })
                      }
                      className={`px-2.5 py-1 rounded-full font-semibold cursor-pointer ${
                        order.status === opt.status && order.exception !== 'cancelled'
                          ? 'bg-[#0C6478] text-white'
                          : 'bg-[#F4FAFA] text-[#213A58]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Exception */}
              <div className="flex flex-col gap-1.5">
                <span className="font-bold text-[#5B7186]">{t.exceptionLabel || 'State'}</span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateOrder(order.id, {
                        exception: 'none',
                        status: order.status === 'Cancelled' ? 'Collector assigned' : order.status,
                      })
                    }
                    className={`px-2.5 py-1 rounded-full font-semibold cursor-pointer ${
                      (!order.exception || order.exception === 'none') && !view.isCancelled
                        ? 'bg-[#0C6478] text-white'
                        : 'bg-[#F4FAFA] text-[#213A58]'
                    }`}
                  >
                    {t.exceptionNone || 'Normal'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateOrder(order.id, {
                        exception: 'delay',
                        delayWindow: '08:30-09:30 AM',
                        status: view.isLab ? 'Visit day' : 'On the way',
                      })
                    }
                    className={`px-2.5 py-1 rounded-full font-semibold cursor-pointer ${
                      order.exception === 'delay'
                        ? 'bg-amber-600 text-white'
                        : 'bg-[#F4FAFA] text-[#213A58]'
                    }`}
                  >
                    {t.exceptionDelay || 'Delay'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateOrder(order.id, {
                        exception: 'fresh_sample',
                        freshSampleReason:
                          t.freshSampleDefaultReason || 'The sample tube could not be processed.',
                        status: 'At the lab',
                      })
                    }
                    className={`px-2.5 py-1 rounded-full font-semibold cursor-pointer ${
                      order.exception === 'fresh_sample'
                        ? 'bg-rose-600 text-white'
                        : 'bg-[#F4FAFA] text-[#213A58]'
                    }`}
                  >
                    {t.exceptionFreshSample || 'Fresh sample'}
                  </button>
                  <button
                    type="button"
                    onClick={() => cancelOrder(order.id)}
                    className={`px-2.5 py-1 rounded-full font-semibold cursor-pointer ${
                      view.isCancelled
                        ? 'bg-[#213A58] text-white'
                        : 'bg-[#F4FAFA] text-[#213A58]'
                    }`}
                  >
                    {t.exceptionCancelled || 'Cancelled'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderDetailScreen;
