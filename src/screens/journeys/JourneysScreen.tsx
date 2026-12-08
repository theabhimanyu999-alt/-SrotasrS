import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useApp, PrescriptionRequest } from '../../state/AppContext';
import { PullToRefresh, useTabSessionLoading, Shimmer, SkeletonBlock } from '../../components/loading';
import AuroraGraphic from '../../components/AuroraGraphic';
import { DemoOrder } from '../../data/dataService';
import { resolveOrderView, getLocalizedOrderItems } from './orderHelpers';
import { formatUiDate } from '../../utils/formatters';
import {
  getPrescriptionStatusLabel,
  getPrescriptionStatusStyle,
} from '../../utils/prescriptionHelper';

interface JourneysScreenProps {
  onNavigateToRecords?: () => void;
  onNavigateToCare: () => void;
}

type ActiveCardItem =
  | { kind: 'order'; sortKey: number; order: DemoOrder }
  | { kind: 'rx'; sortKey: number; req: PrescriptionRequest };

export const JourneysScreen: React.FC<JourneysScreenProps> = ({
  onNavigateToCare,
}) => {
  const {
    orders,
    prescriptionRequests,
    pushNav,
    openUploadPrescription,
    strings,
    language,
  } = useApp();

  const { isLoading, refresh } = useTabSessionLoading('journeys', 500);
  const t = strings.journeysFlow || {};
  const rxStr = strings.prescriptionDetail || {};

  // Separate orders into Active and Past (completed / cancelled)
  const activeOrders = orders.filter((o) => {
    const view = resolveOrderView(o, strings, language);
    return !view.isCompleted && !view.isCancelled;
  });

  const pastOrders = orders.filter((o) => {
    const view = resolveOrderView(o, strings, language);
    return view.isCompleted || view.isCancelled;
  });

  // Active prescription requests (excluding already booked or closed ones)
  const activeRx = prescriptionRequests.filter(
    (r) => r.status !== 'Booked' && r.status !== 'Closed'
  );

  // Combine Active orders and Active prescription requests, newest first
  const activeFeed: ActiveCardItem[] = [
    ...activeOrders.map((order, idx) => ({
      kind: 'order' as const,
      sortKey: order.createdAt ?? Date.now() - idx * 1000,
      order,
    })),
    ...activeRx.map((req, idx) => ({
      kind: 'rx' as const,
      sortKey: req.createdTimestamp ?? Date.now() - (idx + 1) * 500000,
      req,
    })),
  ].sort((a, b) => b.sortKey - a.sortKey);

  const getRxHeadline = (req: PrescriptionRequest) => {
    if (req.status === 'Tests found') {
      return rxStr.testsFoundHeadline || 'Tests found';
    }
    if (req.status === 'Needs a clearer photo') {
      return rxStr.needsClearerHeadline || 'Needs a clearer photo';
    }
    if (req.status === 'Received') {
      return t.rxReceived || 'Received';
    }
    return t.rxUnderReview || 'Reviewing';
  };

  const getRxSubline = (req: PrescriptionRequest) => {
    if (req.status === 'Tests found') {
      return rxStr.testsFoundEta || 'Select tests and add to cart';
    }
    if (req.status === 'Needs a clearer photo') {
      return (
        (language === 'hi' ? req.clarityReasonHi : req.clarityReason) ||
        rxStr.defaultClarityReason ||
        'Part of the page is blurred.'
      );
    }
    if (req.status === 'Received') {
      return rxStr.receivedEta || 'Care team will review shortly';
    }
    return t.rxEtaLine || 'Our care team is reading your prescription.';
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4 px-5 pb-28 pt-3 font-sans select-none">
        <SkeletonBlock className="h-7 w-36 rounded-md" />
        <SkeletonBlock className="h-4 w-20 rounded-md mt-2" />
        <Shimmer className="rounded-[24px] p-5 h-24 bg-white border border-[#0C6478]/10" />
        <Shimmer className="rounded-[24px] p-5 h-24 bg-white border border-[#0C6478]/10" />
      </div>
    );
  }

  return (
    <PullToRefresh onRefresh={() => refresh(500)}>
      <div className="flex flex-col gap-6 px-5 pb-28 pt-3 font-sans">
        {/* ================= TITLE ================= */}
        <h1 className="text-[22px] font-bold text-[#213A58] font-heading">
          {t.careThread || 'Care Flow'}
        </h1>

        {/* ================= SECTION: ACTIVE ================= */}
        <section className="flex flex-col gap-3">
          <h2 className="text-[13px] font-bold text-[#5B7186] uppercase tracking-wider px-0.5">
            {t.activeSection || 'Active'}
          </h2>

          {activeFeed.length === 0 ? (
            <div className="bg-white rounded-[24px] p-7 text-center flex flex-col items-center gap-3.5 border border-[#0C6478]/10 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.04)]">
              <p className="text-[15px] font-semibold text-[#213A58]">
                {t.noActiveOrders || 'Nothing in progress right now.'}
              </p>
              <button
                type="button"
                onClick={onNavigateToCare}
                className="h-[44px] px-6 rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-bold text-[13px] transition-colors cursor-pointer"
              >
                {t.bookATest || 'Book a test'}
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {activeFeed.map((item) => {
                if (item.kind === 'order') {
                  const { order } = item;
                  const view = resolveOrderView(order, strings, language);
                  const etaDisplay =
                    order.exception === 'delay'
                      ? (t.delayCardText || 'Running a little late. New arrival {window}.').replace(
                          '{window}',
                          order.delayWindow || '08:30-09:30 AM'
                        )
                      : view.etaLine;

                  const graphicName =
                    view.stage === 'at_lab' || view.stage === 'testing'
                      ? 'scene-lab-processing'
                      : view.isLab
                      ? 'scene-centre-pickup'
                      : 'collector';

                  return (
                    <button
                      key={`order-${order.id}`}
                      type="button"
                      onClick={() => pushNav({ type: 'orderDetail', orderId: order.id })}
                      className="w-full text-left bg-white rounded-[24px] p-4 border border-[#0C6478]/15 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] hover:border-[#0C6478]/35 transition-all active:scale-[0.985] flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 flex-1 min-w-0">
                        <AuroraGraphic
                          name={graphicName}
                          width={52}
                          height={52}
                          aspect="w-[52px] h-[52px]"
                          className="shrink-0 !rounded-2xl shadow-2xs"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#EAF6F6] text-[#0C6478]">
                              {order.id}
                            </span>
                            {order.slot && (
                              <span className="text-[11px] font-semibold text-[#1E9E6A] truncate">
                                {order.slot}
                              </span>
                            )}
                          </div>
                          <h3 className="text-[16px] font-bold text-[#213A58] font-heading break-words">
                            {view.headline}
                          </h3>
                          <p className="text-[13px] text-[#5B7186] mt-0.5 leading-snug break-words">
                            {etaDisplay}
                          </p>
                          <span className="text-[12px] font-semibold text-[#0C6478] mt-1 block">
                            {order.patient}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-[#0C6478] shrink-0" />
                    </button>
                  );
                }

                const { req } = item;
                const statusStyle = getPrescriptionStatusStyle(req.status);
                const statusLabel = getPrescriptionStatusLabel(req.status, strings, language);
                return (
                  <div
                    key={`rx-${req.id}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => pushNav({ type: 'prescriptionStatus', recordId: req.id })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        pushNav({ type: 'prescriptionStatus', recordId: req.id });
                      }
                    }}
                    className="w-full text-left bg-white rounded-[24px] p-4 border border-[#0C6478]/15 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] hover:border-[#0C6478]/35 transition-all active:scale-[0.985] flex flex-col gap-3 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5 flex-1 min-w-0">
                        <AuroraGraphic
                          name="step-book"
                          width={52}
                          height={52}
                          aspect="w-[52px] h-[52px]"
                          className="shrink-0 !rounded-2xl shadow-2xs"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#EAF6F6] text-[#0C6478]">
                              {req.id}
                            </span>
                            <span
                              className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}
                            >
                              {statusLabel}
                            </span>
                          </div>
                          <h3 className="text-[16px] font-bold text-[#213A58] font-heading break-words">
                            {getRxHeadline(req)}
                          </h3>
                          <p className="text-[13px] text-[#5B7186] mt-0.5 leading-snug break-words">
                            {getRxSubline(req)}
                          </p>
                          <span className="text-[12px] font-semibold text-[#0C6478] mt-1 block">
                            {req.patientName}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-[#0C6478] shrink-0" />
                    </div>

                    {req.status === 'Tests found' && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            pushNav({ type: 'prescriptionStatus', recordId: req.id });
                          }}
                          className="h-9 px-4 rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white text-[12px] font-bold transition-colors cursor-pointer"
                        >
                          {rxStr.viewTests || 'View tests'}
                        </button>
                      </div>
                    )}

                    {req.status === 'Needs a clearer photo' && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openUploadPrescription({
                              patientName: req.patientName,
                              notes: req.notes || '',
                              replaceRxId: req.id,
                            });
                          }}
                          className="h-9 px-4 rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white text-[12px] font-bold transition-colors cursor-pointer"
                        >
                          {rxStr.uploadAgain || 'Upload again'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ================= SECTION: PAST ================= */}
        {pastOrders.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="text-[13px] font-bold text-[#5B7186] uppercase tracking-wider px-0.5">
              {t.pastSection || 'Past'}
            </h2>

            <div className="flex flex-col gap-3">
              {pastOrders.map((order) => {
                const view = resolveOrderView(order, strings, language);
                const itemNames = getLocalizedOrderItems(order.items, language).join(', ');
                const hasReport = Boolean(order.reportId) || view.isCompleted;

                return (
                  <div
                    key={`past-${order.id}`}
                    onClick={() => pushNav({ type: 'orderDetail', orderId: order.id })}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        pushNav({ type: 'orderDetail', orderId: order.id });
                      }
                    }}
                    className="w-full text-left bg-white rounded-[24px] p-4.5 border border-[#0C6478]/10 shadow-[0_4px_16px_-2px_rgba(12,100,120,0.04)] hover:border-[#0C6478]/30 transition-all active:scale-[0.985] flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex-1 min-w-0">
                      <h3 className="text-[15px] font-bold text-[#213A58] font-heading break-words">
                        {itemNames}
                      </h3>
                      <span className="text-[12px] font-medium text-[#5B7186] mt-0.5 block">
                        {order.date ? formatUiDate(order.date) : view.isCancelled ? view.headline : formatUiDate(new Date())}
                      </span>
                    </div>

                    {hasReport ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          pushNav({ type: 'recordDetail', recordId: order.reportId || 'rec-1' });
                        }}
                        className="shrink-0 h-9 px-4 rounded-full bg-[#EAF6F6] hover:bg-[#0C6478] text-[#0C6478] hover:text-white text-[12px] font-bold transition-colors cursor-pointer"
                      >
                        {t.viewReport || 'View report'}
                      </button>
                    ) : (
                      <ChevronRight className="w-5 h-5 text-[#5B7186] shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </PullToRefresh>
  );
};

export default JourneysScreen;
