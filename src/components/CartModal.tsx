import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Trash2,
  Home,
  Building2,
  Clock,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  User,
  FileText,
  Check,
  AlertCircle,
  MapPin,
  Receipt,
  Info,
  HelpCircle,
} from 'lucide-react';
import { useApp, CartItem } from '../state/AppContext';
import dataService from '../data/dataService';
import { formatPrice, formatUiDate } from '../utils/formatters';
import AuroraGraphic from './AuroraGraphic';
import { JaaliPattern } from './texture';
import { useCardTap, stopCardPropagation } from '../utils/cardTapHelper';
import ExploreMore from './ExploreMore';
import { PaymentProcessing } from './loading/PaymentProcessing';
import { useOverlay } from '../state/OverlayContext';
import {
  getCollectionCharge,
  MIN_ORDER_FOR_FREE_HOME_COLLECTION,
  HOME_COLLECTION_FEE,
  COLLECTION_POLICY_TEXT,
  CollectionMode,
} from '../config/policy';
import { PricePromiseCard, HowCollectionWorks } from './showcase';

import { Banner, FreeCollectionNotice } from './ui';

const CartItemRow: React.FC<{
  item: CartItem;
  eligibilityIssue?: string | null;
  onChooseMember?: (item: CartItem) => void;
  onRemove: (item: CartItem) => void;
  onOpenDetail: (item: CartItem) => void;
}> = ({ item, eligibilityIssue, onChooseMember, onRemove, onOpenDetail }) => {
  const { language, activePatient, user } = useApp();
  const cardTap = useCardTap(() => onOpenDetail(item));

  const isCustomBundle = Boolean(item.customTestIds?.length);
  const localizedName = isCustomBundle
    ? item.name
    : item.type === 'package'
    ? dataService.getPackageName(item.id, language)
    : dataService.getTestName(item.id, language);

  const memberName = item.patientName || activePatient || user.name;
  const whoText =
    item.memberLabel && (item.memberCount || 1) > 1
      ? item.patientName
        ? `${item.memberLabel} • ${item.patientName}`
        : item.memberLabel
      : `${language === 'hi' ? 'सदस्य:' : 'For:'} ${memberName}`;

  const localizedReport = dataService.getReportTimeLabel(item.reportHours, language);

  return (
    <div
      {...cardTap}
      role="link"
      tabIndex={0}
      aria-label={language === 'hi' ? `${localizedName} का विवरण खोलें` : `Open details for ${item.name}`}
      className={`bg-white px-3.5 py-3 rounded-[18px] border flex flex-col gap-2 cursor-pointer transition-all duration-150 active:scale-[0.985] select-none min-w-0 ${
        eligibilityIssue ? 'border-[#F4A62A] bg-[#FFFBEB]/40' : 'border-[#DCE8EA] hover:border-[#138A94]'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <h4 className="text-[14px] font-bold text-[#0B2B33] leading-[20px] truncate">
            {localizedName}
          </h4>
          <div className="text-[12px] font-semibold text-[#0F5C6B] leading-[18px] truncate">
            {whoText}
          </div>
          <div className="text-[12px] text-[#5B7480] leading-[18px] truncate">
            {localizedReport}
          </div>
        </div>

        <div className="flex flex-col items-end justify-between self-stretch shrink-0">
          <span className="text-[15px] font-extrabold text-[#0B3C49] tabular-nums font-heading leading-none">
            {formatPrice(item.price)}
          </span>
          <div {...stopCardPropagation}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemove(item);
              }}
              className="text-[#5B7480] hover:text-[#D64545] p-1.5 -mr-1.5 -mb-1 transition-colors cursor-pointer"
              title={language === 'hi' ? 'हटाएं' : 'Remove'}
              aria-label={language === 'hi' ? 'हटाएं' : 'Remove'}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {eligibilityIssue && (
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F4A62A]/35 text-[12px]">
          <span className="text-[#92400E] font-medium leading-snug flex-1">{eligibilityIssue}</span>
          {item.type === 'package' && !isCustomBundle && onChooseMember && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChooseMember(item);
              }}
              className="px-2.5 py-1 rounded-full bg-[#0F5C6B] text-white font-bold text-[12px] shrink-0 cursor-pointer"
            >
              {language === 'hi' ? 'सदस्य चुनें' : 'Choose member'}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToJourneys: () => void;
}

export const CartModal: React.FC<CartModalProps> = ({
  isOpen,
  onClose,
  onNavigateToJourneys,
}) => {
  const {
    cart,
    removeFromCart,
    updateCartItem,
    clearCart,
    cartTotal,
    language,
    activePatient,
    setActivePatient,
    familyMembers,
    user,
    addOrder,
    pushNav,
    navigate,
    flowContext,
    clearFlowContext,
    openUploadPrescription,
    collectionMode,
    setCollectionMode,
    strings,
    openHelp,
    attachedPrescriptionId,
    setAttachedPrescriptionId,
    prescriptionRequests,
  } = useApp();

  const cp = strings.collectionPolicy;

  const memberOptions = useMemo(
    () => [
      {
        name: user.name,
        relation: language === 'hi' ? 'स्वयं' : 'Self',
        dob: user.dob,
        gender: user.gender,
      },
      ...familyMembers.map((m) => ({
        name: m.name,
        relation: m.relation,
        dob: m.dob,
        gender: m.gender,
      })),
    ],
    [user.name, user.dob, user.gender, familyMembers, language]
  );

  const handleSelectCartMember = (name: string) => {
    setActivePatient(name);
    cart.forEach((item) => {
      if ((item.memberCount || 1) === 1) {
        updateCartItem(item.id, { patientName: name, memberNames: [name] });
      }
    });
  };

  const itemEligibilityIssues = useMemo(() => {
    const map: Record<string, string> = {};
    cart.forEach((item) => {
      if (item.type !== 'package' || item.customTestIds?.length) return;
      const pkg = dataService.getPackageById(item.id);
      if (!pkg) return;
      const elig = dataService.getPackageEligibility(pkg);
      const assignedNames =
        item.memberNames && item.memberNames.length > 0
          ? item.memberNames
          : item.patientName
          ? item.patientName
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : [activePatient || user.name];

      if (elig.coupleOnly && (item.memberCount || assignedNames.length) !== 2) {
        map[item.id] =
          language === 'hi'
            ? 'यह पैकेज 2 लोगों के लिए है — 2 उपयुक्त सदस्य चुनें।'
            : 'For 2 people — please choose 2 eligible members.';
        return;
      }
      if (elig.singlePatientOnly && (item.memberCount || assignedNames.length) > 1) {
        map[item.id] =
          language === 'hi'
            ? 'यह पैकेज केवल 1 सदस्य के लिए है।'
            : 'This package is for 1 person only.';
        return;
      }
      for (const name of assignedNames) {
        const profile = memberOptions.find((m) => m.name === name) || { name };
        const fit = dataService.checkMemberFitsPackage(profile, pkg, language);
        if (!fit.fits) {
          map[item.id] = `${name}: ${fit.reason}`;
          return;
        }
      }
    });
    return map;
  }, [cart, activePatient, user.name, memberOptions, language]);

  const firstInvalidItem = useMemo(
    () => cart.find((item) => Boolean(itemEligibilityIssues[item.id])),
    [cart, itemEligibilityIssues]
  );
  const hasEligibilityIssue = Boolean(firstInvalidItem);

  const {
    showRemoveMultiPatient,
    showFastingConflict,
    showBookingSuccess,
    showNotificationPriming,
    showWhatsAppOptIn,
  } = useOverlay();

  // Booking step: 'cart' | 'schedule'
  const [step, setStep] = useState<'cart' | 'schedule'>('cart');

  // Policy sheets inside modal
  const [isPolicySheetOpen, setIsPolicySheetOpen] = useState(false);
  const [isThresholdDropSheetOpen, setIsThresholdDropSheetOpen] = useState(false);

  // Slot & Centre selection
  const [selectedSlot, setSelectedSlot] = useState<string>('07:00-08:00');
  const [selectedCentre, setSelectedCentre] = useState<string>('c1');
  const [selectedAddress, setSelectedAddress] = useState<string>(
    'A-12, Green Park, New Delhi 110016'
  );

  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [orderId, setOrderId] = useState<string>('');
  const [bookingHadFasting, setBookingHadFasting] = useState(false);

  const homeSlots = useMemo(() => dataService.getHomeSlots(), []);
  const centres = useMemo(() => dataService.getCollectionCentres(), []);

  // Check if any cart item is lab-only (tested only at a partner lab)
  const labOnlyItem = useMemo(() => {
    return cart.find((it) => {
      if (it.homeCollection === false) return true;
      if (it.type === 'test') {
        const testData = dataService.getTestById(it.id);
        if (testData && dataService.isPartnerOnly(testData)) return true;
      }
      if (it.type === 'package') {
        const pkgData = dataService.getPackageById(it.id);
        if (pkgData && dataService.isPartnerOnly(pkgData)) return true;
      }
      return false;
    });
  }, [cart]);

  // If any item can only be tested at a lab, mode is forced to 'lab'
  const effectiveMode: CollectionMode = labOnlyItem ? 'lab' : collectionMode;

  // Collection charge calculation
  const collectionCharge = useMemo(() => {
    return getCollectionCharge({
      mode: effectiveMode,
      orderValue: cartTotal,
      homeAvailable: !labOnlyItem,
    });
  }, [effectiveMode, cartTotal, labOnlyItem]);

  const grandTotal = cartTotal + collectionCharge.fee;

  // Calculate package savings (sum of MRP minus package price)
  const packageSavings = useMemo(() => {
    return cart.reduce((acc, it) => {
      if (it.type === 'package') {
        const pkg = dataService.getPackageById(it.id);
        const scaledMrp = (pkg?.mrp || it.price) * (it.memberCount || 1);
        const originalPrice = it.mrp || scaledMrp;
        return acc + Math.max(0, originalPrice - it.price);
      }
      return acc;
    }, 0);
  }, [cart]);

  // Waived collection charge (Rs 149 when Home is selected and order >= 999)
  const waivedCollectionCharge = useMemo(() => {
    if (effectiveMode === 'home' && cartTotal >= MIN_ORDER_FOR_FREE_HOME_COLLECTION) {
      return HOME_COLLECTION_FEE;
    }
    return 0;
  }, [effectiveMode, cartTotal]);

  // Total savings = package savings + waived collection charge + coupon discounts
  const totalSavings = packageSavings + waivedCollectionCharge;

  // Calculate sum of MRP / original prices for all items (for Item total row strike-through)
  const totalOriginalSum = useMemo(() => {
    return cart.reduce((acc, it) => {
      if (it.type === 'package') {
        const pkg = dataService.getPackageById(it.id);
        const scaledMrp = (pkg?.mrp || it.price) * (it.memberCount || 1);
        const original = it.mrp || scaledMrp;
        return acc + original;
      }
      return acc + (it.mrp && it.mrp > it.price ? it.mrp : it.price);
    }, 0);
  }, [cart]);

  // Handle item removal with threshold drop check
  const handleRemoveItem = (item: CartItem) => {
    const willDropBelow =
      effectiveMode === 'home' &&
      cartTotal >= MIN_ORDER_FOR_FREE_HOME_COLLECTION &&
      cartTotal - item.price < MIN_ORDER_FOR_FREE_HOME_COLLECTION &&
      cart.length > 1;

    const performRemoval = () => {
      removeFromCart(item.id);
      if (willDropBelow) {
        setIsThresholdDropSheetOpen(true);
      }
    };

    const distinctPatients = new Set(cart.map((c) => c.patientName)).size;
    if (distinctPatients > 1) {
      showRemoveMultiPatient(
        item.name,
        item.patientName || activePatient || 'Family Member',
        performRemoval
      );
    } else {
      performRemoval();
    }
  };

  const handleSlotSelection = (slot: string) => {
    const fastingItems = cart.filter((c) => {
      const f = (c.fasting || '').toLowerCase();
      return f.includes('h') || f.includes('fasting') || f.includes('hour');
    });

    const isLateSlot = slot.startsWith('10') || slot.startsWith('11') || slot.includes('PM');
    if (isLateSlot && fastingItems.length > 0) {
      showFastingConflict(
        fastingItems.map((i) => i.name),
        () => setSelectedSlot('07:00-08:00'),
        () => setSelectedSlot(slot)
      );
    } else {
      setSelectedSlot(slot);
    }
  };

  const handleConfirmBooking = () => {
    setIsProcessingPayment(true);
  };

  const handleFinalizeBooking = () => {
    const newOrderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderId(newOrderId);

    const hasFasting = cart.some((c) => {
      const f = (c.fasting || '').toLowerCase();
      return f.includes('h') || f.includes('fasting') || f.includes('hour');
    });
    setBookingHadFasting(hasFasting);

    const chosenCentreObj = centres.find((c) => c.id === selectedCentre);

    addOrder({
      id: newOrderId,
      type: effectiveMode === 'home' ? 'home_collection' : 'centre_visit',
      collectionMode: effectiveMode,
      collectionFee: collectionCharge.fee,
      subtotal: cartTotal,
      total: grandTotal,
      selectedCentre: effectiveMode === 'lab' ? chosenCentreObj?.name : undefined,
      centreAddress: effectiveMode === 'lab' ? chosenCentreObj?.address : undefined,
      centreHours: effectiveMode === 'lab' ? chosenCentreObj?.hours : undefined,
      labName: 'City Diagnostics Lab',
      address: effectiveMode === 'home' ? selectedAddress : undefined,
      patient: activePatient || user.name,
      items: cart.map((c) => c.name),
      slot: effectiveMode === 'home' ? selectedSlot : '09:00 AM',
      arrivalWindow: effectiveMode === 'home' ? selectedSlot : undefined,
      date: formatUiDate(new Date()),
      reportExpectedTime: `${formatUiDate(new Date())}, 8:30 PM`,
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
          ? {
              name: 'Imran',
              phone: '+91 98765 43210',
            }
          : undefined,
    });

    clearCart();
    if (flowContext?.type === 'cart') {
      clearFlowContext();
    }
    setIsProcessingPayment(false);
    onClose();

    // Trigger FullScreenSuccess overlay (celebratory sequence)
    showBookingSuccess(newOrderId, () => {
      onNavigateToJourneys();
    });

    showNotificationPriming();
    showWhatsAppOptIn();
  };

  if (!isOpen) return null;

  if (isProcessingPayment) {
    return <PaymentProcessing amount={grandTotal} onComplete={handleFinalizeBooking} />;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs">
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="w-full max-w-[430px] bg-[#F4FAFA] rounded-t-[28px] max-h-[92vh] flex flex-col shadow-2xl overflow-hidden relative"
      >
        {/* Header */}
        <div className="bg-white p-4 border-b border-[#0C6478]/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {step === 'schedule' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="p-1 rounded-full hover:bg-gray-100 text-[#0C6478] transition-colors"
                aria-label="Back to Cart"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div>
              <h2 className="text-lg font-bold text-[#0C6478] font-heading">
                {step === 'schedule'
                  ? language === 'hi'
                    ? 'शेड्यूल एवं समीक्षा'
                    : 'Schedule & Review'
                  : language === 'hi'
                  ? 'मेरी कार्ट'
                  : 'My Cart'}
              </h2>
              <span className="text-xs text-[#5B7186]">
                {cart.length} {cart.length === 1 ? 'item' : 'items'} • {activePatient}
              </span>
            </div>
          </div>
          <button
            onClick={() => {
              setStep('cart');
              onClose();
            }}
            className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body: 12px between cards, no divider lines */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {cart.length === 0 ? (
            /* Empty State */
            <div className="bg-white rounded-[24px] p-8 text-center flex flex-col items-center gap-3 border border-[#0C6478]/10">
              <div className="relative p-2 rounded-2xl overflow-hidden flex items-center justify-center">
                <JaaliPattern opacity={0.05} />
                <AuroraGraphic
                  name="empty-cart"
                  width={72}
                  height={72}
                  aspect="w-18 h-18"
                  className="relative z-1 !rounded-2xl"
                />
              </div>
              <h3 className="text-base font-bold text-[#213A58] font-heading">
                {strings.catalogue?.emptyCartTitle ||
                  (language === 'hi' ? 'अभी यहाँ कुछ नहीं है।' : 'Nothing here yet.')}
              </h3>
              <p className="text-xs text-[#5B7186] max-w-[240px]">
                {strings.catalogue?.emptyCartDesc ||
                  (language === 'hi'
                    ? 'शुरू करने के लिए हेल्थ चेकअप देखें।'
                    : 'Browse checkups to get started.')}
              </p>
              <div className="flex flex-col gap-2 w-full max-w-[260px] mt-1">
                <button
                  onClick={onClose}
                  className="w-full py-2.5 rounded-full bg-[#0C6478] text-white text-xs font-bold shadow-xs hover:bg-[#094e5e] transition-colors"
                >
                  {strings.catalogue?.emptyCartCta ||
                    (language === 'hi' ? 'चेकअप देखें' : 'Browse checkups')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openUploadPrescription();
                  }}
                  className="w-full py-2.5 rounded-full bg-[#EAF6F6] text-[#0C6478] border border-[#0C6478]/25 text-xs font-bold hover:bg-[#0C6478] hover:text-white transition-all flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-4 h-4" />
                  <span>{language === 'hi' ? 'प्रिस्क्रिप्शन अपलोड करें' : 'Upload prescription'}</span>
                </button>
              </div>
            </div>
          ) : step === 'cart' ? (
            /* ================= STEP 1: CART VIEW ================= */
            <>
              {hasEligibilityIssue && firstInvalidItem && (
                <Banner
                  variant="warning"
                  message={itemEligibilityIssues[firstInvalidItem.id]}
                  actionLabel={language === 'hi' ? 'सदस्य चुनें' : 'Choose member'}
                  onAction={() => {
                    onClose();
                    pushNav({
                      type: 'selectMembersPage',
                      packageId: firstInvalidItem.id,
                    });
                  }}
                />
              )}

              {/* (a) Items card */}
              <div className="bg-white p-3.5 rounded-[22px] border border-[#0C6478]/10 shadow-2xs flex flex-col gap-2.5">
                <div className="flex items-center justify-between pb-1 border-b border-gray-100/80 text-xs">
                  <span className="flex items-center gap-1.5 text-[#5B7186]">
                    <User className="w-3.5 h-3.5 text-[#0C6478]" />
                    Booking for: <strong className="text-[#213A58]">{activePatient}</strong>
                  </span>
                  <span className="text-[11px] font-bold text-[#0C6478]">Delhi 110016</span>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {memberOptions.map((m) => (
                    <button
                      key={m.name}
                      type="button"
                      onClick={() => handleSelectCartMember(m.name)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                        activePatient === m.name
                          ? 'bg-[#0C6478] text-white border-[#0C6478]'
                          : 'bg-[#F4FAFA] text-[#213A58] border-[#0C6478]/15'
                      }`}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  {cart.map((item) => (
                    <CartItemRow
                      key={item.id}
                      item={item}
                      eligibilityIssue={itemEligibilityIssues[item.id] || null}
                      onChooseMember={(it) => {
                        onClose();
                        pushNav({ type: 'selectMembersPage', packageId: it.id });
                      }}
                      onRemove={handleRemoveItem}
                      onOpenDetail={(it) => {
                        onClose();
                        pushNav({
                          type: it.type === 'package' ? 'packageDetail' : 'testDetail',
                          id: it.id,
                        });
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Attached Prescription Card (when carried from RX Tests found) */}
              {attachedPrescriptionId && (
                <div className="bg-[#EAF6F6] p-3.5 rounded-[20px] border border-[#0C6478]/20 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      pushNav({ type: 'prescriptionStatus', recordId: attachedPrescriptionId });
                    }}
                    className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-xl bg-[#0C6478] text-white flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] text-[#5B7186] block">
                        {strings.journeysFlow?.attachedRxLabel || (language === 'hi' ? 'संलग्न पर्चा' : 'Attached prescription')}
                      </span>
                      <span className="text-[13px] font-bold text-[#0C6478] block truncate">
                        {(strings.prescriptionDetail?.rxHeaderLabel || 'Prescription {id}').replace('{id}', attachedPrescriptionId)}
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAttachedPrescriptionId(null)}
                    className="text-[11px] font-semibold text-[#5B7186] hover:text-[#D9534F] px-2 py-1 cursor-pointer shrink-0"
                  >
                    {strings.upload?.remove || (language === 'hi' ? 'हटाएं' : 'Remove')}
                  </button>
                </div>
              )}

              {/* (b) "Sample collection" card */}
              <div className="bg-white p-3.5 rounded-[22px] border border-[#0C6478]/10 shadow-2xs flex flex-col gap-2.5">
                <span className="text-xs font-bold text-[#213A58] uppercase tracking-wide">
                  {cp?.sampleCollectionTitle || 'Sample collection'}
                </span>

                {labOnlyItem ? (
                  /* Forced Lab visit row when cart includes a lab-only test */
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 p-2.5 rounded-xl border-2 border-[#0C6478] bg-[#EAF6F6] text-[#0C6478] font-bold text-xs">
                      <Check className="w-4 h-4 text-[#0C6478] shrink-0" />
                      <span>{cp?.labVisit || 'Lab visit'}</span>
                    </div>
                    <p className="text-xs text-[#5B7186] leading-snug">
                      {language === 'hi'
                        ? `आपकी कार्ट में ${dataService.getTestName(labOnlyItem.id, language)} शामिल है, जिसकी जांच पार्टनर लैब में होती है।`
                        : `Your cart includes ${labOnlyItem.name}, which is tested at a partner lab.`}
                    </p>
                  </div>
                ) : (
                  /* Two-option segmented control of equal width */
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setCollectionMode('home')}
                        className={`py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-2 transition-all ${
                          effectiveMode === 'home'
                            ? 'border-2 border-[#0C6478] bg-[#EAF6F6] text-[#0C6478] font-bold shadow-xs'
                            : 'border border-gray-200 text-[#213A58] bg-white hover:border-gray-300'
                        }`}
                      >
                        <Home className="w-4 h-4 shrink-0" />
                        <span>{cp?.homeCollection || 'Home collection'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCollectionMode('lab')}
                        className={`py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-2 transition-all ${
                          effectiveMode === 'lab'
                            ? 'border-2 border-[#0C6478] bg-[#EAF6F6] text-[#0C6478] font-bold shadow-xs'
                            : 'border border-gray-200 text-[#213A58] bg-white hover:border-gray-300'
                        }`}
                      >
                        <Building2 className="w-4 h-4 shrink-0" />
                        <span>{cp?.labVisit || 'Lab visit'}</span>
                      </button>
                    </div>

                    {/* (c) Directly under the control */}
                    {effectiveMode === 'home' && (
                      <div className="pt-1">
                        {cartTotal < MIN_ORDER_FOR_FREE_HOME_COLLECTION ? (
                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[12px] text-[#5B7186]">
                                {cp?.addMoreToUnlock
                                  ? cp.addMoreToUnlock.replace('{gap}', String(collectionCharge.gap))
                                  : `Add Rs ${collectionCharge.gap} more to unlock free home collection`}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  navigate('tests', undefined, {
                                    type: 'cart',
                                    id: 'cart-unlock',
                                    label: cp?.unlockCollectionContextLabel || 'Unlock free home collection',
                                  });
                                }}
                                className="text-[12px] font-extrabold text-[#0C6478] hover:underline shrink-0 cursor-pointer"
                              >
                                {cp?.addTests || (language === 'hi' ? 'जाँच जोड़ें' : 'Add tests')}
                              </button>
                            </div>
                            {/* 4px progress bar: track light grey-teal, fill teal */}
                            <div className="w-full bg-[#EAF6F6] h-1 rounded-full overflow-hidden">
                              <div
                                className="bg-[#0C6478] h-full rounded-full transition-all duration-300"
                                style={{ width: `${collectionCharge.progress * 100}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-xs text-[#1E9E6A] font-semibold">
                            <Check className="w-3.5 h-3.5 text-[#1E9E6A] shrink-0" />
                            <span>{cp?.freeUnlocked || 'Free home collection unlocked'}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* (d) "Bill details" card (Blinkit / Zepto quick-commerce style) */}
              <div className="bg-white p-4 rounded-[22px] border border-[#0C6478]/10 shadow-2xs flex flex-col">
                {/* Soft green total savings strip at the top if savings > 0 */}
                {totalSavings > 0 && (
                  <div className="bg-[#1E9E6A]/10 text-[#1E9E6A] font-bold text-xs px-3 py-1.5 rounded-xl flex items-center gap-1.5 mb-3">
                    <Check className="w-3.5 h-3.5 text-[#1E9E6A] shrink-0" />
                    <span>
                      {cp?.totalSavings
                        ? cp.totalSavings.replace('{amount}', String(totalSavings))
                        : `Your total savings Rs ${totalSavings}`}
                    </span>
                  </div>
                )}

                {/* Title row with receipt icon */}
                <div className="flex items-center gap-1.5 pb-2.5 mb-2.5 border-b border-gray-100">
                  <Receipt className="w-4 h-4 text-[#0C6478]" />
                  <span className="font-bold text-xs text-[#213A58] uppercase tracking-wide">
                    {cp?.billDetailsTitle || 'Bill details'}
                  </span>
                </div>

                {/* Rows at 13px */}
                <div className="flex flex-col gap-2 text-[13px]">
                  {/* Row 1: Item total */}
                  <div className="flex justify-between items-center text-[#5B7186]">
                    <span>{cp?.itemTotal || 'Item total'}</span>
                    <div className="tabular-nums font-medium text-[#213A58]">
                      {totalOriginalSum > cartTotal && (
                        <span className="text-gray-400 line-through text-[12px] mr-1.5">
                          {formatPrice(totalOriginalSum)}
                        </span>
                      )}
                      <span>{formatPrice(cartTotal)}</span>
                    </div>
                  </div>

                  {/* Row 2: Home collection (only in Home mode) */}
                  {effectiveMode === 'home' && (
                    <div className="flex justify-between items-center text-[#5B7186]">
                      <span className="flex items-center gap-1.5">
                        <span>{cp?.homeCollection || 'Home collection'}</span>
                        <button
                          type="button"
                          onClick={() => setIsPolicySheetOpen(true)}
                          className="text-[#5B7186] hover:text-[#0C6478] p-0.5 rounded-full transition-colors"
                          aria-label={language === 'hi' ? 'कलेक्शन शुल्क नीति जानकारी' : 'Collection charges policy info'}
                        >
                          <Info className="w-3.5 h-3.5 text-[#0C6478]" />
                        </button>
                      </span>
                      <div className="tabular-nums font-medium">
                        {cartTotal >= MIN_ORDER_FOR_FREE_HOME_COLLECTION ? (
                          <>
                            <span className="text-gray-400 line-through text-[12px] mr-1.5">
                              Rs {HOME_COLLECTION_FEE}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-[#D6F3EA] text-[#167950] text-[11px] font-bold">
                              {cp?.freeBadge || 'FREE'}
                            </span>
                          </>
                        ) : (
                          <span className="text-[#213A58]">Rs {HOME_COLLECTION_FEE}</span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Row 3: Grand total (15px medium weight, extra top spacing, no divider lines) */}
                  <div className="flex justify-between items-baseline text-[15px] font-medium text-[#213A58] pt-3">
                    <span>{cp?.grandTotal || 'Grand total'}</span>
                    <span className="text-[#0C6478] font-bold tabular-nums font-heading text-[17px]">
                      {formatPrice(grandTotal)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Price Promise Card */}
              <PricePromiseCard />

              {/* (e) 11px muted cancellation line */}
              <div className="text-[11px] text-[#5B7186] leading-relaxed px-1">
                {cp?.cancellationLine || 'Cancellation: if you cancel before a collector is assigned, the collection charge is refunded in full.'}{' '}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    pushNav({ type: 'aboutSubpage', subpage: 'legal', legalDoc: 'refund' });
                  }}
                  className="text-[#0C6478] underline font-medium hover:text-[#094e5e]"
                >
                  {cp?.refundLink || 'Refund and cancellation policy'}
                </button>
              </div>

              {/* ExploreMore in Cart */}
              <div className="pt-2">
                <ExploreMore
                  context={{ type: 'cart' }}
                  onSelectTest={(t) => {
                    onClose();
                    pushNav({ type: 'testDetail', id: t.id });
                  }}
                  onSelectPackage={(p) => {
                    onClose();
                    pushNav({ type: 'packageDetail', id: p.id });
                  }}
                />
              </div>

              {/* Prescription link in the cart */}
              <div className="text-center pb-1 flex flex-col items-center gap-1.5">
                {!attachedPrescriptionId &&
                  prescriptionRequests.some((r) => r.status !== 'Closed' && r.status !== 'Booked') && (
                    <button
                      type="button"
                      onClick={() => {
                        const candidate =
                          prescriptionRequests.find((r) => r.status === 'Tests found') ||
                          prescriptionRequests.find((r) => r.status !== 'Closed' && r.status !== 'Booked');
                        if (candidate) setAttachedPrescriptionId(candidate.id);
                      }}
                      className="text-xs text-[#0C6478] hover:underline font-semibold inline-flex items-center gap-1 p-1 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>
                        {strings.prescriptionDetail?.attachExistingRx ||
                          (language === 'hi' ? 'अपना अपलोड किया पर्चा जोड़ें' : 'Attach your uploaded prescription')}
                      </span>
                    </button>
                  )}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openUploadPrescription();
                  }}
                  className="text-xs text-[#0C6478] hover:underline font-bold inline-flex items-center gap-1.5 p-1 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>
                    {strings.upload?.haveRxLink ||
                      (language === 'hi' ? 'पर्चा है? यहाँ अपलोड करें' : 'Have a prescription? Upload it')}
                  </span>
                </button>
              </div>
            </>
          ) : (
            /* ================= STEP 2: BOOKING (Schedule & Review) ================= */
            <>
              {/* Attached Prescription visible on Step 2 as well */}
              {attachedPrescriptionId && (
                <div className="bg-[#EAF6F6] p-3.5 rounded-[20px] border border-[#0C6478]/20 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate('prescriptionStatus', {
                        recordId: attachedPrescriptionId,
                        focusSection: 'tests',
                      });
                    }}
                    className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-xl bg-[#0C6478] text-white flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] text-[#5B7186] block">
                        {strings.journeysFlow?.attachedRxLabel || (language === 'hi' ? 'संलग्न पर्चा' : 'Attached prescription')}
                      </span>
                      <span className="text-[13px] font-bold text-[#0C6478] block truncate">
                        {(strings.prescriptionDetail?.rxHeaderLabel || 'Prescription {id}').replace('{id}', attachedPrescriptionId)}
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAttachedPrescriptionId(null)}
                    className="text-[11px] font-semibold text-[#5B7186] hover:text-[#D9534F] px-2 py-1 cursor-pointer shrink-0"
                  >
                    {strings.upload?.remove || (language === 'hi' ? 'हटाएं' : 'Remove')}
                  </button>
                </div>
              )}

              {/* Step 1 uses chosen mode and shows with small "Change" link (no second selector) */}
              <div className="bg-white p-3.5 rounded-[22px] border border-[#0C6478]/10 shadow-2xs flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#213A58] uppercase tracking-wide">
                    {language === 'hi' ? 'कलेक्शन सुविधा' : 'Collection Mode'}
                  </span>
                  {!labOnlyItem && (
                    <button
                      type="button"
                      onClick={() => setCollectionMode(effectiveMode === 'home' ? 'lab' : 'home')}
                      className="text-xs text-[#0C6478] font-bold hover:underline"
                    >
                      {cp?.change || 'Change'}
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 p-3 rounded-xl border border-[#0C6478]/20 bg-[#EAF6F6] text-[#0C6478] font-bold text-xs">
                  {effectiveMode === 'home' ? (
                    <Home className="w-4 h-4 shrink-0" />
                  ) : (
                    <Building2 className="w-4 h-4 shrink-0" />
                  )}
                  <span>{effectiveMode === 'home' ? (cp?.homeCollection || 'Home collection') : (cp?.labVisit || 'Lab visit')}</span>
                </div>

                {labOnlyItem && (
                  <p className="text-[11px] text-[#5B7186] leading-snug">
                    {language === 'hi'
                      ? `आपकी कार्ट में ${dataService.getTestName(labOnlyItem.id, language)} शामिल है, जिसकी जांच पार्टनर लैब में होती है।`
                      : `Your cart includes ${labOnlyItem.name}, which is tested at a partner lab.`}
                  </p>
                )}
              </div>

              {/* Mode-Dependent Details */}
              {effectiveMode === 'home' ? (
                /* Home Mode: Address and Home Slots */
                <div className="bg-white p-4 rounded-[22px] border border-[#0C6478]/10 flex flex-col gap-3 shadow-2xs">
                  <div>
                    <label className="text-[11px] font-bold text-[#5B7186] uppercase tracking-wide block mb-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#0C6478]" />
                      {cp?.addressPrompt || (language === 'hi' ? 'सैंपल कलेक्शन का पता:' : 'Sample collection address:')}
                    </label>
                    <input
                      type="text"
                      value={selectedAddress}
                      onChange={(e) => setSelectedAddress(e.target.value)}
                      className="w-full text-xs p-2.5 rounded-xl border border-gray-200 bg-[#F4FAFA] font-medium text-[#213A58] focus:border-[#0C6478] outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-medium text-[#5B7186] flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#0C6478]" />
                      {cp?.selectSlot || (language === 'hi' ? 'पसंदीदा समय चुनें:' : 'Select preferred morning slot:')}
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {homeSlots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => handleSlotSelection(slot)}
                          className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all text-center ${
                            selectedSlot === slot
                              ? 'border-[#0C6478] bg-[#0C6478] text-white shadow-xs'
                              : 'border-gray-200 text-[#213A58] bg-white hover:bg-gray-50'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                /* Lab Visit Mode: Centre List (name, metro, hours) and Centre Slots */
                <div className="bg-white p-4 rounded-[22px] border border-[#0C6478]/10 flex flex-col gap-3 shadow-2xs">
                  <label className="text-[11px] font-bold text-[#5B7186] uppercase tracking-wide block flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-[#0C6478]" />
                    {cp?.selectLabCentre || (language === 'hi' ? 'कलेक्शन सेंटर चुनें:' : 'Select partner lab centre:')}
                  </label>
                  <div className="flex flex-col gap-2">
                    {centres.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedCentre(c.id)}
                        className={`p-3 rounded-xl text-xs border text-left transition-all ${
                          selectedCentre === c.id
                            ? 'border-2 border-[#0C6478] bg-[#EAF6F6] shadow-2xs'
                            : 'border-gray-200 bg-white hover:bg-gray-50'
                        }`}
                      >
                        <div className="font-bold text-[#213A58]">{c.name}</div>
                        <div className="text-[11px] text-[#5B7186] mt-0.5">{c.address}</div>
                        <div className="text-[10px] text-[#0C6478] font-medium mt-1">
                          {language === 'hi' ? `मेट्रो: ${c.metro} • समय: ${c.hours}` : `Metro: ${c.metro} • Hours: ${c.hours}`}
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col gap-1.5 pt-1">
                    <label className="text-[11px] font-medium text-[#5B7186] flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#0C6478]" />
                      {cp?.selectSlot || (language === 'hi' ? 'समय चुनें:' : 'Select visit slot:')}
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {['08:00-10:00', '10:00-12:00', '12:00-14:00', '16:00-18:00'].map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedSlot(slot)}
                          className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all text-center ${
                            selectedSlot === slot
                              ? 'border-[#0C6478] bg-[#0C6478] text-white shadow-xs'
                              : 'border-gray-200 text-[#213A58] bg-white hover:bg-gray-50'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* The review screen uses the same Bill details card */}
              <div className="bg-white p-4 rounded-[22px] border border-[#0C6478]/10 shadow-2xs flex flex-col">
                {totalSavings > 0 && (
                  <div className="bg-[#1E9E6A]/10 text-[#1E9E6A] font-bold text-xs px-3 py-1.5 rounded-xl flex items-center gap-1.5 mb-3">
                    <Check className="w-3.5 h-3.5 text-[#1E9E6A] shrink-0" />
                    <span>
                      {cp?.totalSavings
                        ? cp.totalSavings.replace('{amount}', String(totalSavings))
                        : `Your total savings Rs ${totalSavings}`}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-1.5 pb-2.5 mb-2.5 border-b border-gray-100">
                  <Receipt className="w-4 h-4 text-[#0C6478]" />
                  <span className="font-bold text-xs text-[#213A58] uppercase tracking-wide">
                    {cp?.billDetailsTitle || 'Bill details'}
                  </span>
                </div>

                <div className="flex flex-col gap-2 text-[13px]">
                  <div className="flex justify-between items-center text-[#5B7186]">
                    <span>{cp?.itemTotal || 'Item total'}</span>
                    <div className="tabular-nums font-medium text-[#213A58]">
                      {totalOriginalSum > cartTotal && (
                        <span className="text-gray-400 line-through text-[12px] mr-1.5">
                          {formatPrice(totalOriginalSum)}
                        </span>
                      )}
                      <span>{formatPrice(cartTotal)}</span>
                    </div>
                  </div>

                  {effectiveMode === 'home' && (
                    <div className="flex justify-between items-center text-[#5B7186]">
                      <span className="flex items-center gap-1.5">
                        <span>{cp?.homeCollection || 'Home collection'}</span>
                        <button
                          type="button"
                          onClick={() => setIsPolicySheetOpen(true)}
                          className="text-[#5B7186] hover:text-[#0C6478] p-0.5 rounded-full"
                          aria-label={language === 'hi' ? 'कलेक्शन शुल्क नीति जानकारी' : 'Collection charges policy info'}
                        >
                          <Info className="w-3.5 h-3.5 text-[#0C6478]" />
                        </button>
                      </span>
                      <div className="tabular-nums font-medium">
                        {cartTotal >= MIN_ORDER_FOR_FREE_HOME_COLLECTION ? (
                          <>
                            <span className="text-gray-400 line-through text-[12px] mr-1.5">
                              Rs {HOME_COLLECTION_FEE}
                            </span>
                            <span className="text-[#1E9E6A] font-bold">{cp?.freeBadge || 'FREE'}</span>
                          </>
                        ) : (
                          <span className="text-[#213A58]">Rs {HOME_COLLECTION_FEE}</span>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between items-baseline text-[15px] font-medium text-[#213A58] pt-3">
                    <span>{cp?.grandTotal || 'Grand total'}</span>
                    <span className="text-[#0C6478] font-bold tabular-nums font-heading text-[17px]">
                      {formatPrice(grandTotal)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Price Promise Card */}
              <PricePromiseCard />

              {/* How Collection Works in Booking Review */}
              <div className="pt-1">
                <HowCollectionWorks />
              </div>
            </>
          )}
        </div>

        {/* Small round help icon sitting above sticky bar (Prompt G3 Item 4) */}
        {cart.length > 0 && (
          <div className="absolute right-4 bottom-[84px] z-20 pointer-events-auto">
            <button
              type="button"
              onClick={() =>
                openHelp({
                  context:
                    step === 'cart'
                      ? 'Cart • Order Review'
                      : 'Booking • Schedule Slot',
                })
              }
              aria-label={language === 'hi' ? 'सहायता' : 'Help'}
              title={language === 'hi' ? 'सहायता' : 'Help'}
              className="w-10 h-10 rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white flex items-center justify-center shadow-lg active:scale-95 transition-all cursor-pointer border border-white/30"
            >
              <HelpCircle className="w-5 h-5 text-white" />
            </button>
          </div>
        )}

        {/* 5. STICKY PAY BAR above fixed bottom navigation */}
        {cart.length > 0 && (
          <div className="bg-white p-4 border-t border-[#0C6478]/10 flex items-center justify-between gap-3 shadow-lg select-none">
            <div>
              <div className="text-[12px] text-[#5B7186]">{cp?.toPay || 'To pay'}</div>
              <div className="text-[17px] font-medium text-[#0C6478] tabular-nums font-heading">
                {formatPrice(grandTotal)}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (hasEligibilityIssue && firstInvalidItem) {
                  onClose();
                  pushNav({
                    type: 'selectMembersPage',
                    packageId: firstInvalidItem.id,
                  });
                  return;
                }
                if (step === 'cart') {
                  setStep('schedule');
                } else {
                  handleConfirmBooking();
                }
              }}
              className="h-[44px] px-8 rounded-full bg-[#0C6478] text-white font-bold text-sm shadow-md hover:bg-[#094e5e] transition-colors flex items-center justify-center gap-1.5 active:scale-95"
            >
              <span>
                {hasEligibilityIssue
                  ? strings.catalogue?.chooseMemberShort || 'Choose member'
                  : cp?.continueAction || 'Continue'}
              </span>
            </button>
          </div>
        )}

        {/* ================= 8. COLLECTION SHEET ================= */}
        <AnimatePresence>
          {isPolicySheetOpen && (
            <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end justify-center">
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                className="w-full bg-white rounded-t-[24px] p-5 shadow-2xl flex flex-col gap-4 border-t border-[#0C6478]/15"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#213A58] font-heading">
                    {cp?.sheetTitle || (language === 'hi' ? 'घर पर कलेक्शन' : 'Home collection')}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsPolicySheetOpen(false)}
                    className="p-1 rounded-full text-gray-400 hover:text-gray-600"
                    aria-label={language === 'hi' ? 'बंद करें' : 'Close'}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-3.5 bg-[#F4FAFA] rounded-2xl border border-[#0C6478]/10 text-xs text-[#213A58] leading-relaxed">
                  <FreeCollectionNotice
                    language={language}
                    tone="dark"
                    onTermsClick={() => {
                      setIsPolicySheetOpen(false);
                      onClose();
                      pushNav({
                        type: 'aboutSubpage',
                        subpage: 'legal',
                        legalDoc: 'terms',
                      });
                    }}
                  />{' '}
                  <span>{language === 'hi' ? cp?.policyText : COLLECTION_POLICY_TEXT}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsPolicySheetOpen(false)}
                  className="w-full py-3 rounded-full bg-[#0C6478] text-white font-bold text-xs shadow-xs hover:bg-[#094e5e] transition-colors"
                >
                  {cp?.gotIt || 'Got it'}
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ================= 7. THRESHOLD DROP ALERT SHEET ================= */}
        <AnimatePresence>
          {isThresholdDropSheetOpen && (
            <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end justify-center">
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                className="w-full bg-white rounded-t-[24px] p-5 shadow-2xl flex flex-col gap-4 border-t border-amber-200"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-amber-100 flex items-center justify-center shrink-0 text-amber-700">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#213A58] font-heading">
                      {cp?.thresholdDropTitle || (language === 'hi' ? 'ऑर्डर अपडेट' : 'Collection fee update')}
                    </h3>
                    <p className="text-xs text-[#5B7186] mt-1 leading-snug">
                      {cp?.thresholdDropDesc || (language === 'hi' ? 'आपका ऑर्डर अब ₹999 से कम है। घर पर कलेक्शन का शुल्क ₹149 होगा।' : 'Your order is now below Rs 999. Home collection will cost Rs 149.')}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsThresholdDropSheetOpen(false);
                      onClose();
                      navigate('tests', undefined, {
                        type: 'cart',
                        id: 'cart-unlock',
                        label: cp?.unlockCollectionContextLabel || 'Unlock free home collection',
                      });
                    }}
                    className="w-full py-2.5 rounded-full bg-[#EAF6F6] text-[#0C6478] font-bold text-xs hover:bg-[#0C6478] hover:text-white transition-colors cursor-pointer"
                  >
                    {cp?.addTests || (language === 'hi' ? 'जाँच जोड़ें' : 'Add tests')}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCollectionMode('lab');
                      setIsThresholdDropSheetOpen(false);
                    }}
                    className="w-full py-2.5 rounded-full bg-[#0C6478] text-white font-bold text-xs shadow-xs hover:bg-[#094e5e] transition-colors"
                  >
                    {cp?.switchToLabVisit || (language === 'hi' ? 'लैब विज़िट चुनें' : 'Switch to Lab visit')}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsThresholdDropSheetOpen(false)}
                    className="w-full py-2 rounded-full text-[#5B7186] font-semibold text-xs hover:text-[#213A58]"
                  >
                    {cp?.continueAction || (language === 'hi' ? 'जारी रखें' : 'Continue')}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default CartModal;
