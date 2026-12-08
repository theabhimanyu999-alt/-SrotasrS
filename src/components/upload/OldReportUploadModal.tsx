import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  FileText,
  Upload,
  Calendar,
  User,
  ShieldCheck,
  CheckCircle2,
  Check,
  ArrowRight,
} from 'lucide-react';
import { useApp, UploadedRecord } from '../../state/AppContext';
import { UploadProgress } from '../loading/UploadProgress';
import { formatDemoLabel } from '../../config/demo';
import { formatUiDate } from '../../utils/formatters';

interface OldReportUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

export const OldReportUploadModal: React.FC<OldReportUploadModalProps> = ({
  isOpen,
  onClose,
  onSaved,
}) => {
  const { user, familyMembers, activePatient, addUploadedRecord, strings } = useApp();

  const [title, setTitle] = useState('');
  const [reportDate, setReportDate] = useState('2025-10-15');
  const [selectedPatient, setSelectedPatient] = useState(activePatient || user.name);
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: string } | null>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSaved, setIsSaved] = useState(false);

  const uploadIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setReportDate(new Date().toISOString().split('T')[0]);
      setSelectedPatient(activePatient || user.name);
      setSelectedFile(null);
      setIsUploading(false);
      setUploadProgress(0);
      setIsSaved(false);
    }
  }, [isOpen, activePatient, user.name]);

  if (!isOpen) return null;

  const handlePickSampleFile = () => {
    setSelectedFile({
      name: `Past_Lab_Report_${Date.now().toString().slice(-4)}.pdf`,
      size: '1.8 MB',
    });
  };

  const handleSubmit = () => {
    if (!selectedFile || !title.trim()) return;

    setIsUploading(true);
    setUploadProgress(10);

    let progress = 10;
    uploadIntervalRef.current = setInterval(() => {
      progress += 20;
      if (progress >= 100) {
        if (uploadIntervalRef.current) clearInterval(uploadIntervalRef.current);
        setUploadProgress(100);
        setTimeout(() => {
          setIsUploading(false);
          setIsSaved(true);

          const newRecord: UploadedRecord = {
            id: `UR-${Date.now().toString().slice(-4)}`,
            title: title.trim(),
            date: formatUiDate(reportDate),
            patientName: selectedPatient,
            fileName: selectedFile.name,
            fileSize: selectedFile.size,
            uploadedAt: 'Uploaded by you',
            source: 'PDF Report',
          };
          addUploadedRecord(newRecord);
          if (onSaved) onSaved();
        }, 500);
      } else {
        setUploadProgress(progress);
      }
    }, 180);
  };

  const handleCancelUpload = () => {
    if (uploadIntervalRef.current) clearInterval(uploadIntervalRef.current);
    setIsUploading(false);
    setUploadProgress(0);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs select-none">
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
        className="w-full max-w-[430px] bg-[#F4FAFA] rounded-t-[28px] max-h-[90vh] flex flex-col shadow-2xl overflow-hidden font-sans border-t border-[#0C6478]/15"
      >
        {/* Header */}
        <div className="bg-white px-5 py-4 border-b border-[#0C6478]/10 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-[17px] font-extrabold text-[#213A58] font-heading">
              {strings.upload?.uploadOldReportTitle || 'Upload an old report'}
            </h2>
            <span className="text-[11px] text-[#5B7186] font-medium">
              {strings.upload?.uploadOldReportDesc ||
                'Keep past lab records stored securely with your health file'}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center transition-colors"
            aria-label={strings.common?.close || 'Close'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
          {isSaved ? (
            <div className="p-6 bg-white rounded-[24px] border border-[#0C6478]/15 text-center flex flex-col items-center gap-3.5 shadow-sm">
              <div className="w-16 h-16 rounded-full bg-[#EAF6F6] text-[#1E9E6A] flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div>
                <h3 className="text-[18px] font-extrabold text-[#213A58] font-heading">
                  {strings.upload?.reportSavedSuccess || 'Report stored in your records'}
                </h3>
                <p className="text-[12px] text-[#5B7186] mt-1">
                  {strings.upload?.noAutoReading ||
                    'Stored for doctor review. No automatic reading of values.'}
                </p>
              </div>

              <div className="w-full p-3.5 bg-[#F4FAFA] rounded-2xl text-left text-[12px] flex flex-col gap-1.5 border border-gray-100">
                <div className="flex justify-between">
                  <span className="text-[#5B7186]">Title:</span>
                  <strong className="text-[#213A58]">{title}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5B7186]">Patient:</span>
                  <strong className="text-[#213A58]">{selectedPatient}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5B7186]">Report Date:</span>
                  <span className="text-[#0C6478] font-semibold">{formatUiDate(reportDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5B7186]">Status:</span>
                  <span className="font-bold text-[#1E9E6A]">Uploaded by you</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full h-[46px] rounded-full bg-[#0C6478] text-white font-bold text-[13px] shadow-sm hover:bg-[#0C6478]/90 transition-all mt-2"
              >
                {strings.upload?.done || 'Done'}
              </button>
            </div>
          ) : isUploading ? (
            <div className="flex flex-col gap-3 py-4">
              <div className="text-center pb-2">
                <h3 className="text-[16px] font-bold text-[#213A58]">
                  {strings.upload?.step4Title || 'Uploading document...'}
                </h3>
              </div>
              <UploadProgress
                fileName={selectedFile?.name || 'Report.pdf'}
                fileSize={selectedFile?.size || '1.8 MB'}
                progress={uploadProgress}
                onCancel={handleCancelUpload}
              />
            </div>
          ) : (
            <>
              {/* Pick file */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-bold text-[#213A58]">
                  {strings.upload?.selectReportFile || 'Select report PDF or photo'}
                </label>

                {selectedFile ? (
                  <div className="p-3.5 bg-white rounded-2xl border border-[#0C6478]/20 flex items-center justify-between gap-3 shadow-2xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-[13px] font-bold text-[#213A58] truncate">
                          {selectedFile.name}
                        </h4>
                        <span className="text-[11px] text-[#5B7186]">
                          {selectedFile.size}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedFile(null)}
                      className="p-1 rounded-full text-gray-400 hover:text-red-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handlePickSampleFile}
                    className="p-5 rounded-2xl bg-white border-2 border-dashed border-[#0C6478]/30 hover:border-[#0C6478] flex flex-col items-center justify-center gap-2 text-center transition-all cursor-pointer active:scale-[0.99]"
                  >
                    <Upload className="w-6 h-6 text-[#0C6478]" />
                    <span className="text-[13px] font-bold text-[#213A58]">
                      Tap to choose PDF or photo
                    </span>
                    <span className="text-[11px] text-[#5B7186]">
                      {formatDemoLabel('Supports PDF, PNG, JPG (Demo)')}
                    </span>
                  </button>
                )}
              </div>

              {/* Title input */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-bold text-[#213A58]">
                  {strings.upload?.reportTitleLabel || 'Report title'}
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    strings.upload?.reportTitlePlaceholder || 'e.g. Annual Blood Profile 2025'
                  }
                  className="w-full h-11 px-3.5 bg-white rounded-xl border border-gray-200 text-[13px] text-[#213A58] focus:border-[#0C6478] focus:outline-hidden transition-all"
                />
              </div>

              {/* Date input */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-bold text-[#213A58]">
                  {strings.upload?.reportDateLabel || 'Report date'}
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={reportDate}
                    onChange={(e) => setReportDate(e.target.value)}
                    className="w-full h-11 px-3.5 bg-white rounded-xl border border-gray-200 text-[13px] text-[#213A58] focus:border-[#0C6478] focus:outline-hidden transition-all"
                  />
                </div>
              </div>

              {/* Patient selection */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-bold text-[#213A58]">
                  {strings.upload?.patientLabel || 'Select patient'}
                </label>
                <div className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedPatient(user.name)}
                    className={`p-2.5 rounded-xl border flex items-center justify-between text-left transition-all ${
                      selectedPatient === user.name
                        ? 'border-[#0C6478] bg-[#EAF6F6]'
                        : 'border-gray-200 bg-white'
                    }`}
                  >
                    <span className="text-[13px] font-bold text-[#213A58]">
                      {user.name} (Self)
                    </span>
                    {selectedPatient === user.name && <Check className="w-4 h-4 text-[#0C6478]" />}
                  </button>

                  {familyMembers.map((member) => (
                    <button
                      key={member.name}
                      type="button"
                      onClick={() => setSelectedPatient(member.name)}
                      className={`p-2.5 rounded-xl border flex items-center justify-between text-left transition-all ${
                        selectedPatient === member.name
                          ? 'border-[#0C6478] bg-[#EAF6F6]'
                          : 'border-gray-200 bg-white'
                      }`}
                    >
                      <span className="text-[13px] font-bold text-[#213A58]">
                        {member.name} ({member.relation})
                      </span>
                      {selectedPatient === member.name && (
                        <Check className="w-4 h-4 text-[#0C6478]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* No auto reading notice */}
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/60 text-[11px] text-amber-900 leading-normal">
                {strings.upload?.noAutoReading ||
                  'Stored for doctor review. No automatic reading of values.'}
              </div>
            </>
          )}

          {/* Privacy Note on Every Screen (Requirement 6) */}
          <div className="mt-auto pt-3 border-t border-gray-100 flex items-start gap-2.5 text-[11px] text-[#5B7186] bg-white p-3 rounded-2xl border border-[#0C6478]/10 shadow-2xs">
            <ShieldCheck className="w-4 h-4 text-[#1E9E6A] shrink-0 mt-0.5" />
            <span className="leading-normal">
              {strings.upload?.privacyNote ||
                'Your files are visible only to you and the team reviewing them. You can delete them any time.'}
            </span>
          </div>
        </div>

        {/* Footer */}
        {!isSaved && !isUploading && (
          <div className="bg-white p-4 border-t border-[#0C6478]/10 flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="h-[46px] px-5 rounded-full bg-gray-100 hover:bg-gray-200 text-[#213A58] font-bold text-[13px] transition-all"
            >
              {strings.upload?.cancel || 'Cancel'}
            </button>

            <button
              type="button"
              disabled={!selectedFile || !title.trim()}
              onClick={handleSubmit}
              className={`flex-1 h-[46px] rounded-full font-bold text-[13px] flex items-center justify-center gap-1.5 transition-all shadow-sm ${
                selectedFile && title.trim()
                  ? 'bg-[#0C6478] hover:bg-[#0C6478]/90 text-white'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              <span>{strings.upload?.submitReport || 'Save report'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default OldReportUploadModal;
