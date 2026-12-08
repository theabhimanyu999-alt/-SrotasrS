import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  Clock,
  FileText,
  Home,
  Receipt,
  Sparkles,
  Tag,
  Trash2,
  User,
  Wallet,
} from 'lucide-react';
import { AVAILABLE_COUPONS, CartItem, useApp } from '../../state/AppContext';
import dataService from '../../data/dataService';
import { formatPrice } from '../../utils/formatters';
import { useOverlay } from '../../state/OverlayContext';
import {
  getCollectionCharge,
  HOME_COLLECTION_FEE,
  MIN_ORDER_FOR_FREE_HOME_COLLECTION,
  CollectionMode,
} from '../../config/policy';
import { PricePromiseCard } from '../../components/showcase';
import ExploreMore from '../../components/ExploreMore';
import {
  AdvisorBanner,
  Banner,
  BottomActionBar,
  EmptyState,
  Header,
  OfferStrip,
} from '../../components/ui';

const CartItemRow: React.FC<{
  item: CartItem;
  eligibilityIssue?: string | null;
  onChooseMember?: (item: CartItem) => void;
  onRemove: (item: CartItem) => void;
  onOpenDetail: (item: CartItem) => void;
}> = ({ item, eligibilityIssue, onChooseMember, onRemove, onOpenDetail }) => {
  const { language, activePatient, user } = useApp();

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
      onClick={() => onOpenDetail(item)}
      role="link"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenDetail(item);
        }
      }}
      className={`bg-white px-3.5 py-3 rounded-[18px] border flex flex-col gap-2 cursor-pointer transition-all active:scale-[0.99] select-none ${
        eligibilityIssue
          ? 'border-[#F4A62A] bg-[#FFFBEB]/40'
          : 'border-[#DCE8EA] hover:border-[#138A94]'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <h4 className="text-[14px] font-bold text-[#0B2B33] leading-[20px] truncate">
            {localizedName}
          </h4>
          <div className="text-[12px] text-[#0F5C6B] font-semibold leading-[18px] truncate">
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
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove(item);
            }}
            className="p-1.5 -mr-1.5 -mb-1 text-[#5B7480] hover:text-[#D64545] transition-colors cursor-pointer"
            aria-label={language === 'hi' ? 'हटाएं' : 'Remove'}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {eligibilityIssue && (
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F4A62A]/35 text-[12px]">
          <span className="text-[#92400E] font-medium leading-snug flex-1">
            {eligibilityIssue}
          </span>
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

export const CartPage: React.FC = () => {
  const {
    cart,
    removeFromCart,
    updateCartItem,
    cartTotal,
    language,
    user,
    familyMembers,
    activePatient,
    setActivePatient,
    selectedPincode,
    pushNav,
    popNav,
    navigate,
    openUploadPrescription,
    collectionMode,
    setCollectionMode,
    strings,
    attachedPrescriptionId,
    setAttachedPrescriptionId,
    prescriptionRequests,
    appliedCouponCode,
    couponDiscount,
    useWalletInCart,
    setUseWalletInCart,
    walletBalance,
    setActiveTab,
    openHelp,
  } = useApp();

  const { showRemoveMultiPatient } = useOverlay();
  const cp = strings.collectionPolicy;
  const catStrings = strings.catalogue;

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
        const profile =
          memberOptions.find((m) => m.name === name) || { name };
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

  const effectiveMode: CollectionMode = labOnlyItem ? 'lab' : collectionMode;

  const collectionCharge = useMemo(
    () =>
      getCollectionCharge({
        mode: effectiveMode,
        orderValue: cartTotal,
        homeAvailable: !labOnlyItem,
      }),
    [effectiveMode, cartTotal, labOnlyItem]
  );

  const walletApplied = useMemo(() => {
    if (!useWalletInCart || walletBalance <= 0) return 0;
    return Math.min(walletBalance, Math.max(0, cartTotal - couponDiscount + collectionCharge.fee));
  }, [useWalletInCart, walletBalance, cartTotal, couponDiscount, collectionCharge.fee]);

  const grandTotal = Math.max(0, cartTotal - couponDiscount - walletApplied + collectionCharge.fee);

  const packageSavings = useMemo(() => {
    return cart.reduce((acc, it) => {
      if (it.customTestIds?.length) {
        return acc + Math.max(0, (it.mrp || it.price) - it.price);
      }
      if (it.type === 'package') {
        const pkg = dataService.getPackageById(it.id);
        const scaledMrp = (pkg?.mrp || it.price) * (it.memberCount || 1);
        const originalPrice = it.mrp || scaledMrp;
        return acc + Math.max(0, originalPrice - it.price);
      }
      return acc + Math.max(0, (it.mrp && it.mrp > it.price ? it.mrp : it.price) - it.price);
    }, 0);
  }, [cart]);

  const waivedCollectionCharge =
    effectiveMode === 'home' && cartTotal >= MIN_ORDER_FOR_FREE_HOME_COLLECTION
      ? HOME_COLLECTION_FEE
      : 0;

  const totalSavings = packageSavings + waivedCollectionCharge + couponDiscount;

  const totalOriginalSum = useMemo(() => {
    return cart.reduce((acc, it) => {
      if (it.customTestIds?.length) {
        return acc + (it.mrp && it.mrp > it.price ? it.mrp : it.price);
      }
      if (it.type === 'package') {
        const pkg = dataService.getPackageById(it.id);
        const scaledMrp = (pkg?.mrp || it.price) * (it.memberCount || 1);
        return acc + (it.mrp || scaledMrp);
      }
      return acc + (it.mrp && it.mrp > it.price ? it.mrp : it.price);
    }, 0);
  }, [cart]);

  const earliestReportHours = useMemo(() => {
    if (cart.length === 0) return 24;
    return Math.min(...cart.map((c) => c.reportHours || 24));
  }, [cart]);

  const handleRemoveItem = (item: CartItem) => {
    const distinctPatients = new Set(cart.map((c) => c.patientName)).size;
    if (distinctPatients > 1) {
      showRemoveMultiPatient(
        item.name,
        item.patientName || activePatient || 'Family Member',
        () => removeFromCart(item.id)
      );
    } else {
      removeFromCart(item.id);
    }
  };

  const activeCouponObj = AVAILABLE_COUPONS.find((c) => c.code === appliedCouponCode);

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-64">
      <Header
        variant="plain"
        title={language === 'hi' ? 'मेरी कार्ट' : 'My Cart'}
        subtitle={
          cart.length > 0
            ? `${cart.length} ${cart.length === 1 ? 'item' : 'items'} • ${activePatient}`
            : undefined
        }
        onBack={popNav}
      />

      <div className="px-4 py-4 flex flex-col gap-3">
        {cart.length === 0 ? (
          <div className="flex flex-col gap-4 mt-2">
            <EmptyState
              title={
                catStrings?.emptyCartTitle ||
                (language === 'hi' ? 'अभी यहाँ कुछ नहीं है।' : 'Nothing here yet.')
              }
              description={
                catStrings?.emptyCartDesc ||
                (language === 'hi'
                  ? 'शुरू करने के लिए हेल्थ चेकअप देखें।'
                  : 'Browse checkups to get started.')
              }
              actionLabel={
                catStrings?.emptyCartCta ||
                (language === 'hi' ? 'चेकअप देखें' : 'Browse checkups')
              }
              onAction={() => navigate('packages')}
              secondaryLabel={
                language === 'hi' ? 'प्रिस्क्रिप्शन अपलोड करें' : 'Book via prescription'
              }
              onSecondaryAction={() => openUploadPrescription()}
            />

            <AdvisorBanner
              title={
                language === 'hi'
                  ? 'सही जाँच चुनने में मदद चाहिए?'
                  : 'Not sure which tests to add?'
              }
              onCall={() => openHelp({ context: 'Cart', preselected: 'call' })}
              onCallback={() => pushNav({ type: 'callbackPage' })}
            />
          </div>
        ) : (
          <>
            {hasEligibilityIssue && firstInvalidItem && (
              <Banner
                variant="warning"
                message={itemEligibilityIssues[firstInvalidItem.id]}
                actionLabel={language === 'hi' ? 'सदस्य चुनें' : 'Choose member'}
                onAction={() =>
                  pushNav({
                    type: 'selectMembersPage',
                    packageId: firstInvalidItem.id,
                  })
                }
              />
            )}

            {/* Patient & Pincode Summary + Member Switcher + Items */}
            <div className="bg-white p-3.5 rounded-[18px] border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-2.5">
              <div className="flex items-center justify-between pb-2 border-b border-[#DCE8EA]/60 text-[12px]">
                <button
                  type="button"
                  onClick={() => pushNav({ type: 'profileSubpage', page: 'family' })}
                  className="flex items-center gap-1.5 text-[#5B7480] cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-[#0F5C6B]" />
                  <span>
                    {language === 'hi' ? 'मरीज़:' : 'Booking for:'}{' '}
                    <strong className="text-[#0B2B33]">{activePatient}</strong>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => pushNav({ type: 'locationPage' })}
                  className="text-[11.5px] font-bold text-[#0F5C6B] cursor-pointer"
                >
                  Delhi • {selectedPincode}
                </button>
              </div>

              {/* Inline member switcher */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {memberOptions.map((m) => {
                  const isActive = activePatient === m.name;
                  return (
                    <button
                      key={m.name}
                      type="button"
                      onClick={() => handleSelectCartMember(m.name)}
                      className={`px-3 py-1.5 rounded-full text-[11.5px] font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#0F5C6B] text-white border-[#0F5C6B]'
                          : 'bg-[#F3F9F9] text-[#0B2B33] border-[#DCE8EA] hover:border-[#0F5C6B]/40'
                      }`}
                    >
                      {m.name} ({m.relation})
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => pushNav({ type: 'profileSubpage', page: 'family' })}
                  className="px-3 py-1.5 rounded-full text-[11.5px] font-bold whitespace-nowrap border border-dashed border-[#0F5C6B]/40 text-[#0F5C6B] bg-white cursor-pointer"
                >
                  {language === 'hi' ? '+ नया' : '+ Add new'}
                </button>
              </div>

              <div className="flex flex-col gap-2">
                {cart.map((item) => (
                  <CartItemRow
                    key={item.id}
                    item={item}
                    eligibilityIssue={itemEligibilityIssues[item.id] || null}
                    onChooseMember={(it) =>
                      pushNav({ type: 'selectMembersPage', packageId: it.id })
                    }
                    onRemove={handleRemoveItem}
                    onOpenDetail={(it) => {
                      if (it.customTestIds?.length) {
                        pushNav({ type: 'makeYourOwnPackage' });
                        return;
                      }
                      pushNav({
                        type: it.type === 'package' ? 'packageDetail' : 'testDetail',
                        id: it.id,
                      });
                    }}
                  />
                ))}
              </div>

              {/* Earliest Report Times route trigger (C13) */}
              <button
                type="button"
                onClick={() => pushNav({ type: 'reportTimesPage' })}
                className="mt-1 px-3 py-2.5 rounded-[14px] bg-[#EAF7F4] text-[#0B3C49] flex items-center justify-between text-[12.5px] font-semibold cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#0F5C6B]" />
                  <span>
                    {language === 'hi'
                      ? `शुरुआती रिपोर्ट ${earliestReportHours} घंटे में`
                      : `Earliest reports in ${earliestReportHours} hours`}
                  </span>
                </span>
                <span className="text-[12px] font-bold text-[#0F5C6B] inline-flex items-center gap-0.5">
                  {language === 'hi' ? 'देखें' : 'View'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            </div>

            {/* Attached Prescription */}
            {attachedPrescriptionId && (
              <div className="bg-[#EAF7F4] p-3.5 rounded-[18px] border border-[#7EE0C3]/50 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    pushNav({ type: 'prescriptionStatus', recordId: attachedPrescriptionId })
                  }
                  className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#0F5C6B] text-white flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] text-[#5B7480] block">
                      {strings.journeysFlow?.attachedRxLabel || 'Attached prescription'}
                    </span>
                    <span className="text-[13px] font-bold text-[#0B3C49] block leading-snug break-normal [overflow-wrap:break-word]">
                      {attachedPrescriptionId}
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setAttachedPrescriptionId(null)}
                  className="text-[12px] font-semibold text-[#5B7480] hover:text-[#D64545] px-2 py-1 cursor-pointer shrink-0"
                >
                  {language === 'hi' ? 'हटाएं' : 'Remove'}
                </button>
              </div>
            )}

            {/* Sample Collection Mode Card */}
            <div className="bg-white p-3.5 rounded-[18px] border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-2.5">
              <span className="text-[12px] font-bold text-[#0B2B33] uppercase tracking-wide">
                {cp?.sampleCollectionTitle || 'Sample collection'}
              </span>

              {labOnlyItem ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 p-2.5 rounded-[14px] border-2 border-[#0F5C6B] bg-[#EAF7F4] text-[#0B3C49] font-bold text-[12.5px]">
                    <Check className="w-4 h-4 shrink-0" />
                    <span>{cp?.labVisit || 'Lab visit'}</span>
                  </div>
                  <p className="text-[12px] text-[#5B7480] leading-snug">
                    {language === 'hi'
                      ? `आपकी कार्ट में ${dataService.getTestName(labOnlyItem.id, language)} शामिल है, जिसकी जांच पार्टनर लैब में होती है।`
                      : `Your cart includes ${labOnlyItem.name}, which is tested at a partner lab.`}
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setCollectionMode('home')}
                      className={`min-h-[44px] py-2 px-3 rounded-[14px] text-[12.5px] flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        effectiveMode === 'home'
                          ? 'border-2 border-[#0F5C6B] bg-[#EAF7F4] text-[#0B3C49] font-bold'
                          : 'border border-[#DCE8EA] text-[#0B2B33] bg-white'
                      }`}
                    >
                      <Home className="w-4 h-4 shrink-0" />
                      <span>{cp?.homeCollection || 'Home collection'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setCollectionMode('lab')}
                      className={`min-h-[44px] py-2 px-3 rounded-[14px] text-[12.5px] flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        effectiveMode === 'lab'
                          ? 'border-2 border-[#0F5C6B] bg-[#EAF7F4] text-[#0B3C49] font-bold'
                          : 'border border-[#DCE8EA] text-[#0B2B33] bg-white'
                      }`}
                    >
                      <Building2 className="w-4 h-4 shrink-0" />
                      <span>{cp?.labVisit || 'Lab visit'}</span>
                    </button>
                  </div>

                  {effectiveMode === 'home' && (
                    <div className="pt-1">
                      {cartTotal < MIN_ORDER_FOR_FREE_HOME_COLLECTION ? (
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12px] text-[#5B7480]">
                              {cp?.addMoreToUnlock
                                ? cp.addMoreToUnlock.replace('{gap}', String(collectionCharge.gap))
                                : `Add ₹${collectionCharge.gap} more to unlock free doorstep collection`}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                navigate('tests', undefined, {
                                  type: 'cart',
                                  id: 'cart-unlock',
                                  label:
                                    cp?.unlockCollectionContextLabel ||
                                    'Unlock free doorstep collection',
                                })
                              }
                              className="text-[12px] font-bold text-[#0F5C6B] hover:underline shrink-0 cursor-pointer"
                            >
                              {cp?.addTests || 'Add tests'}
                            </button>
                          </div>
                          <div className="w-full bg-[#EAF7F4] h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-[#0F5C6B] h-full rounded-full transition-all duration-300"
                              style={{ width: `${collectionCharge.progress * 100}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-[12px] text-[#1E9E6A] font-semibold">
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span>{cp?.freeUnlocked || 'Free home collection unlocked'}</span>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Coupon & Offers Row -> Routes to B3 CouponsPage */}
            <button
              type="button"
              onClick={() => pushNav({ type: 'couponsPage' })}
              className="bg-white p-3.5 rounded-[18px] border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex items-center justify-between gap-3 text-left cursor-pointer hover:border-[#138A94]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                  <Tag className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-bold text-[#0B2B33] leading-snug">
                    {activeCouponObj
                      ? `${activeCouponObj.code} applied`
                      : language === 'hi'
                      ? 'कूपन लागू करें'
                      : 'Apply coupon'}
                  </div>
                  <div className="text-[12px] text-[#1E9E6A] font-semibold leading-snug">
                    {couponDiscount > 0
                      ? `Saving ${formatPrice(couponDiscount)} on this order`
                      : `${AVAILABLE_COUPONS.length} offers available`}
                  </div>
                </div>
              </div>
              <span className="text-[12px] font-bold text-[#0F5C6B] shrink-0">
                {activeCouponObj ? 'Change' : 'View offers'}
              </span>
            </button>

            {/* Wallet Toggle */}
            {walletBalance > 0 && (
              <div className="bg-white p-3.5 rounded-[18px] border border-[#DCE8EA] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-bold text-[#0B2B33]">
                      {language === 'hi' ? 'स्रोतस कैश का उपयोग करें' : 'Use Srotas Cash'}
                    </div>
                    <div className="text-[12px] text-[#5B7480]">
                      Available balance: {formatPrice(walletBalance)}
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={useWalletInCart}
                  onChange={(e) => setUseWalletInCart(e.target.checked)}
                  className="w-5 h-5 accent-[#0F5C6B] cursor-pointer"
                  aria-label="Use Srotas Cash"
                />
              </div>
            )}

            {/* Bill Details Card */}
            <div className="bg-white p-4 rounded-[18px] border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col">
              {totalSavings > 0 && (
                <OfferStrip
                  icon={<Sparkles className="w-4 h-4" />}
                  text={
                    cp?.totalSavings
                      ? cp.totalSavings.replace('{amount}', String(totalSavings))
                      : `You saved ${formatPrice(totalSavings)} on this order`
                  }
                  className="mb-3"
                />
              )}

              <div className="flex items-center gap-1.5 pb-2.5 mb-2.5 border-b border-[#DCE8EA]/60">
                <Receipt className="w-4 h-4 text-[#0F5C6B]" />
                <span className="font-bold text-[12px] text-[#0B2B33] uppercase tracking-wide">
                  {cp?.billDetailsTitle || 'Bill details'}
                </span>
              </div>

              <div className="flex flex-col gap-2 text-[13px]">
                <div className="flex justify-between items-center text-[#5B7480]">
                  <span>{cp?.itemTotal || 'Item total'}</span>
                  <div className="tabular-nums font-semibold text-[#0B2B33]">
                    {totalOriginalSum > cartTotal && (
                      <span className="text-[#5B7480] line-through text-[12px] mr-1.5 font-normal">
                        {formatPrice(totalOriginalSum)}
                      </span>
                    )}
                    <span>{formatPrice(cartTotal)}</span>
                  </div>
                </div>

                {couponDiscount > 0 && (
                  <div className="flex justify-between items-center text-[#1E9E6A] font-semibold">
                    <span>Coupon ({appliedCouponCode})</span>
                    <span className="tabular-nums">−{formatPrice(couponDiscount)}</span>
                  </div>
                )}

                {walletApplied > 0 && (
                  <div className="flex justify-between items-center text-[#1E9E6A] font-semibold">
                    <span>Srotas Cash</span>
                    <span className="tabular-nums">−{formatPrice(walletApplied)}</span>
                  </div>
                )}

                {effectiveMode === 'home' && (
                  <div className="flex justify-between items-center text-[#5B7480]">
                    <span>{cp?.homeCollection || 'Home collection'}</span>
                    <div className="tabular-nums font-semibold">
                      {cartTotal >= MIN_ORDER_FOR_FREE_HOME_COLLECTION ? (
                        <>
                          <span className="text-[#5B7480] line-through text-[12px] mr-1.5 font-normal">
                            ₹{HOME_COLLECTION_FEE}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#D6F3EA] text-[#167950] text-[11px] font-bold">
                            {cp?.freeBadge || 'FREE'}
                          </span>
                        </>
                      ) : (
                        <span className="text-[#0B2B33]">₹{HOME_COLLECTION_FEE}</span>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-baseline text-[15px] font-bold text-[#0B2B33] pt-3 border-t border-[#DCE8EA]/60 mt-1">
                  <span>{cp?.grandTotal || 'To pay'}</span>
                  <span className="text-[#0B3C49] font-extrabold tabular-nums font-heading text-[18px]">
                    {formatPrice(grandTotal)}
                  </span>
                </div>
              </div>
            </div>

            <PricePromiseCard />

            <AdvisorBanner
              title={language === 'hi' ? 'पैकेज पर सवाल हैं?' : 'Questions about fasting or prep?'}
              onCall={() => openHelp({ context: 'Cart', preselected: 'call' })}
              onCallback={() => openHelp({ context: 'Cart', preselected: 'callback' })}
            />

            {/* Refund Policy Link */}
            <div className="text-[11.5px] text-[#5B7480] leading-relaxed px-1">
              {cp?.cancellationLine ||
                'Cancellation: if you cancel before a collector is assigned, the collection charge is refunded in full.'}{' '}
              <button
                type="button"
                onClick={() =>
                  pushNav({ type: 'aboutSubpage', subpage: 'legal', legalDoc: 'refund' })
                }
                className="text-[#0F5C6B] underline font-semibold cursor-pointer"
              >
                {cp?.refundLink || 'Refund and cancellation policy'}
              </button>
            </div>

            {/* Attach or Upload Prescription */}
            <div className="flex flex-col items-center gap-1.5 py-1">
              {!attachedPrescriptionId &&
                prescriptionRequests.some((r) => r.status !== 'Closed' && r.status !== 'Booked') && (
                  <button
                    type="button"
                    onClick={() => {
                      const candidate =
                        prescriptionRequests.find((r) => r.status === 'Tests found') ||
                        prescriptionRequests.find(
                          (r) => r.status !== 'Closed' && r.status !== 'Booked'
                        );
                      if (candidate) setAttachedPrescriptionId(candidate.id);
                    }}
                    className="text-[12.5px] text-[#0F5C6B] hover:underline font-semibold inline-flex items-center gap-1 p-1 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>
                      {strings.prescriptionDetail?.attachExistingRx ||
                        'Attach your uploaded prescription'}
                    </span>
                  </button>
                )}
              <button
                type="button"
                onClick={() => openUploadPrescription()}
                className="text-[12.5px] text-[#0F5C6B] hover:underline font-bold inline-flex items-center gap-1.5 p-1 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>
                  {strings.upload?.haveRxLink || 'Have a prescription? Upload it'}
                </span>
              </button>
            </div>

            <ExploreMore
              context={{ type: 'cart' }}
              onSelectTest={(t) => pushNav({ type: 'testDetail', id: t.id })}
              onSelectPackage={(p) => pushNav({ type: 'packageDetail', id: p.id })}
            />
          </>
        )}
      </div>

      {cart.length > 0 && (
        <BottomActionBar
          price={grandTotal}
          mrp={totalOriginalSum > grandTotal ? totalOriginalSum : undefined}
          caption={
            effectiveMode === 'home'
              ? language === 'hi'
                ? 'होम कलेक्शन'
                : 'Home collection'
              : language === 'hi'
              ? 'लैब विज़िट'
              : 'Lab visit'
          }
          ctaLabel={
            hasEligibilityIssue
              ? catStrings?.chooseMemberShort || 'Choose member'
              : cp?.continueAction || 'Continue'
          }
          onCtaClick={() => {
            if (hasEligibilityIssue && firstInvalidItem) {
              pushNav({ type: 'selectMembersPage', packageId: firstInvalidItem.id });
              return;
            }
            pushNav({
              type: effectiveMode === 'home' ? 'selectAddressPage' : 'selectSlotPage',
            });
          }}
          withBottomNavOffset
        />
      )}
    </div>
  );
};

export default CartPage;
