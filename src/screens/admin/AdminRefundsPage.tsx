import React, { useMemo, useState } from 'react';
import { CheckCircle2, Receipt, RefreshCw, Search } from 'lucide-react';
import { srotasServices } from '../../services';
import { inputClass } from './adminShared';

interface AdminRefundsPageProps {
  refreshTick: number;
  onDataChanged: () => void;
}

export const AdminRefundsPage: React.FC<AdminRefundsPageProps> = ({
  refreshTick,
  onDataChanged,
}) => {
  const [auditQuery, setAuditQuery] = useState('');
  const [notice, setNotice] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);

  const refundsQueue = useMemo(() => srotasServices.admin.getRefundsQueue(), [refreshTick]);
  const auditEntries = useMemo(() => srotasServices.auditLog.query({ limit: 80 }), [refreshTick]);

  const filteredAudit = useMemo(() => {
    const q = auditQuery.trim().toLowerCase();
    if (!q) return auditEntries;
    return auditEntries.filter((e) =>
      `${e.action} ${e.entityType} ${e.entityId} ${e.actor} ${e.summary}`.toLowerCase().includes(q)
    );
  }, [auditEntries, auditQuery]);

  const handleMarkProcessed = (paymentId: string, refundId: string) => {
    const res = srotasServices.admin.markRefundProcessed(paymentId, refundId);
    if (!res.ok) {
      setNotice({ tone: 'err', text: res.error || 'Could not update refund status.' });
      return;
    }
    setNotice({
      tone: 'ok',
      text: `Refund ${refundId} marked processed and patient confirmation notification sent.`,
    });
    onDataChanged();
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Refunds queue */}
      <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[19px] font-bold text-[#0B2B33] tracking-tight">Refunds Queue</h2>
            <p className="text-[13px] text-[#5B7480] mt-0.5 tabular-nums">
              {refundsQueue.filter((r) => r.payoutStatus === 'pending').length} pending ·{' '}
              {refundsQueue.filter((r) => r.payoutStatus === 'processed').length} processed
            </p>
          </div>
          <Receipt className="w-5 h-5 text-[#0F5C6B]" />
        </div>

        {notice && (
          <div
            className={`rounded-[16px] px-4 py-3 border text-[13.5px] font-semibold flex items-center justify-between gap-2 ${
              notice.tone === 'ok'
                ? 'bg-[#EAF7F4] border-[#1E9E6A]/35 text-[#0B2B33]'
                : 'bg-[#FDF0F0] border-[#D64545]/35 text-[#D64545]'
            }`}
          >
            <span>{notice.text}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-[12px] underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {refundsQueue.length === 0 ? (
          <div className="rounded-[16px] bg-[#F3F9F9] p-6 text-center text-[13.5px] text-[#5B7480]">
            No refunds in queue right now.
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {refundsQueue.map(({ payment, refund, payoutStatus }) => (
              <div
                key={refund.id}
                className="rounded-[16px] bg-[#F3F9F9] border border-[#0B2B33]/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-bold text-[#0B2B33] tabular-nums">
                      ₹{refund.amount}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold ${
                        payoutStatus === 'processed'
                          ? 'bg-[#EAF7F4] text-[#1E9E6A]'
                          : 'bg-[#FEF6E8] text-[#A86A0A]'
                      }`}
                    >
                      {payoutStatus === 'processed' ? 'Processed' : 'Pending payout'}
                    </span>
                    <span className="text-[12px] font-semibold text-[#5B7480] tabular-nums">
                      {refund.id} · Ref {payment.referenceId}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#5B7480]">
                    Method: {payment.method.toUpperCase()} · {refund.reason || 'Visit cancelled'}
                  </p>
                  <p className="text-[12px] text-[#788F99] tabular-nums">
                    Created {new Date(refund.createdAt).toLocaleString('en-IN')}
                    {refund.processedAt
                      ? ` · Processed ${new Date(refund.processedAt).toLocaleString('en-IN')}`
                      : ''}
                  </p>
                </div>

                {payoutStatus === 'pending' ? (
                  <button
                    type="button"
                    onClick={() => handleMarkProcessed(payment.id, refund.id)}
                    className="min-h-[44px] px-4 rounded-[14px] bg-[#0F5C6B] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Mark processed</span>
                  </button>
                ) : (
                  <span className="text-[12.5px] font-semibold text-[#1E9E6A] shrink-0">
                    Settled
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Audit Log */}
      <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-[17px] font-bold text-[#0B2B33] flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-[#0F5C6B]" />
              <span>Audit Log</span>
            </h3>
            <p className="text-[12.5px] text-[#5B7480]">
              Recent operational, onboarding, schedule, and clinic desk actions.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#788F99] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={auditQuery}
              onChange={(e) => setAuditQuery(e.target.value)}
              placeholder="Filter audit log..."
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12.5px]">
            <thead>
              <tr className="border-b border-[#0B2B33]/10 text-[#5B7480]">
                <th className="py-2 pr-3 font-semibold">Time</th>
                <th className="py-2 pr-3 font-semibold">Actor</th>
                <th className="py-2 pr-3 font-semibold">Action</th>
                <th className="py-2 font-semibold">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0B2B33]/[0.06]">
              {filteredAudit.map((entry) => (
                <tr key={entry.id}>
                  <td className="py-2.5 pr-3 text-[#788F99] whitespace-nowrap tabular-nums">
                    {new Date(entry.timestamp).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="py-2.5 pr-3 text-[#0B2B33] font-medium whitespace-nowrap">
                    {entry.actor}
                  </td>
                  <td className="py-2.5 pr-3 text-[#0F5C6B] font-semibold whitespace-nowrap">
                    {entry.action}
                  </td>
                  <td className="py-2.5 text-[#5B7480]">{entry.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
