import React, { useMemo } from 'react';
import { Building2, Check, CreditCard, Home, ShieldCheck, Smartphone, Wallet } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import dataService from '../../data/dataService';
import { formatPrice, formatUiDate } from '../../utils/formatters';
import { getCollectionCharge, HOME_COLLECTION_FEE, MIN_ORDER_FOR_FREE_HOME_COLLECTION } from '../../config/policy';
import { BottomActionBar, Header, OfferStrip } from '../../components/ui';

export const ReviewPayPage: React.FC = () => {
  const {
    cart,
    cartTotal,
    couponDiscount,
    appliedCouponCode,
    useWalletInCart,
    walletBalance,
    collectionMode,
    savedAddresses,
    bookingDraft,
    updateBookingDraft,
    activePatient,
    user,
    pushNav,
    popNav,
    language,
    strings,
  } = useApp();

  const centres = useMemo(() => dataService.getCollectionCentres(), []);

  const labOnlyItem = useMemo(() => {
    return cart.find((it) => {
      if (it.homeCollection === false) return true;
      if (it.type === 'test') {
        const tData = dataService.getTestById(it.id);
        if (tData && dataService.isPartnerOnly(tData)) return true;
      }
      if (it.type === 'package') {
        const pData = dataService.getPackageById(it.id);
        if (pData && dataService.isPartnerOnly(pData)) return true;
      }
      return false;
    });
  }, [cart]);

  const effectiveMode = labOnlyItem ? 'lab' : collectionMode;
  const collectionCharge = getCollectionCharge({
    mode: effectiveMode,
    orderValue: cartTotal,
    homeAvailable: !labOnlyItem,
  });

  const walletApplied = useWalletInCart
    ? Math.min(walletBalance, Math.max(0, cartTotal - couponDiscount + collectionCharge.fee))
    : 0;
  const grandTotal = Math.max(0, cartTotal - couponDiscount - walletApplied + collectionCharge.fee);

  const activeAddress =
    savedAddresses.find((a) => a.id === bookingDraft.selectedAddressId) ||
    savedAddresses.find((a) => a.isDefault) ||
    savedAddresses[0];
  const chosenCentre = centres.find((c) => c.id === bookingDraft.selectedCentreId) || centres[0];

  const paymentOptions: Array<{
    id: 'upi' | 'card' | 'netbanking' | 'wallet';
    label: string;
    sub: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'upi',
      label: 'UPI (GPay, PhonePe, Paytm)',
      sub: 'Instant payment via UPI ID or app',
      icon: <Smartphone className="w-4 h-4" />,
    },
    {
      id: 'card',
      label: 'Credit or Debit Card',
      sub: 'Visa, Mastercard, RuPay',
      icon: <CreditCard className="w-4 h-4" />,
    },
    {
      id: 'wallet',
      label: 'Pay via Cash / UPI on collection',
      sub: 'Pay phlebotomist after sample collection',
      icon: <Wallet className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-48">
      <Header
        variant="plain"
        title={language === 'hi' ? 'समीक्षा और भुगतान' : 'Review & Pay'}
        subtitle={`${cart.length} item(s) • ${activePatient || user.name}`}
        onBack={popNav}
      />

      <div className="px-4 py-4 flex flex-col gap-3.5">
        {/* Booking Summary Card */}
        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-bold text-[#5B7480] uppercase tracking-wide">
              Collection summary
            </span>
            <button
              type="button"
              onClick={popNav}
              className="text-[12px] font-bold text-[#0F5C6B] cursor-pointer"
            >
              Edit slot
            </button>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
              {effectiveMode === 'home' ? (
                <Home className="w-5 h-5" />
              ) : (
                <Building2 className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-bold text-[#0B2B33]">
                {formatUiDate(bookingDraft.selectedDateLabel)} • {bookingDraft.selectedSlot}
              </div>
              <div className="text-[12.5px] text-[#5B7480] mt-0.5">
                {effectiveMode === 'home'
                  ? activeAddress
                    ? `${activeAddress.addressLine}, ${activeAddress.locality} ${activeAddress.pincode}`
                    : 'A-12, Green Park, New Delhi 110016'
                  : `${chosenCentre?.name} — ${chosenCentre?.address}`}
              </div>
              <div className="text-[12px] font-semibold text-[#0F5C6B] mt-1">
                Patient: {activePatient || user.name}
              </div>
            </div>
          </div>
        </div>

        {/* Bill Summary */}
        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-2 text-[13px]">
          <div className="flex justify-between text-[#5B7480]">
            <span>Items ({cart.length})</span>
            <span className="font-semibold text-[#0B2B33] tabular-nums">
              {formatPrice(cartTotal)}
            </span>
          </div>
          {couponDiscount > 0 && (
            <div className="flex justify-between text-[#1E9E6A] font-semibold">
              <span>Coupon ({appliedCouponCode})</span>
              <span className="tabular-nums">−{formatPrice(couponDiscount)}</span>
            </div>
          )}
          {walletApplied > 0 && (
            <div className="flex justify-between text-[#1E9E6A] font-semibold">
              <span>Srotas Cash</span>
              <span className="tabular-nums">−{formatPrice(walletApplied)}</span>
            </div>
          )}
          {effectiveMode === 'home' && (
            <div className="flex justify-between items-center text-[#5B7480]">
              <span>{strings.collectionPolicy?.homeCollection || 'Home collection'}</span>
              {cartTotal >= MIN_ORDER_FOR_FREE_HOME_COLLECTION ? (
                <div className="tabular-nums font-semibold">
                  <span className="text-[#5B7480] line-through text-[12px] mr-1.5 font-normal">
                    {formatPrice(HOME_COLLECTION_FEE)}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#D6F3EA] text-[#167950] text-[11px] font-bold">
                    {strings.collectionPolicy?.freeBadge || 'FREE'}
                  </span>
                </div>
              ) : (
                <span className="font-semibold text-[#0B2B33] tabular-nums">
                  {formatPrice(HOME_COLLECTION_FEE)}
                </span>
              )}
            </div>
          )}
          <div className="flex justify-between items-baseline pt-2.5 border-t border-[#DCE8EA]/60 mt-1 text-[15px] font-bold text-[#0B2B33]">
            <span>Payable total</span>
            <span className="text-[18px] font-extrabold text-[#0B3C49] tabular-nums">
              {formatPrice(grandTotal)}
            </span>
          </div>
        </div>

        {couponDiscount > 0 && (
          <OfferStrip text={`Saving ${formatPrice(couponDiscount)} with ${appliedCouponCode}`} />
        )}

        {/* Payment Method Selection */}
        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-2.5">
          <span className="text-[12px] font-bold text-[#5B7480] uppercase tracking-wide">
            Payment method
          </span>
          {paymentOptions.map((opt) => {
            const active = bookingDraft.paymentMethod === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateBookingDraft({ paymentMethod: opt.id })}
                className={`p-3 rounded-[14px] border flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${
                  active ? 'border-2 border-[#0F5C6B] bg-[#EAF7F4]/50' : 'border-[#DCE8EA]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-[12px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                    {opt.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-bold text-[#0B2B33]">{opt.label}</div>
                    <div className="text-[11.5px] text-[#5B7480]">{opt.sub}</div>
                  </div>
                </div>
                {active && (
                  <span className="w-5 h-5 rounded-full bg-[#0F5C6B] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-[11.5px] text-[#5B7480] px-1">
          <ShieldCheck className="w-4 h-4 text-[#0F5C6B] shrink-0" />
          <span>
            {strings.catalogue?.cancellationRefundLine ||
              strings.collectionPolicy?.cancellationLine ||
              'Cancellation: if you cancel before a collector is assigned, the collection charge is refunded in full.'}
          </span>
        </div>
      </div>

      <BottomActionBar
        price={grandTotal}
        caption="Incl. all taxes"
        ctaLabel={language === 'hi' ? `भुगतान करें ${formatPrice(grandTotal)}` : `Pay ${formatPrice(grandTotal)}`}
        onCtaClick={() => pushNav({ type: 'paymentProcessingPage', amount: grandTotal })}
        withBottomNavOffset
      />
    </div>
  );
};

export default ReviewPayPage;
