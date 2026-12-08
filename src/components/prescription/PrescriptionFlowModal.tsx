import React, { useEffect, useState, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useApp, PrescriptionRequest } from '../../state/AppContext';
import dataService from '../../data/dataService';
import prescriptionConfig from '../../config/prescription';
import {
  buildMatchedRowsFromClinicVisit,
  formatBytesReadable,
  matchExtractedLinesToCatalogue,
  PrescriptionMatchResult,
  VisionAnalysisResponse,
} from '../../utils/prescriptionMatcher';
import S0EntrySheet from './S0EntrySheet';
import S1ScannerScreen from './S1ScannerScreen';
import S2ReviewPagesScreen from './S2ReviewPagesScreen';
import S3ReadingScreen from './S3ReadingScreen';
import S4TestsFoundScreen from './S4TestsFoundScreen';
import S5ScheduleScreen from './S5ScheduleScreen';
import S6ReviewPayScreen from './S6ReviewPayScreen';
import S7ConfirmationScreen from './S7ConfirmationScreen';
import S8AdvisorScreen from './S8AdvisorScreen';
import type { RxFlowStep, RxPageDraft, RxWorkingSession } from './types';

interface PrescriptionFlowModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToJourneys: () => void;
  asPage?: boolean;
}

export const PrescriptionFlowModal: React.FC<PrescriptionFlowModalProps> = ({
  isOpen,
  onClose,
  asPage = false,
}) => {
  const {
    user,
    activePatient,
    savedAddresses,
    prescriptionRequests,
    upsertPrescriptionRequest,
    rxOfflineDraft,
    clearOfflineRxDraft,
    uploadPrescriptionPrefill,
    addOrder,
    pushNav,
    setActiveTab,
    language,
    setHasAcceptedRxConsent,
  } = useApp();

  const [step, setStep] = useState<RxFlowStep>('s0');
  const [session, setSession] = useState<RxWorkingSession>(() => ({
    rxId: `RX-${Math.floor(1000 + Math.random() * 9000)}`,
    pages: [],
    notes: '',
    patientName: activePatient || user.name,
    guardianName: '',
    selectedAddressId: savedAddresses.find((a) => a.isDefault)?.id || savedAddresses[0]?.id || '',
    selectedDateIndex: 0,
    selectedSlot: '07:00-08:00',
    useWallet: false,
    paymentMethod: 'upi',
    doctorName: '',
    clinicName: '',
    prescribedDate: '',
    detectedPatientName: '',
    visionResult: null,
    matchedRows: [],
    unavailableRows: [],
    needsTeamLines: [],
    switchedPackage: null,
    dismissedSmartSaving: false,
    confirmedOrderId: null,
    confirmedPartnerCallback: false,
  }));

  // Reset or hydrate session whenever modal opens with specific entry context
  useEffect(() => {
    if (!isOpen) return;

    const defaultAddrId =
      savedAddresses.find((a) => a.isDefault)?.id || savedAddresses[0]?.id || '';
    const defaultPatient = uploadPrescriptionPrefill?.patientName || activePatient || user.name;

    // 1. Entry from Clinic Visit ("Use this prescription") -> straight into S4
    if (uploadPrescriptionPrefill?.clinicVisit) {
      const cv = uploadPrescriptionPrefill.clinicVisit;
      const resolved = buildMatchedRowsFromClinicVisit(cv.tests || []);
      const newRxId = `RX-${Math.floor(1000 + Math.random() * 9000)}`;
      setSession({
        rxId: newRxId,
        pages: [],
        notes: uploadPrescriptionPrefill.notes || '',
        patientName: cv.patientName || defaultPatient,
        guardianName: '',
        selectedAddressId: defaultAddrId,
        selectedDateIndex: 0,
        selectedSlot: '07:00-08:00',
        useWallet: false,
        paymentMethod: 'upi',
        doctorName: cv.doctorName,
        clinicName: '',
        prescribedDate: cv.date,
        detectedPatientName: cv.patientName || defaultPatient,
        visionResult: null,
        matchedRows: resolved.rows,
        unavailableRows: resolved.unavailable,
        needsTeamLines: resolved.needsTeam,
        switchedPackage: null,
        dismissedSmartSaving: false,
        confirmedOrderId: null,
        confirmedPartnerCallback: false,
      });
      setStep('s4');
      return;
    }

    // 2. Resume existing prescription request into S4 (or advisor)
    if (uploadPrescriptionPrefill?.resumeRxId) {
      const existing = prescriptionRequests.find(
        (r) => r.id === uploadPrescriptionPrefill.resumeRxId
      );
      if (existing) {
        const liveTestsMap = new Map(dataService.getLiveTests().map((t) => [t.id, t]));
        const restoredRows = (existing.matchedItems || [])
          .filter((it) => it.type === 'test' && liveTestsMap.has(it.id))
          .map((it, i) => ({
            rowId: `resume-${i}-${it.id}`,
            writtenText: it.writtenText || '',
            status: (it.confidence === 'check_this' ? 'check_this' : 'matched') as
              | 'matched'
              | 'check_this',
            selectedTest: liveTestsMap.get(it.id)!,
          }));

        setSession({
          rxId: existing.id,
          pages: existing.thumbnails.map((th, i) => ({
            id: th.id || `pg-${i}`,
            name: th.name,
            source: th.source,
            originalDataUrl: th.previewUrl || '',
            processedDataUrl: th.previewUrl || '',
            mimeType: th.mimeType || (th.source === 'pdf' ? 'application/pdf' : 'image/jpeg'),
            sizeBytes: 1024 * 500,
            clarity: th.clarity || 'good',
            rotationDeg: th.rotationDeg || 0,
            documentMode: Boolean(th.documentMode),
            crop: { top: 0, right: 0, bottom: 0, left: 0 },
          })),
          notes: existing.notes || '',
          patientName: existing.patientName || defaultPatient,
          guardianName: '',
          selectedAddressId: defaultAddrId,
          selectedDateIndex: 0,
          selectedSlot: '07:00-08:00',
          useWallet: false,
          paymentMethod: 'upi',
          doctorName: existing.prescribedBy || '',
          clinicName: '',
          prescribedDate: existing.prescribedDate || '',
          detectedPatientName: existing.patientName || '',
          visionResult: null,
          matchedRows: restoredRows,
          unavailableRows: [],
          needsTeamLines: existing.unmatchedLines || [],
          switchedPackage: null,
          dismissedSmartSaving: false,
          confirmedOrderId: null,
          confirmedPartnerCallback: false,
        });
        setStep(uploadPrescriptionPrefill.initialStep === 'advisor' ? 's8' : 's4');
        return;
      }
    }

    // 3. Direct camera shortcut from Search Bar camera icon
    const targetRxId =
      uploadPrescriptionPrefill?.replaceRxId || `RX-${Math.floor(1000 + Math.random() * 9000)}`;

    setSession({
      rxId: targetRxId,
      pages: [],
      notes: uploadPrescriptionPrefill?.notes || '',
      patientName: defaultPatient,
      guardianName: '',
      selectedAddressId: defaultAddrId,
      selectedDateIndex: 0,
      selectedSlot: '07:00-08:00',
      useWallet: false,
      paymentMethod: 'upi',
      doctorName: '',
      clinicName: '',
      prescribedDate: '',
      detectedPatientName: '',
      visionResult: null,
      matchedRows: [],
      unavailableRows: [],
      needsTeamLines: [],
      switchedPackage: null,
      dismissedSmartSaving: false,
      confirmedOrderId: null,
      confirmedPartnerCallback: false,
    });

    if (uploadPrescriptionPrefill?.initialStep === 'scanner') {
      setHasAcceptedRxConsent(true);
      setStep('s1');
    } else if (uploadPrescriptionPrefill?.initialStep === 'advisor') {
      setStep('s8');
    } else {
      setStep('s0');
    }
  }, [
    isOpen,
    uploadPrescriptionPrefill,
    activePatient,
    user.name,
    savedAddresses,
    prescriptionRequests,
    setHasAcceptedRxConsent,
  ]);

  const toThumbnails = useCallback((pages: RxPageDraft[]) => {
    return pages.map((p) => ({
      id: p.id,
      name: p.name,
      source: p.source,
      size: formatBytesReadable(p.sizeBytes),
      previewUrl: p.processedDataUrl,
      mimeType: p.mimeType,
      clarity: p.clarity,
      documentMode: p.documentMode,
      rotationDeg: p.rotationDeg,
    }));
  }, []);

  const persistAdvisorRx = useCallback(
    (currSession: RxWorkingSession) => {
      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const req: PrescriptionRequest = {
        id: currSession.rxId,
        patientName: currSession.patientName,
        createdAt: 'Just now',
        createdTimestamp: Date.now(),
        status: 'Reviewing',
        trackingStage: 'uploaded',
        thumbnails: toThumbnails(currSession.pages),
        notes: currSession.notes || undefined,
        matchedItems: currSession.matchedRows.map((r) => ({
          id: r.selectedTest.id,
          type: 'test',
          writtenText: r.writtenText,
          confidence: r.status,
        })),
        unmatchedLines: currSession.needsTeamLines,
        prescribedBy: currSession.doctorName || undefined,
        prescribedDate: currSession.prescribedDate || undefined,
        advisorRequested: true,
        advisorEtaText: `within ${prescriptionConfig.advisorCallbackMinutes} minutes, ${prescriptionConfig.advisorHours}`,
        consentAccepted: true,
        statusTimes: {
          received: nowTime,
          reviewing: nowTime,
        },
      };
      upsertPrescriptionRequest(req);
    },
    [toThumbnails, upsertPrescriptionRequest]
  );

  const handleOpenRecentRx = (rx: PrescriptionRequest) => {
    const liveTestsMap = new Map(dataService.getLiveTests().map((t) => [t.id, t]));
    const rows = (rx.matchedItems || [])
      .filter((it) => it.type === 'test' && liveTestsMap.has(it.id))
      .map((it, idx) => ({
        rowId: `recent-${idx}-${it.id}`,
        writtenText: it.writtenText || '',
        status: 'matched' as const,
        selectedTest: liveTestsMap.get(it.id)!,
      }));

    setSession((prev) => ({
      ...prev,
      rxId: rx.id,
      patientName: rx.patientName || prev.patientName,
      doctorName: rx.prescribedBy || '',
      prescribedDate: rx.prescribedDate || '',
      detectedPatientName: rx.patientName || '',
      matchedRows: rows,
      needsTeamLines: rx.unmatchedLines || [],
    }));
    setStep('s4');
  };

  const handleResumeOfflineDraft = () => {
    if (!rxOfflineDraft) return;
    const restoredPages: RxPageDraft[] = rxOfflineDraft.pages.map((p, idx) => ({
      id: p.id || `draft-pg-${idx}`,
      name: p.name,
      source: p.source,
      originalDataUrl: p.previewUrl || '',
      processedDataUrl: p.previewUrl || '',
      mimeType: p.mimeType || 'image/jpeg',
      sizeBytes: 1024 * 600,
      clarity: p.clarity || 'good',
      rotationDeg: p.rotationDeg || 0,
      documentMode: Boolean(p.documentMode),
      crop: { top: 0, right: 0, bottom: 0, left: 0 },
    }));
    setSession((prev) => ({
      ...prev,
      pages: restoredPages,
      patientName: rxOfflineDraft.patientName || prev.patientName,
      notes: rxOfflineDraft.notes || '',
    }));
    clearOfflineRxDraft();
    setStep('s3');
  };

  const handleReadingSuccess = useCallback(
    (vision: VisionAnalysisResponse, matched: PrescriptionMatchResult) => {
      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setSession((prev) => {
        const next: RxWorkingSession = {
          ...prev,
          visionResult: vision,
          doctorName: vision.doctorName || prev.doctorName,
          clinicName: vision.clinicName || prev.clinicName,
          prescribedDate: vision.prescribedDateIso || prev.prescribedDate,
          detectedPatientName: vision.patientName || prev.detectedPatientName,
          matchedRows: matched.rows,
          unavailableRows: matched.unavailable,
          needsTeamLines: matched.needsTeam,
          switchedPackage: null,
          dismissedSmartSaving: false,
        };

        upsertPrescriptionRequest({
          id: next.rxId,
          patientName: next.patientName,
          createdAt: 'Just now',
          createdTimestamp: Date.now(),
          status: 'Tests found',
          trackingStage: 'reviewed',
          thumbnails: toThumbnails(next.pages),
          notes: next.notes || undefined,
          matchedItems: next.matchedRows.map((r) => ({
            id: r.selectedTest.id,
            type: 'test',
            writtenText: r.writtenText,
            confidence: r.status,
          })),
          unavailableLines: next.unavailableRows.map((u) => ({
            writtenText: u.writtenText,
            nearestTestId: u.nearestTest?.id,
          })),
          unmatchedLines: next.needsTeamLines,
          prescribedBy: next.doctorName || undefined,
          prescribedDate: next.prescribedDate || undefined,
          consentAccepted: true,
          statusTimes: {
            received: nowTime,
            reviewing: nowTime,
            testsFound: nowTime,
          },
        });

        return next;
      });
      setStep('s4');
    },
    [toThumbnails, upsertPrescriptionRequest]
  );

  const handleFallbackAdvisor = useCallback(
    (reason: 'timeout' | 'unreadable' | 'error' | 'user_requested') => {
      setSession((prev) => {
        const next = { ...prev, advisorReason: reason };
        persistAdvisorRx(next);
        return next;
      });
      setStep('s8');
    },
    [persistAdvisorRx]
  );

  const handleConfirmBooking = (
    finalPayable: number,
    collectionFee: number,
    partnerOnly: boolean
  ) => {
    const newOrderId = `ORD-${Math.floor(2000 + Math.random() * 7999)}`;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const addrObj =
      savedAddresses.find((a) => a.id === session.selectedAddressId) || savedAddresses[0];
    const fullAddress = addrObj
      ? `${addrObj.addressLine}, ${addrObj.locality} ${addrObj.pincode}`
      : 'New Delhi 110016';

    const itemsList = session.switchedPackage
      ? [session.switchedPackage.name]
      : session.matchedRows.map((r) => r.selectedTest.name);

    const matchedItemsPayload = session.switchedPackage
      ? [{ id: session.switchedPackage.id, type: 'package' as const }]
      : session.matchedRows.map((r) => ({
          id: r.selectedTest.id,
          type: 'test' as const,
          writtenText: r.writtenText,
          confidence: r.status,
        }));

    upsertPrescriptionRequest({
      id: session.rxId,
      patientName: session.patientName,
      createdAt: 'Just now',
      createdTimestamp: Date.now(),
      status: 'Booked',
      trackingStage: 'slot_booked',
      thumbnails: toThumbnails(session.pages),
      notes: session.notes || undefined,
      matchedItems: matchedItemsPayload,
      unmatchedLines: session.needsTeamLines,
      prescribedBy: session.doctorName || undefined,
      prescribedDate: session.prescribedDate || undefined,
      linkedOrderId: newOrderId,
      partnerCallbackOrder: partnerOnly,
      consentAccepted: true,
      statusTimes: {
        received: nowTime,
        reviewing: nowTime,
        testsFound: nowTime,
        testsConfirmed: nowTime,
        booked: nowTime,
      },
    });

    addOrder({
      id: newOrderId,
      type: partnerOnly ? 'Partner callback' : 'Home collection',
      collectionMode: partnerOnly ? 'lab' : 'home',
      collectionFee,
      subtotal: session.switchedPackage
        ? session.switchedPackage.price
        : session.matchedRows.reduce((s, r) => s + r.selectedTest.price, 0),
      total: finalPayable,
      address: fullAddress,
      date: new Date().toISOString().split('T')[0],
      slot: partnerOnly ? 'Callback within 30m' : session.selectedSlot,
      patient: session.patientName,
      items: itemsList,
      prescriptionId: session.rxId,
      status: partnerOnly ? 'Booked' : 'Collector assigned',
      timeline: ['Booked', 'Tests confirmed'],
    });

    setSession((prev) => ({
      ...prev,
      confirmedOrderId: newOrderId,
      confirmedPartnerCallback: partnerOnly,
    }));
    setStep('s7');
  };

  const handleSimulateAdvisorPushToS4 = () => {
    const resolved = matchExtractedLinesToCatalogue([
      { rawText: 'Complete Blood Count', confidence: 'high', possibleShorthand: 'CBC' },
      { rawText: 'HbA1c', confidence: 'high', possibleShorthand: 'HbA1c' },
      { rawText: 'Total IgE', confidence: 'high', possibleShorthand: 'Total IgE' },
    ]);
    setSession((prev) => ({
      ...prev,
      doctorName: prev.doctorName || 'Care Advisor Review',
      matchedRows: resolved.rows,
      unavailableRows: resolved.unavailable,
      needsTeamLines: [],
    }));
    setStep('s4');
  };

  if (!isOpen && !asPage) return null;

  const activeTests = session.matchedRows.map((r) => r.selectedTest);

  return (
    <AnimatePresence>
      {step === 's0' && (
        <S0EntrySheet
          asPage={asPage}
          onClose={onClose}
          onStartScanner={() => setStep('s1')}
          onFilesReady={(pages) => {
            setSession((prev) => ({ ...prev, pages }));
            setStep('s2');
          }}
          onOpenRecentRx={handleOpenRecentRx}
          onGoAdvisor={() => handleFallbackAdvisor('user_requested')}
          onResumeOfflineDraft={handleResumeOfflineDraft}
        />
      )}

      {step === 's1' && (
        <S1ScannerScreen
          existingCount={session.pages.length}
          onBack={() => setStep(session.pages.length > 0 ? 's2' : 's0')}
          onCapturedPages={(added) => {
            setSession((prev) => ({
              ...prev,
              pages: [...prev.pages, ...added].slice(0, prescriptionConfig.maxPages),
            }));
            setStep('s2');
          }}
        />
      )}

      {step === 's2' && (
        <S2ReviewPagesScreen
          pages={session.pages}
          notes={session.notes}
          onUpdatePages={(pages) => setSession((prev) => ({ ...prev, pages }))}
          onUpdateNotes={(notes) => setSession((prev) => ({ ...prev, notes }))}
          onBack={() => setStep('s0')}
          onOpenScanner={() => setStep('s1')}
          onContinue={() => setStep('s3')}
          onDraftSavedOffline={() => {
            onClose();
          }}
        />
      )}

      {step === 's3' && (
        <S3ReadingScreen
          pages={session.pages}
          onCancel={() => setStep('s2')}
          onRetakeCamera={() => setStep('s1')}
          onChooseFileAgain={() => setStep('s0')}
          onReadingSuccess={handleReadingSuccess}
          onFallbackAdvisor={handleFallbackAdvisor}
        />
      )}

      {step === 's4' && (
        <S4TestsFoundScreen
          doctorName={session.doctorName}
          prescribedDate={session.prescribedDate}
          detectedPatientName={session.detectedPatientName}
          selectedMemberName={session.patientName}
          rows={session.matchedRows}
          unavailableRows={session.unavailableRows}
          needsTeamLines={session.needsTeamLines}
          switchedPackage={session.switchedPackage}
          dismissedSmartSaving={session.dismissedSmartSaving}
          onUpdateRows={(matchedRows) => setSession((prev) => ({ ...prev, matchedRows }))}
          onSwitchToPackage={(switchedPackage) =>
            setSession((prev) => ({ ...prev, switchedPackage }))
          }
          onDismissSmartSaving={() =>
            setSession((prev) => ({ ...prev, dismissedSmartSaving: true }))
          }
          onSelectMemberName={(patientName) =>
            setSession((prev) => ({ ...prev, patientName }))
          }
          onBack={() => setStep(session.pages.length > 0 ? 's2' : 's0')}
          onAskAdvisor={() => handleFallbackAdvisor('user_requested')}
          onContinue={() => setStep('s5')}
        />
      )}

      {step === 's5' && (
        <S5ScheduleScreen
          selectedTests={activeTests}
          switchedPackage={session.switchedPackage}
          patientName={session.patientName}
          guardianName={session.guardianName}
          selectedAddressId={session.selectedAddressId}
          selectedDateIndex={session.selectedDateIndex}
          selectedSlot={session.selectedSlot}
          onSelectPatient={(patientName) => setSession((prev) => ({ ...prev, patientName }))}
          onChangeGuardianName={(guardianName) =>
            setSession((prev) => ({ ...prev, guardianName }))
          }
          onSelectAddress={(selectedAddressId) =>
            setSession((prev) => ({ ...prev, selectedAddressId }))
          }
          onSelectDateIndex={(selectedDateIndex) =>
            setSession((prev) => ({ ...prev, selectedDateIndex }))
          }
          onSelectSlot={(selectedSlot) => setSession((prev) => ({ ...prev, selectedSlot }))}
          onBack={() => setStep('s4')}
          onContinue={() => setStep('s6')}
        />
      )}

      {step === 's6' && (
        <S6ReviewPayScreen
          selectedTests={activeTests}
          switchedPackage={session.switchedPackage}
          patientName={session.patientName}
          slotLabel={session.selectedSlot}
          useWallet={session.useWallet}
          paymentMethod={session.paymentMethod}
          onToggleWallet={(useWallet) => setSession((prev) => ({ ...prev, useWallet }))}
          onSelectPaymentMethod={(paymentMethod) =>
            setSession((prev) => ({ ...prev, paymentMethod }))
          }
          onBack={() => setStep('s5')}
          onConfirmBooking={handleConfirmBooking}
        />
      )}

      {step === 's7' && session.confirmedOrderId && (
        <S7ConfirmationScreen
          orderId={session.confirmedOrderId}
          rxId={session.rxId}
          slotLabel={session.selectedSlot}
          isPartnerCallback={session.confirmedPartnerCallback}
          onTrackProgress={() => {
            onClose();
            setActiveTab('myHealth');
            pushNav({ type: 'prescriptionStatus', recordId: session.rxId });
          }}
          onDone={() => {
            onClose();
            setActiveTab('home');
          }}
        />
      )}

      {step === 's8' && (
        <S8AdvisorScreen
          rxId={session.rxId}
          reason={session.advisorReason}
          onBack={() => setStep(session.matchedRows.length > 0 ? 's4' : 's0')}
          onTrackInRecords={() => {
            onClose();
            setActiveTab('myHealth');
            pushNav({ type: 'prescriptionStatus', recordId: session.rxId });
          }}
          onSimulateAdvisorReturnToS4={handleSimulateAdvisorPushToS4}
        />
      )}
    </AnimatePresence>
  );
};

export default PrescriptionFlowModal;
