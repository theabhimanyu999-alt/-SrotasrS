import React from 'react';
import { HelpCircle } from 'lucide-react';
import { useApp } from '../../state/AppContext';

export const HelpPill: React.FC = () => {
  const { currentNavScreen, isHelpSheetOpen, openHelp, language } = useApp();

  const isBookingTracker =
    currentNavScreen?.type === 'bookingsPage' || currentNavScreen?.type === 'orderDetail';

  if (isHelpSheetOpen || !isBookingTracker) {
    return null;
  }

  return (
    <aside
      aria-label="Patient support touchpoint"
      className="fixed left-0 right-0 z-40 flex justify-center pointer-events-none transition-all duration-300 ease-out bottom-[calc(88px+max(0.5rem,env(safe-area-inset-bottom,0px)))]"
    >
      <div className="w-full max-w-[456px] relative px-4 pointer-events-none flex justify-start">
        <button
          type="button"
          onClick={() => openHelp({ context: 'Bookings • Order Tracker' })}
          aria-label={language === 'hi' ? 'सहायता' : 'Help'}
          title={language === 'hi' ? 'सहायता' : 'Help'}
          className="pointer-events-auto w-10 h-10 rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white shadow-[0_4px_16px_rgba(12,100,120,0.32)] border border-white/25 flex items-center justify-center transition-all cursor-pointer select-none active:scale-95"
        >
          <HelpCircle className="w-5 h-5 text-white" />
        </button>
      </div>
    </aside>
  );
};

export default HelpPill;
