import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  Wallet,
  CreditCard,
  Smartphone,
  Landmark,
  Banknote,
  Building2,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import dataService, { TestItem, PackageItem } from '../../data/dataService';
import {
  getCollectionCharge,
  MIN_ORDER_FOR_FREE_HOME_COLLECTION,
  HOME_COLLECTION_FEE,
} from '../../config/policy';
import prescriptionConfig from '../../config/prescription';
import PrescriptionStepper from './PrescriptionStepper';
import { formatPrice } from '../../utils/formatters';

interface S6ReviewPayScreenProps {
  selectedTests: TestItem[];
  switchedPackage: PackageItem | null;
  patientName: string;
  slotLabel: string;
  useWallet: boolean;
  paymentMethod: 'upi' | 'card' | 'netbanking' | 'pay_at_collection';
  onToggleWallet: (use: boolean) => void;
  onSelectPaymentMethod: (m: 'upi' | 'card' | 'netbanking' | 'pay_at_collection') => void;
  onBack: () => void;
  onConfirmBooking: (finalPayable: number, collectionFee: number, partnerOnly: boolean) => void;
}

export const S6ReviewPayScreen: React.FC<S6ReviewPayScreenProps> = ({
  selectedTests,
  switchedPackage,
  patientName,
  slotLabel,
  useWallet,
  paymentMethod,
  onToggleWallet,
  onSelectPaymentMethod,
  onBack,
  onConfirmBooking,
}) => {
  const { strings, walletBalance } = useApp();
  const t = strings.rxFlow.s6;
  const rxT = strings.rxFlow;

  const allPartnerOnly = useMemo(() => {
    if (switchedPackage) return dataService.isPartnerOnly(switchedPackage);
    return selectedTests.length > 0 && selectedTests.every((test) => dataService.isPartnerOnly(test));
  }, [switchedPackage, selectedTests]);

  const separateSum = useMemo(
    () => selectedTests.reduce((acc, item) => acc + item.price, 0),
    [selectedTests]
  );

  const itemsTotal = switchedPackage ? switchedPackage.price : separateSum;
  const packageSavings = switchedPackage ? Math.max(0, separateSum - switchedPackage.price) : 0;

  const collectionCharge = useMemo(
    () =>
      getCollectionCharge({
        mode: allPartnerOnly ? 'lab' : 'home',
        orderValue: itemsTotal,
        homeAvailable: !allPartnerOnly,
      }),
    [allPartnerOnly, itemsTotal]
  );

  const beforeWalletTotal = itemsTotal + collectionCharge.fee;
  const walletUsed = useWallet ? Math.min(walletBalance, beforeWalletTotal) : 0;
  const finalPayable = Math.max(0, beforeWalletTotal - walletUsed);

  const itemCount = switchedPackage ? 1 : selectedTests.length;

  const methods: Array<{
    id: 'upi' | 'card' | 'netbanking' | 'pay_at_collection';
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: 'upi', label: t.upiMethod, icon: <Smartphone className="w-4 h-4" /> },
    { id: 'card', label: t.cardMethod, icon: <CreditCard className="w-4 h-4" /> },
    { id: 'netbanking', label: t.netbankingMethod, icon: <Landmark className="w-4 h-4" /> },
  ];

  if (prescriptionConfig.payAtCollection && !allPartnerOnly) {
    methods.push({
      id: 'pay_at_collection',
      label: t.payAtCollectionMethod,
      icon: <Banknote className="w-4 h-4" />,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center bg-[#F4FAFA]">
      <div className="w-full max-w-[430px] h-full flex flex-col bg-[#F4FAFA] shadow-2xl overflow-hidden">
        {/* Top Bar */}
        <div className="bg-white px-4 pt-3.5 pb-2.5 flex items-center justify-between gap-2 border-b border-gray-100">
          <button
            type="button"
            onClick={onBack}
            aria-label={rxT.back}
            className="w-11 h-11 rounded-full hover:bg-gray-100 text-[#0C6478] flex items-center justify-center cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-[17px] font-extrabold text-[#213A58] font-heading truncate">
            {t.title}
          </h2>
          <div className="w-11" />
        </div>

        <PrescriptionStepper
          current={3}
          labels={{
            scan: rxT.stepperScan,
            tests: rxT.stepperTests,
            book: rxT.stepperBook,
          }}
        />

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3.5 pb-28">
          {/* Items Summary Card */}
          <div className="bg-white rounded-[22px] p-4 border border-[#0C6478]/12 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13.5px] font-extrabold text-[#213A58]">
                {t.testsHeading.replace('{count}', String(itemCount))}
              </span>
              <span className="text-[11.5px] font-bold text-[#0C6478]">
                {t.patientLine.replace('{name}', patientName)}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#5B7186]">
              {allPartnerOnly && <Building2 className="w-3.5 h-3.5 text-[#0F5C6B] shrink-0" />}
              <span>
                {allPartnerOnly
                  ? t.collectionPartner
                  : t.collectionAt.replace('{slot}', slotLabel)}
              </span>
            </div>

            <div className="pt-2 border-t border-gray-100 flex flex-col gap-1.5">
              {switchedPackage ? (
                <div className="flex items-center justify-between text-[13px] font-bold text-[#213A58]">
                  <span className="truncate pr-2">{switchedPackage.name}</span>
                  <span className="tabular-nums shrink-0">{formatPrice(switchedPackage.price)}</span>
                </div>
              ) : (
                selectedTests.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between text-[12.5px] text-[#213A58] gap-2"
                  >
                    <span className="font-semibold leading-snug">{item.name}</span>
                    <span className="font-bold tabular-nums shrink-0">{formatPrice(item.price)}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Bill Breakdown */}
          <div className="bg-white rounded-[22px] p-4 border border-[#0C6478]/12 flex flex-col gap-2.5">

            <div className="flex items-center justify-between text-[13px] text-[#5B7186]">
              <span>{t.itemTotal}</span>
              <span className="font-bold text-[#213A58] tabular-nums">{formatPrice(itemsTotal)}</span>
            </div>

            {packageSavings > 0 && (
              <div className="flex items-center justify-between text-[13px] text-[#1E9E6A]">
                <span className="font-semibold">{t.packageSaving}</span>
                <span className="font-extrabold tabular-nums">-{formatPrice(packageSavings)}</span>
              </div>
            )}

            {!allPartnerOnly && (
              <div className="flex items-center justify-between text-[13px] text-[#5B7186]">
                <span>{t.collectionFeeLabel}</span>
                {collectionCharge.fee === 0 ? (
                  <span className="inline-flex items-center">
                    <span className="line-through text-gray-400 mr-1.5 font-normal">
                      {formatPrice(HOME_COLLECTION_FEE)}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#D6F3EA] text-[#167950] text-[11px] font-bold">
                      {t.freeLabel}
                    </span>
                  </span>
                ) : (
                  <span className="font-bold text-[#213A58] tabular-nums">
                    {formatPrice(collectionCharge.fee)}
                  </span>
                )}
              </div>
            )}

            {walletUsed > 0 && (
              <div className="flex items-center justify-between text-[13px] text-[#1E9E6A]">
                <span className="font-semibold">{t.walletHeading}</span>
                <span className="font-extrabold tabular-nums">-{formatPrice(walletUsed)}</span>
              </div>
            )}

            <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between">
              <span className="text-[14.5px] font-extrabold text-[#213A58]">{t.totalPayable}</span>
              <span className="text-[18px] font-black text-[#0C6478] tabular-nums">
                {formatPrice(finalPayable)}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5B7186]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#1E9E6A] shrink-0" />
              <span>{t.noSurprisesNote}</span>
            </div>
          </div>

          {/* Wallet Toggle */}
          {walletBalance > 0 && (
            <label className="bg-white rounded-2xl p-3.5 border border-[#0C6478]/12 flex items-center justify-between gap-3 cursor-pointer">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
                  <Wallet className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-extrabold text-[#213A58]">{t.walletApply}</div>
                  <div className="text-[11px] text-[#5B7186]">
                    {t.walletAvailable.replace('{balance}', String(walletBalance))}
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={useWallet}
                onChange={(e) => onToggleWallet(e.target.checked)}
                className="w-5 h-5 accent-[#0C6478] rounded shrink-0"
              />
            </label>
          )}

          {/* Payment Methods */}
          {!allPartnerOnly && (
            <div className="bg-white rounded-[22px] p-4 border border-[#0C6478]/12 flex flex-col gap-2">
              <h3 className="text-[13.5px] font-extrabold text-[#213A58] mb-1">
                {t.paymentHeading}
              </h3>
              {methods.map((m) => {
                const selected = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectPaymentMethod(m.id)}
                    className={`min-h-[44px] px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-3 text-left cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#EAF6F6] border-[#0C6478] text-[#0C6478]'
                        : 'bg-[#F8FBFB] border-gray-200 text-[#213A58]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 text-[13px] font-bold">
                      {m.icon}
                      <span>{m.label}</span>
                    </span>
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        selected ? 'border-[#0C6478]' : 'border-gray-300'
                      }`}
                    >
                      {selected && <span className="w-2 h-2 rounded-full bg-[#0C6478]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Sticky Bottom CTA */}
        <div className="p-4 bg-white border-t border-gray-100">
          <button
            type="button"
            onClick={() => onConfirmBooking(finalPayable, collectionCharge.fee, allPartnerOnly)}
            className="w-full h-12 rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-extrabold text-[14.5px] flex items-center justify-center shadow-md active:scale-[0.99] transition-transform cursor-pointer"
          >
            {allPartnerOnly
              ? t.confirmCallbackBtn
              : t.confirmBookingBtn.replace('{total}', String(finalPayable))}
          </button>
        </div>
      </div>
    </div>
  );
};

export default S6ReviewPayScreen;
