import React, { useState, useEffect } from 'react';
import { Home, Stethoscope, HeartPulse, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp, NavTab } from '../state/AppContext';
import { isSathiNewBadgeActive } from '../config/features';

export type { NavTab };

interface NavIconProps {
  className?: string;
  strokeWidth?: number;
}

const SathiBubbleIcon: React.FC<NavIconProps> = ({ className = 'w-5 h-5', strokeWidth = 1.75 }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.45 0-2.82-.36-4.02-1L3 21l2-5.48A8.46 8.46 0 0 1 4 11.5a8.5 8.5 0 1 1 17 0Z" />
    <path d="M12.5 7.25 13.4 9.6l2.35.9-2.35.9-.9 2.35-.9-2.35-2.35-.9 2.35-.9.9-2.35Z" />
  </svg>
);

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  isSlim?: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  isSlim = false,
}) => {
  const { language } = useApp();
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  // Keyboard open detection via visualViewport
  useEffect(() => {
    const handleViewportResize = () => {
      if (window.visualViewport) {
        const isShrunk = window.innerHeight - window.visualViewport.height > 120;
        setIsKeyboardOpen(isShrunk);
      }
    };

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleViewportResize);
      return () => {
        window.visualViewport?.removeEventListener('resize', handleViewportResize);
      };
    }
  }, []);

  const showSathiNewBadge = isSathiNewBadgeActive();

  const tabs: Array<{
    id: NavTab;
    labelEn: string;
    labelHi: string;
    icon: React.ComponentType<NavIconProps>;
    badge?: string;
  }> = [
    { id: 'home', labelEn: 'Home', labelHi: 'होम', icon: Home },
    { id: 'doctors', labelEn: 'Doctors', labelHi: 'डॉक्टर', icon: Stethoscope }, // needs translator review
    {
      id: 'sathi',
      labelEn: 'Sathi',
      labelHi: 'साथी', // needs translator review
      icon: SathiBubbleIcon,
      badge: showSathiNewBadge ? (language === 'hi' ? 'नया' : 'New') : undefined, // needs translator review
    },
    { id: 'myHealth', labelEn: 'My Health', labelHi: 'माई हेल्थ', icon: HeartPulse },
    { id: 'profile', labelEn: 'Profile', labelHi: 'प्रोफ़ाइल', icon: User },
  ];

  return (
    <nav
      className={`fixed bottom-3 left-0 right-0 z-40 flex justify-center pointer-events-none pb-[env(safe-area-inset-bottom,0px)] px-3 transition-transform duration-300 ease-out ${
        isKeyboardOpen ? 'translate-y-full opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
      }`}
      aria-label="Bottom navigation"
    >
      <div
        className={`w-full max-w-[456px] bg-white/95 backdrop-blur-xl rounded-full border border-[#0F5C6B]/12 shadow-[0_8px_24px_rgba(16,32,39,0.12)] flex items-center justify-between pointer-events-auto transition-all duration-200 ${
          isSlim ? 'h-[64px] p-1.5 px-2' : 'h-[72px] p-1.5 px-2'
        }`}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          const label = language === 'hi' ? tab.labelHi : tab.labelEn;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`relative flex-1 h-full flex flex-col items-center justify-center rounded-full transition-colors select-none cursor-pointer px-1 ${
                isActive ? 'text-white' : 'text-[#5A7078] hover:text-[#102027]'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              {/* Active Gliding Teal Capsule */}
              {isActive && (
                <motion.div
                  layoutId="activeTabPill"
                  className="absolute inset-0.5 rounded-full bg-[#0F5C6B]"
                  style={{
                    boxShadow: '0 4px 12px rgba(15, 92, 107, 0.28)',
                  }}
                  transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                />
              )}

              {/* Content */}
              <div className="relative z-10 flex flex-col items-center justify-center gap-0.5">
                <div className="relative">
                  <Icon
                    className={isSlim ? 'w-4 h-4' : 'w-5 h-5'}
                    strokeWidth={isActive ? 2.1 : 1.75}
                  />
                  {tab.badge && !isActive && (
                    <span className="absolute -top-1.5 -right-4 px-1 py-[1px] rounded-full bg-[#0F5C6B] text-white text-[8.5px] font-bold leading-none">
                      {tab.badge}
                    </span>
                  )}
                </div>
                <span
                  className={`tracking-tight leading-none truncate max-w-full ${
                    isSlim ? 'text-[10.5px]' : 'text-[11px]'
                  } ${isActive ? 'font-bold' : 'font-semibold'}`}
                >
                  {label}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
