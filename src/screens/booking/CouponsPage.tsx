import React, { useState } from 'react';
import { Check, Tag } from 'lucide-react';
import { AVAILABLE_COUPONS, useApp } from '../../state/AppContext';
import { formatPrice } from '../../utils/formatters';
import { Banner, Button, Header, OfferStrip } from '../../components/ui';

export const CouponsPage: React.FC = () => {
  const {
    cartTotal,
    appliedCouponCode,
    setAppliedCouponCode,
    popNav,
    language,
  } = useApp();

  const [codeInput, setCodeInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleApplyCode = (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return;
    const found = AVAILABLE_COUPONS.find((c) => c.code === code);
    if (!found) {
      setErrorMsg('Coupon code not recognised. Choose one of the offers below.');
      return;
    }
    if (cartTotal < found.minOrder) {
      setErrorMsg(`Add ${formatPrice(found.minOrder - cartTotal)} more to apply ${found.code}.`);
      return;
    }
    setErrorMsg(null);
    setAppliedCouponCode(found.code);
    popNav();
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-36">
      <Header
        variant="plain"
        title={language === 'hi' ? 'कूपन और ऑफ़र' : 'Coupons & Offers'}
        subtitle={`Cart value: ${formatPrice(cartTotal)}`}
        onBack={popNav}
      />

      <div className="px-4 py-4 flex flex-col gap-4">
        {/* Manual Code Input */}
        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-2.5">
          <label className="text-[12.5px] font-bold text-[#0B2B33]">
            {language === 'hi' ? 'कूपन कोड दर्ज करें' : 'Have a coupon code?'}
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={codeInput}
              onChange={(e) => {
                setCodeInput(e.target.value.toUpperCase());
                setErrorMsg(null);
              }}
              placeholder="e.g. SROTAS15"
              className="flex-1 min-h-[44px] px-3.5 rounded-[14px] border border-[#DCE8EA] text-[13.5px] font-semibold uppercase text-[#0B2B33] focus:outline-none focus:border-[#0F5C6B]"
            />
            <Button
              variant="primary"
              onClick={() => handleApplyCode(codeInput)}
              disabled={!codeInput.trim()}
              className="min-h-[44px] px-5"
            >
              {language === 'hi' ? 'लागू करें' : 'Apply'}
            </Button>
          </div>
          {errorMsg && <Banner variant="warning" message={errorMsg} />}
        </div>

        {appliedCouponCode && (
          <OfferStrip
            text={`${appliedCouponCode} is currently applied to your cart.`}
            actionLabel="Remove"
            onAction={() => setAppliedCouponCode(null)}
          />
        )}

        {/* Coupon Cards */}
        <div className="flex flex-col gap-3">
          <h3 className="text-[12px] font-bold text-[#5B7480] uppercase tracking-wider px-1">
            {language === 'hi' ? 'उपलब्ध कूपन' : 'Available Coupons'}
          </h3>
          {AVAILABLE_COUPONS.map((c) => {
            const eligible = cartTotal >= c.minOrder;
            const isApplied = appliedCouponCode === c.code;
            const potentialSavings = c.flatDiscount
              ? c.flatDiscount
              : Math.min(c.maxDiscount || 9999, Math.round((cartTotal * (c.discountPct || 0)) / 100));

            return (
              <div
                key={c.code}
                className={`bg-white rounded-[18px] p-4 border shadow-[var(--shadow-e1)] flex flex-col gap-2.5 ${
                  isApplied ? 'border-[#0F5C6B] bg-[#EAF7F4]/40' : 'border-[#DCE8EA]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-[10px] bg-[#EAF7F4] border border-dashed border-[#0F5C6B] text-[#0B3C49] text-[12px] font-extrabold tracking-wide inline-flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5 text-[#0F5C6B]" />
                      {c.code}
                    </span>
                    {eligible && (
                      <span className="text-[12px] font-bold text-[#1E9E6A]">
                        Save {formatPrice(potentialSavings)}
                      </span>
                    )}
                  </div>

                  {isApplied ? (
                    <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[#1E9E6A]">
                      <Check className="w-4 h-4" />
                      Applied
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!eligible}
                      onClick={() => handleApplyCode(c.code)}
                      className={`text-[12.5px] font-bold px-3.5 py-1.5 rounded-full transition-colors ${
                        eligible
                          ? 'bg-[#0F5C6B] text-white cursor-pointer'
                          : 'bg-[#F3F9F9] text-[#5B7480] cursor-not-allowed'
                      }`}
                    >
                      {eligible ? 'Apply' : 'Locked'}
                    </button>
                  )}
                </div>

                <div>
                  <div className="text-[14px] font-bold text-[#0B2B33]">
                    {language === 'hi' ? c.titleHi : c.titleEn}
                  </div>
                  <p className="text-[12px] text-[#5B7480] mt-0.5">
                    {language === 'hi' ? c.descHi : c.descEn}
                  </p>
                  {!eligible && (
                    <p className="text-[11.5px] font-semibold text-[#D64545] mt-1">
                      Add {formatPrice(c.minOrder - cartTotal)} more to unlock
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CouponsPage;
