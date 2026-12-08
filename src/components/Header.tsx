import React from 'react';
import { ShoppingBag, Bell, ChevronDown, User, MapPin, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import Logo from './Logo';
import { useApp, NavTab } from '../state/AppContext';

interface HeaderProps {
  onOpenCart: () => void;
  onOpenNotifications: () => void;
  onSelectTab: (tab: NavTab) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenCart,
  onOpenNotifications,
  onSelectTab,
}) => {
  const {
    user,
    activePatient,
    cart,
    selectedPincode,
    setIsLocationSheetOpen,
    openHelp,
    pushNav,
    appNotifications,
  } = useApp();
  const hasUnreadNotifications = appNotifications.some((n) => !n.read);

  // Active family member label
  const isSelf = activePatient === user.name;
  const activeLabel = isSelf ? `${user.name.split(' ')[0]} (Self)` : activePatient;

  return (
    <header className="sticky top-0 z-30 w-full bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0F5C6B]/10 px-3.5 pt-2 pb-2.5 flex flex-col gap-2 transition-all">
      {/* Top Row: Brand + Controls */}
      <div className="flex items-center justify-between w-full">
        {/* Left: Brand Lockup */}
        <div
          onClick={() => onSelectTab('home')}
          className="flex items-center cursor-pointer select-none"
        >
          <Logo variant="lockup" size={26} />
        </div>

        {/* Right: Help, Bell & Cart */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openHelp({ context: 'Header • General Help' })}
            className="p-1.5 rounded-full hover:bg-[#E7F4F6] text-[#102027] transition-all cursor-pointer"
            aria-label="Help"
            title="Help"
          >
            <HelpCircle className="w-5 h-5 text-[#102027]" strokeWidth={1.75} />
          </button>

          {/* Notifications Bell */}
          <button
            type="button"
            onClick={onOpenNotifications}
            className="relative p-1.5 rounded-full hover:bg-[#E7F4F6] text-[#102027] transition-all cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5 text-[#102027]" strokeWidth={1.75} />
            {hasUnreadNotifications && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#B9382C] ring-2 ring-white" />
            )}
          </button>

          {/* Cart Icon */}
          <button
            type="button"
            onClick={onOpenCart}
            className="relative p-1.5 rounded-full hover:bg-[#E7F4F6] text-[#0F5C6B] transition-all cursor-pointer"
            aria-label="View Cart"
          >
            <ShoppingBag className="w-5 h-5 text-[#0F5C6B]" strokeWidth={1.75} />
            {cart.length > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                key={cart.length}
                className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B9382C] text-white text-[10px] font-extrabold flex items-center justify-center shadow-sm tabular-nums"
              >
                {cart.length}
              </motion.span>
            )}
          </button>
        </div>
      </div>

      {/* Sub Row: Location Chip & Patient Switcher (Both full-page routes) */}
      <div className="flex items-center gap-2 w-full">
        <button
          type="button"
          onClick={() => setIsLocationSheetOpen(true)}
          className="flex-1 flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#E7F4F6]/60 border border-[#0F5C6B]/15 text-[#0F5C6B] text-xs font-semibold transition-all shadow-[0_1px_2px_rgba(0,0,0,0.02)] min-w-0 cursor-pointer"
          title="Serviceable area Delhi"
        >
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-[#0F5C6B] shrink-0" />
            <span className="truncate font-bold">Delhi - {selectedPincode}</span>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-[#0F5C6B]/70 shrink-0 ml-1" />
        </button>

        <button
          type="button"
          onClick={() => pushNav({ type: 'profileSubpage', page: 'family' })}
          className="flex-1 flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-[#E7F4F6] hover:bg-[#E7F4F6]/80 border border-[#0F5C6B]/15 text-[#0F5C6B] text-xs font-semibold transition-all min-w-0 cursor-pointer"
          title="Switch active patient"
        >
          <div className="flex items-center gap-1.5 truncate">
            <User className="w-3.5 h-3.5 text-[#0F5C6B] shrink-0" />
            <span className="truncate">{activeLabel}</span>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-[#0F5C6B]/70 shrink-0 ml-1" />
        </button>
      </div>
    </header>
  );
};

export default Header;
