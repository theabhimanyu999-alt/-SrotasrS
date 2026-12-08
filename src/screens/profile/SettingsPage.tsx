import React, { useState } from 'react';
import { Bell, Download, Globe, ShieldCheck, Stethoscope, Sun, Trash2 } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { brand } from '../../config/brand';
import { Banner, Chip, Header, ListRow } from '../../components/ui';

export const SettingsPage: React.FC = () => {
  const { language, theme, setTheme, pushNav, popNav } = useApp();
  const [tapCount, setTapCount] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  const handleVersionTap = () => {
    const next = tapCount + 1;
    if (next >= 7) {
      setTapCount(0);
      pushNav({ type: 'assetCheck' });
    } else {
      setTapCount(next);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
      <Header
        variant="plain"
        title={language === 'hi' ? 'सेटिंग्स' : 'Settings'}
        subtitle="Language, alerts, appearance & privacy"
        onBack={popNav}
      />

      <div className="px-4 py-4 flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-[12px] font-bold text-[#5B7480] uppercase tracking-wider px-1">
            Preferences
          </span>
          <ListRow
            icon={<Globe className="w-5 h-5" />}
            title={language === 'hi' ? 'भाषा' : 'Language'}
            subtitle={language === 'hi' ? 'हिन्दी (Hindi)' : 'English'}
            onClick={() => pushNav({ type: 'languagePage' })}
          />
          <ListRow
            icon={<Bell className="w-5 h-5" />}
            title={language === 'hi' ? 'सूचना प्राथमिकताएं' : 'Notification Preferences'}
            subtitle="Order updates, report ready alerts, WhatsApp"
            onClick={() => pushNav({ type: 'profileSubpage', page: 'notifications' })}
          />
        </div>

        {/* Appearance inline selector */}
        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[14px] font-bold text-[#0B2B33]">
            <Sun className="w-4 h-4 text-[#0F5C6B]" />
            <span>{language === 'hi' ? 'थीम' : 'Appearance'}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {([
              { id: 'light', label: 'Light' },
              { id: 'dark', label: 'Dark' },
              { id: 'system', label: 'System default' },
            ] as const).map((opt) => (
              <Chip
                key={opt.id}
                label={opt.label}
                variant="choice"
                selected={theme === opt.id}
                onClick={() => setTheme(opt.id)}
              />
            ))}
          </div>
        </div>

        {/* Privacy & Data Controls */}
        <div className="flex flex-col gap-2">
          <span className="text-[12px] font-bold text-[#5B7480] uppercase tracking-wider px-1">
            Data & Privacy
          </span>
          <ListRow
            icon={<Download className="w-5 h-5" />}
            title="Download my health data"
            subtitle="Request a copy of reports, bookings and records"
            onClick={() => setNotice('Your health data export request has been queued.')}
          />
          <ListRow
            icon={<ShieldCheck className="w-5 h-5" />}
            title="Privacy & Legal Policies"
            subtitle="Terms, privacy promise, refund policy"
            onClick={() => pushNav({ type: 'aboutSubpage', subpage: 'legal', legalDoc: 'privacy' })}
          />
          <ListRow
            icon={<Trash2 className="w-5 h-5 text-[#D64545]" />}
            title="Delete account request"
            subtitle="Permanently remove profile and saved records"
            onClick={() =>
              setNotice('To delete your account safely, our care team verifies ownership on +91 11 4012 3456.')
            }
          />
        </div>

        {/* Clinic Operations & Onboarding */}
        <div className="flex flex-col gap-2">
          <span className="text-[12px] font-bold text-[#5B7480] uppercase tracking-wider px-1">
            Clinic Operations
          </span>
          <ListRow
            icon={<Stethoscope className="w-5 h-5" />}
            title="Clinic & Doctor Admin"
            subtitle="Doctor onboarding, schedules, Clinic Desk & settings (/admin)"
            onClick={() => pushNav({ type: 'adminPortal' })}
          />
        </div>

        {notice && <Banner variant="info" message={notice} />}

        <div className="pt-4 text-center flex flex-col items-center gap-1">
          <button
            type="button"
            onClick={handleVersionTap}
            className="text-[12px] font-semibold text-[#5B7480] px-3 py-1 rounded-full hover:bg-[#EAF7F4] cursor-pointer tabular-nums"
          >
            {brand.name} v2.4.1 (Build 428)
          </button>
          {tapCount > 0 && tapCount < 7 && (
            <span className="text-[11px] text-[#0F5C6B] font-semibold">
              {tapCount}/7 taps for Asset Check
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
