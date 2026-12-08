import React, { useMemo, useState } from 'react';
import { ArrowLeft, ChevronRight, FileText } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { initialRecords } from '../../data/recordsData';
import {
  buildMemberReports,
  DEFAULT_DOCTOR_FILTERS,
  MemberReportSummary,
} from '../../data/doctorsDiscovery';
import { DoctorPageShell, ImageSlot } from '../../components/doctors';

export interface DoctorReportConsultPageProps {
  initialReportId?: string;
}

export const DoctorReportConsultPage: React.FC<DoctorReportConsultPageProps> = ({
  initialReportId,
}) => {
  const {
    language,
    strings,
    activePatient,
    user,
    uploadedRecords,
    appointments,
    popNav,
    pushNav,
    openUploadReport,
    setFlowContext,
    updateDoctorFilterState,
    setDoctorSortOption,
  } = useApp();

  const docCopy = strings.doctorsSection || ({} as any);
  const memberName = activePatient || user?.name || 'Rahul Sharma';

  const reports = useMemo(
    () =>
      buildMemberReports({
        memberName,
        allRecords: initialRecords.filter((r) => r.type === 'report' && r.status === 'ready'),
        uploadedRecords: uploadedRecords || [],
        appointments: appointments || [],
      }),
    [memberName, uploadedRecords, appointments]
  );

  const [selectedReportId, setSelectedReportId] = useState<string | null>(() => {
    if (initialReportId && reports.some((r) => r.id === initialReportId)) {
      return initialReportId;
    }
    return null;
  });

  const selectedReport: MemberReportSummary | null = useMemo(() => {
    if (!selectedReportId) return null;
    return reports.find((r) => r.id === selectedReportId) || null;
  }, [reports, selectedReportId]);

  const handleBack = () => {
    if (selectedReport && !initialReportId) {
      setSelectedReportId(null);
      return;
    }
    popNav();
  };

  const formatValuesCount = (count: number, isUploaded: boolean): string => {
    if (isUploaded) {
      return docCopy.reportUploadedType || 'Uploaded report';
    }
    if (count === 0) {
      return docCopy.reportAllInRange || 'All values in range';
    }
    if (count === 1) {
      return docCopy.reportOneValueCount || '1 value to discuss';
    }
    return (docCopy.reportValuesCount || '{n} values to discuss').replace('{n}', String(count));
  };

  const handleSeeDoctorsForReport = (report: MemberReportSummary) => {
    const primarySpecialty = report.hint.specialties[0] || 'General Physician';
    setFlowContext({
      type: 'report',
      id: report.id,
      label: report.title,
      specialties: report.hint.specialties,
    });
    updateDoctorFilterState({
      ...DEFAULT_DOCTOR_FILTERS,
      specialty: primarySpecialty,
    });
    setDoctorSortOption('fit');
    pushNav({
      type: 'doctorsList',
      initialSpecialty: primarySpecialty,
    });
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] pb-24">
      <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-3 flex items-center gap-3">
        <button
          type="button"
          onClick={handleBack}
          aria-label="Back"
          className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/10 flex items-center justify-center text-[#0B2B33] shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="doc-title text-[#0B2B33]">
          {docCopy.reportConsultTitle || 'Discuss a report'}
        </h1>
      </header>

      <DoctorPageShell
        skeletonMode="list"
        language={language}
        empty={
          reports.length === 0
            ? {
                slot: 'start_report',
                title: docCopy.reportNoReportsTitle || 'No reports added yet',
                subtitle:
                  docCopy.reportNoReportsSub ||
                  'Upload a lab report or answer 3 quick questions instead.',
                primaryLabel: docCopy.reportUploadCta || 'Upload a report',
                onPrimary: openUploadReport,
                secondaryLabel: docCopy.heroCta || 'Find my doctor',
                onSecondary: () => pushNav({ type: 'doctorMatch' }),
              }
            : undefined
        }
      >
        <div className="px-4 py-5 flex flex-col gap-5">
          {/* SCREEN 1: Pick a report */}
          {!selectedReport && (
            <>
              <div>
                <h2 className="doc-title text-[#0B2B33]">
                  {docCopy.reportPickTitle || 'Pick a report to discuss'}
                </h2>
                <p className="doc-body text-[#5B7480] mt-1">
                  {docCopy.reportPickSub ||
                    'Choose which report you want to review with a doctor.'}
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {reports.map((report) => (
                  <button
                    key={report.id}
                    type="button"
                    onClick={() => setSelectedReportId(report.id)}
                    className="w-full min-h-[76px] p-4 rounded-[20px] bg-white doc-card-surface flex items-center justify-between gap-3 text-left cursor-pointer active:scale-[0.99]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-[14px] bg-[#EAF7F4] flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5 text-[#0F5C6B]" />
                      </div>
                      <div className="min-w-0">
                        <div className="doc-card-title text-[#0B2B33]">
                          {report.title}
                        </div>
                        <div className="doc-small text-[#5B7480] tabular-nums mt-0.5">
                          {report.dateFormatted} ·{' '}
                          <span
                            className={
                              report.outOfRangeCount > 0 ? 'text-[#A86A0A] font-semibold' : ''
                            }
                          >
                            {formatValuesCount(report.outOfRangeCount, report.isUploaded)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[#0F5C6B] shrink-0" />
                  </button>
                ))}
              </div>
            </>
          )}

          {/* SCREEN 2: Report summary & doctor to consider */}
          {selectedReport && (
            <>
              <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 shrink-0">
                    <ImageSlot
                      slot="start_report"
                      ratio="1:1"
                      rounded="md"
                      className="w-12 h-12"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="doc-title text-[19px] leading-[24px] text-[#0B2B33]">
                      {selectedReport.title}
                    </h2>
                    <p className="doc-small text-[#5B7480] tabular-nums mt-0.5">
                      {selectedReport.dateFormatted} · {selectedReport.patientName}
                    </p>
                  </div>
                </div>

                {selectedReport.valuesToDiscuss.length > 0 ? (
                  <div className="pt-2 border-t border-[#0B2B33]/[0.06] flex flex-col gap-2">
                    <div className="doc-small font-semibold text-[#5B7480]">
                      {docCopy.reportSummaryHeading || 'Values to discuss'}
                    </div>
                    {selectedReport.valuesToDiscuss.map((val) => (
                      <div
                        key={val.test}
                        className="flex items-center justify-between gap-2 py-1"
                      >
                        <span className="doc-body font-medium text-[#0B2B33]">{val.test}</span>
                        <span className="doc-small font-semibold text-[#A86A0A] tabular-nums">
                          {val.value} {val.unit} ({val.status})
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="doc-body text-[#5B7480] pt-2 border-t border-[#0B2B33]/[0.06]">
                    {formatValuesCount(
                      selectedReport.outOfRangeCount,
                      selectedReport.isUploaded
                    )}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() =>
                    pushNav({ type: 'recordDetail', recordId: selectedReport.id })
                  }
                  className="min-h-[44px] self-start px-3 -ml-3 rounded-full text-[13px] font-semibold text-[#0F5C6B] inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>{docCopy.reportViewStoryLink || 'View in Report Story'}</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              </section>

              <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
                <span className="doc-small font-semibold text-[#0F5C6B]">
                  {docCopy.reportConsiderLabel || 'A type of doctor to consider'}
                </span>
                <p className="doc-body text-[#0B2B33]">
                  {language === 'hi'
                    ? selectedReport.hint.labelHi
                    : selectedReport.hint.labelEn}
                </p>
                <p className="doc-small text-[#788F99]">
                  {docCopy.matchNotDiagnosisNote ||
                    'This suggests a type of doctor. It is not a diagnosis.'}
                </p>

                <button
                  type="button"
                  onClick={() => handleSeeDoctorsForReport(selectedReport)}
                  className="w-full min-h-[48px] rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[14px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.99]"
                >
                  <span>{docCopy.reportSeeDoctorsCta || 'See doctors'}</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              </section>
            </>
          )}
        </div>
      </DoctorPageShell>
    </div>
  );
};

export default DoctorReportConsultPage;
