import React, { useMemo, useState } from 'react';
import { Download, FileText, Receipt } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { initialRecords } from '../../data/recordsData';
import { formatPrice, formatUiDate } from '../../utils/formatters';
import { cleanHomeLabel } from '../home/HomeModals';
import { EmptyState, Header, ListRow, Tabs } from '../../components/ui';

export interface ReportsInvoicesPageProps {
  initialTab?: 'reports' | 'invoices';
}

export const ReportsInvoicesPage: React.FC<ReportsInvoicesPageProps> = ({
  initialTab = 'reports',
}) => {
  const { uploadedRecords, orders, pushNav, popNav, navigate, language } = useApp();
  const [tab, setTab] = useState<'reports' | 'invoices'>(initialTab);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  const reportItems = useMemo(() => {
    const base = initialRecords.filter((r) => r.type === 'report');
    const uploaded = uploadedRecords.map((u) => ({
      id: u.id,
      title: u.title,
      dateFormatted: formatUiDate(u.date),
      patient: u.patientName,
      lab: u.source || 'Uploaded by you',
    }));
    return [
      ...uploaded,
      ...base.map((b) => ({
        id: b.id,
        title: b.title,
        dateFormatted: formatUiDate(b.dateFormatted),
        patient: b.patient,
        lab: cleanHomeLabel(b.lab),
      })),
    ];
  }, [uploadedRecords]);

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
      <Header
        variant="plain"
        title={language === 'hi' ? 'रिपोर्ट और चालान' : 'Reports & Invoices'}
        onBack={popNav}
      />

      <div className="px-4 py-4 flex flex-col gap-4">
        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            { id: 'reports', label: 'Reports', count: reportItems.length },
            { id: 'invoices', label: 'Invoices', count: orders.length },
          ]}
        />

        {tab === 'reports' ? (
          reportItems.length === 0 ? (
            <EmptyState
              icon={<FileText className="w-6 h-6" />}
              title="No reports yet"
              description="Once your lab tests are verified, your Report Stories and PDF reports appear here."
              actionLabel="Browse tests"
              onAction={() => navigate('tests')}
            />
          ) : (
            <div className="flex flex-col gap-2.5">
              {reportItems.map((rep) => (
                <ListRow
                  key={rep.id}
                  icon={<FileText className="w-5 h-5" />}
                  title={rep.title}
                  subtitle={`${rep.dateFormatted} • ${rep.patient} • ${rep.lab}`}
                  badge="Report Story"
                  onClick={() => pushNav({ type: 'recordDetail', recordId: rep.id })}
                />
              ))}
            </div>
          )
        ) : orders.length === 0 ? (
          <EmptyState
            icon={<Receipt className="w-6 h-6" />}
            title="No invoices yet"
            description="Invoices for completed bookings and home collections will appear here."
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {orders.map((ord) => (
              <ListRow
                key={ord.id}
                icon={<Receipt className="w-5 h-5" />}
                title={`Invoice • ${ord.id}`}
                subtitle={`${formatUiDate(ord.date)} • ${ord.items.slice(0, 2).join(', ')}`}
                trailing={
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#0F5C6B]">
                    <span>{formatPrice(ord.total ?? 0)}</span>
                    <Download className="w-4 h-4" />
                  </span>
                }
                showChevron={false}
                onClick={() => setDownloadedId(ord.id)}
              />
            ))}
            {downloadedId && (
              <p className="text-[12px] font-semibold text-[#1E9E6A] text-center pt-1">
                Invoice PDF prepared for booking {downloadedId}.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsInvoicesPage;
