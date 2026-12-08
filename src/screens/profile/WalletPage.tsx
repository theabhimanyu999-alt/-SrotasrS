import React from 'react';
import { ArrowDownLeft, Gift, Wallet } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { formatPrice } from '../../utils/formatters';
import { Button, Header, OfferStrip, StreamLines } from '../../components/ui';

export const WalletPage: React.FC = () => {
  const { strings, walletBalance, openShare, popNav, pushNav } = useApp();
  const homeStrings = strings.home;

  const cashBucket = Math.round(walletBalance * 0.6);
  const promoBucket = Math.max(0, walletBalance - cashBucket);

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
      <Header
        variant="plain"
        title={homeStrings.walletTitle || 'Srotas Cash Wallet'}
        onBack={popNav}
      />

      <div className="px-4 py-4 flex flex-col gap-4">
        <div
          className="relative overflow-hidden rounded-[22px] p-5 text-white shadow-[var(--shadow-e2)]"
          style={{ background: 'var(--gradient-header)' }}
        >
          <StreamLines />
          <div className="relative z-10 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-bold uppercase tracking-wider text-[#D6F3EA]">
                {homeStrings.walletBalanceLabel || 'Available balance'}
              </span>
              <Wallet className="w-5 h-5 text-[#7EE0C3]" />
            </div>
            <div className="text-[32px] font-extrabold font-heading tabular-nums">
              {formatPrice(walletBalance)}
            </div>
            <p className="text-[12.5px] text-white/85 leading-relaxed">
              {homeStrings.walletDesc || 'Redeem Srotas Cash automatically on your next lab test or package.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-[18px] p-3.5 border border-[#DCE8EA]">
            <span className="text-[11px] font-semibold text-[#5B7480]">Srotas Cash</span>
            <div className="text-[18px] font-extrabold text-[#0B3C49] tabular-nums mt-0.5">
              {formatPrice(cashBucket)}
            </div>
            <span className="text-[11px] text-[#1E9E6A] font-medium">No expiry</span>
          </div>
          <div className="bg-white rounded-[18px] p-3.5 border border-[#DCE8EA]">
            <span className="text-[11px] font-semibold text-[#5B7480]">Promo Cash</span>
            <div className="text-[18px] font-extrabold text-[#0B3C49] tabular-nums mt-0.5">
              {formatPrice(promoBucket)}
            </div>
            <span className="text-[11px] text-[#5B7480] font-medium">Valid 90 days</span>
          </div>
        </div>

        <OfferStrip
          text={homeStrings.referEarnSub || 'Refer friends and earn ₹200 Srotas Cash on their first booking.'}
          actionLabel="Invite"
          onAction={() => openShare()}
        />

        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex flex-col gap-3">
          <h3 className="text-[13px] font-bold text-[#0B2B33]">Recent wallet activity</h3>
          <div className="flex items-center justify-between text-[13px] py-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[12px] bg-[#D6F3EA] text-[#1E9E6A] flex items-center justify-center">
                <ArrowDownLeft className="w-4 h-4" />
              </div>
              <div>
                <div className="font-semibold text-[#0B2B33]">Welcome bonus credit</div>
                <div className="text-[11.5px] text-[#5B7480]">Credited to your wallet</div>
              </div>
            </div>
            <span className="font-bold text-[#1E9E6A] tabular-nums">+{formatPrice(walletBalance)}</span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Button variant="primary" fullWidth onClick={() => openShare()}>
            <Gift className="w-4 h-4" />
            <span>{homeStrings.walletInviteCta || 'Refer & Earn'}</span>
          </Button>
          <Button variant="secondary" fullWidth onClick={() => pushNav({ type: 'cartPage' })}>
            Apply in My Cart
          </Button>
        </div>
      </div>
    </div>
  );
};

export default WalletPage;
