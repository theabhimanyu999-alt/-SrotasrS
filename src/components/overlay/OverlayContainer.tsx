import React, { useEffect } from 'react';
import { useOverlay } from '../../state/OverlayContext';
import { useLanguage } from '../../context/LanguageContext';
import { useApp } from '../../state/AppContext';

import NotificationPrimingSheet from './NotificationPrimingSheet';
import FastingConflictSheet from './FastingConflictSheet';
import RemoveFromCartDialog from './RemoveFromCartDialog';
import Toast from './Toast';
import Banner from './Banner';

const PASSIVE_FLOW_BLOCKED_TYPES = new Set([
  'notificationPriming',
  'collectorArrivingBanner',
  'reportReadyBanner',
]);

export const OverlayContainer: React.FC = () => {
  const { activeOverlay, dismissActive } = useOverlay();
  const { flowContext } = useApp();
  const { t } = useLanguage();

  useEffect(() => {
    if (flowContext && activeOverlay && PASSIVE_FLOW_BLOCKED_TYPES.has(activeOverlay.componentType)) {
      dismissActive();
    }
  }, [flowContext, activeOverlay, dismissActive]);

  if (!activeOverlay) return null;
  if (flowContext && PASSIVE_FLOW_BLOCKED_TYPES.has(activeOverlay.componentType)) {
    return null;
  }

  switch (activeOverlay.componentType) {
    case 'notificationPriming':
      return (
        <NotificationPrimingSheet
          isOpen={true}
          onClose={dismissActive}
          {...activeOverlay.props}
        />
      );

    case 'addToCartToast': {
      const name = activeOverlay.props?.name || 'Item';
      const template = t('overlays.addToCartToast.itemAdded') || '{name} added to cart';
      const message = template.replace('{name}', name);
      return (
        <Toast
          isOpen={true}
          onClose={dismissActive}
          message={message}
          actionLabel={
            activeOverlay.props?.onUndo
              ? t('overlays.addToCartToast.undo') || 'Undo'
              : undefined
          }
          onAction={activeOverlay.props?.onUndo}
          duration={activeOverlay.autoDismissDuration || 3000}
        />
      );
    }

    case 'compareLimitToast':
      return (
        <Toast
          isOpen={true}
          onClose={dismissActive}
          message={
            t('overlays.compareLimitToast.text') || 'Replaced the oldest comparison'
          }
          duration={3000}
        />
      );

    case 'fastingConflict':
      return (
        <FastingConflictSheet
          isOpen={true}
          onClose={dismissActive}
          tests={activeOverlay.props?.tests}
          onPickMorning={activeOverlay.props?.onPickMorning}
          onKeepSlot={activeOverlay.props?.onKeepSlot}
        />
      );

    case 'collectorArrivingBanner':
      return (
        <div className="fixed top-4 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
          <div className="w-full max-w-[400px] pointer-events-auto">
            <Banner
              isOpen={true}
              variant="teal"
              title={
                t('overlays.collectorArrivingBanner.title') || 'Phlebotomist arriving'
              }
              message={
                t('overlays.collectorArrivingBanner.message') ||
                'Imran is arriving at your doorstep. Verification OTP: 4829'
              }
              onClose={dismissActive}
            />
          </div>
        </div>
      );

    case 'reportReadyBanner':
      return (
        <div className="fixed top-4 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
          <div className="w-full max-w-[400px] pointer-events-auto">
            <Banner
              isOpen={true}
              variant="blue"
              title={t('overlays.reportReadyBanner.title') || 'Report Ready'}
              message={
                t('overlays.reportReadyBanner.message') ||
                'Your Report Story is ready to view'
              }
              actionLabel={t('overlays.reportReadyBanner.view') || 'View Report'}
              onAction={() => {
                if (activeOverlay.props?.onView) {
                  activeOverlay.props.onView();
                }
                dismissActive();
              }}
              onClose={dismissActive}
            />
          </div>
        </div>
      );

    case 'removeMultiPatient':
      return (
        <RemoveFromCartDialog
          testName={activeOverlay.props?.testName}
          patientName={activeOverlay.props?.patientName}
          onConfirmRemove={activeOverlay.props?.onConfirmRemove}
        />
      );

    default:
      return null;
  }
};

export default OverlayContainer;
