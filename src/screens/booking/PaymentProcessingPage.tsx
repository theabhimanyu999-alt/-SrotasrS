import React, { useEffect, useMemo } from 'react';
import { useApp } from '../../state/AppContext';
import dataService from '../../data/dataService';
import { getCollectionCharge } from '../../config/policy';
import { formatUiDate } from '../../utils/formatters';
import { PaymentProcessing } from '../../components/loading/PaymentProcessing';

export interface PaymentProcessingPageProps {
  amount: number;
}

export const PaymentProcessingPage: React.FC<PaymentProcessingPageProps> = ({ amount }) => {
  const {
    cart,
    cartTotal,
    couponDiscount,
    collectionMode,
    savedAddresses,
    bookingDraft,
    updateBookingDraft,
    activePatient,
    user,
    attachedPrescriptionId,
    addOrder,
    clearCart,
    flowContext,
    clearFlowContext,
    pushNav,
  } = useApp();

  const centres = useMemo(() => dataService.getCollectionCentres(), []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const labOnlyItem = cart.find((it) => it.homeCollection === false);
      const effectiveMode = labOnlyItem ? 'lab' : collectionMode;
      const charge = getCollectionCharge({
        mode: effectiveMode,
        orderValue: cartTotal,
        homeAvailable: !labOnlyItem,
      });
      const activeAddress =
        savedAddresses.find((a) => a.id === bookingDraft.selectedAddressId) ||
        savedAddresses[0];
      const chosenCentre =
        centres.find((c) => c.id === bookingDraft.selectedCentreId) || centres[0];

      const newOrderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
      addOrder({
        id: newOrderId,
        type: effectiveMode === 'home' ? 'home_collection' : 'centre_visit',
        collectionMode: effectiveMode,
        collectionFee: charge.fee,
        subtotal: cartTotal,
        total: Math.max(0, amount || cartTotal - couponDiscount + charge.fee),
        selectedCentre: effectiveMode === 'lab' ? chosenCentre?.name : undefined,
        centreAddress: effectiveMode === 'lab' ? chosenCentre?.address : undefined,
        centreHours: effectiveMode === 'lab' ? chosenCentre?.hours : undefined,
        labName: 'City Diagnostics Lab',
        address:
          effectiveMode === 'home' && activeAddress
            ? `${activeAddress.addressLine}, ${activeAddress.locality} ${activeAddress.pincode}`
            : undefined,
        patient: activePatient || user.name,
        items: cart.map((c) => c.name),
        slot: effectiveMode === 'home' ? bookingDraft.selectedSlot : '09:00 AM',
        arrivalWindow: effectiveMode === 'home' ? bookingDraft.selectedSlot : undefined,
        date: formatUiDate(bookingDraft.selectedDateLabel),
        reportExpectedTime: `${formatUiDate(bookingDraft.selectedDateLabel)}, 8:30 PM`,
        otp: '4829',
        prescriptionId: attachedPrescriptionId || undefined,
        exception: 'none',
        status: effectiveMode === 'home' ? 'Collector assigned' : 'Booked',
        timeline: [
          'Booked',
          effectiveMode === 'home' ? 'Collector assigned' : 'Slot confirmed',
          'Sample collected',
          'At the lab',
          'Testing',
          'Report ready',
        ],
        collector:
          effectiveMode === 'home'
            ? { name: 'Imran', phone: '+91 98765 43210' }
            : undefined,
      });

      clearCart();
      if (flowContext?.type === 'cart') clearFlowContext();
      updateBookingDraft({ lastConfirmedOrderId: newOrderId });
      pushNav({ type: 'bookingConfirmedPage', orderId: newOrderId });
    }, 1500);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <PaymentProcessing amount={amount || cartTotal} onComplete={() => {}} />;
};

export default PaymentProcessingPage;
