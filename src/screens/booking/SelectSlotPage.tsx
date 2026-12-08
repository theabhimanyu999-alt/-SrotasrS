import React, { useMemo } from 'react';
import { Building2, Calendar, Clock, Home, MapPin } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import dataService from '../../data/dataService';
import { formatUiDate } from '../../utils/formatters';
import { useOverlay } from '../../state/OverlayContext';
import {
  Banner,
  BottomActionBar,
  Chip,
  Header,
} from '../../components/ui';

export const SelectSlotPage: React.FC = () => {
  const {
    cart,
    collectionMode,
    savedAddresses,
    bookingDraft,
    updateBookingDraft,
    pushNav,
    popNav,
    language,
  } = useApp();
  const { showFastingConflict } = useOverlay();

  const homeSlots = useMemo(() => dataService.getHomeSlots(), []);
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
  const activeAddress =
    savedAddresses.find((a) => a.id === bookingDraft.selectedAddressId) ||
    savedAddresses.find((a) => a.isDefault) ||
    savedAddresses[0];

  const dates = useMemo(() => {
    const out: Array<{ label: string; sub: string }> = [];
    const base = new Date();
    for (let i = 0; i < 4; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const dayLabel =
        i === 0
          ? language === 'hi'
            ? 'आज'
            : 'Today'
          : i === 1
          ? language === 'hi'
            ? 'कल'
            : 'Tomorrow'
          : d.toLocaleDateString('en-IN', { weekday: 'short' });
      const dateStr = formatUiDate(d);
      out.push({ label: dayLabel, sub: dateStr });
    }
    return out;
  }, [language]);

  const hasFastingItems = useMemo(
    () =>
      cart.some((c) => {
        const f = (c.fasting || '').toLowerCase();
        return f.includes('h') || f.includes('fasting') || f.includes('hour');
      }),
    [cart]
  );

  const slotsList =
    effectiveMode === 'home'
      ? homeSlots
      : ['08:00-10:00', '10:00-12:00', '12:00-14:00', '16:00-18:00'];

  const handleSelectSlot = (slot: string) => {
    const isLateSlot = slot.startsWith('10') || slot.startsWith('11') || slot.includes('12') || slot.includes('16');
    if (isLateSlot && hasFastingItems) {
      showFastingConflict(
        cart.map((c) => c.name),
        () => updateBookingDraft({ selectedSlot: '07:00-08:00' }),
        () => updateBookingDraft({ selectedSlot: slot })
      );
    } else {
      updateBookingDraft({ selectedSlot: slot });
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-40">
      <Header
        variant="plain"
        title={language === 'hi' ? 'तारीख और समय स्लॉट चुनें' : 'Select Date & Slot'}
        subtitle={effectiveMode === 'home' ? 'Home sample collection' : 'Partner lab visit'}
        onBack={popNav}
      />

      <div className="px-4 py-4 flex flex-col gap-4">
        {/* Address or Centre Summary */}
        {effectiveMode === 'home' ? (
          <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                <Home className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[12px] font-bold text-[#5B7480] uppercase">
                  Collection address
                </div>
                <div className="text-[13.5px] font-bold text-[#0B2B33] truncate">
                  {activeAddress
                    ? `${activeAddress.addressLine}, ${activeAddress.locality} (${activeAddress.pincode})`
                    : 'A-12, Green Park, New Delhi 110016'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => pushNav({ type: 'selectAddressPage' })}
              className="text-[12.5px] font-bold text-[#0F5C6B] shrink-0 cursor-pointer"
            >
              Change
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex flex-col gap-2.5">
            <div className="flex items-center gap-2 text-[12.5px] font-bold text-[#0B2B33]">
              <Building2 className="w-4 h-4 text-[#0F5C6B]" />
              <span>Select partner lab centre</span>
            </div>
            <div className="flex flex-col gap-2">
              {centres.map((c) => {
                const active = bookingDraft.selectedCentreId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => updateBookingDraft({ selectedCentreId: c.id })}
                    className={`p-3 rounded-[14px] border text-left transition-all cursor-pointer ${
                      active
                        ? 'border-2 border-[#0F5C6B] bg-[#EAF7F4]/50'
                        : 'border-[#DCE8EA] bg-white'
                    }`}
                  >
                    <div className="text-[13.5px] font-bold text-[#0B2B33]">{c.name}</div>
                    <div className="text-[12px] text-[#5B7480] mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span>{c.address}</span>
                    </div>
                    <div className="text-[11px] font-semibold text-[#0F5C6B] mt-1">
                      Metro: {c.metro} • {c.hours}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {hasFastingItems && (
          <Banner
            variant="info"
            title="Fasting recommended for morning slots"
            message="One or more tests in your cart require 10–12 hours of overnight fasting. Early slots between 6:30 AM and 9:00 AM are ideal."
          />
        )}

        {/* Date Picker */}
        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[13px] font-bold text-[#0B2B33]">
            <Calendar className="w-4 h-4 text-[#0F5C6B]" />
            <span>{language === 'hi' ? 'तारीख चुनें' : 'Select date'}</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {dates.map((d, idx) => {
              const active = bookingDraft.selectedDateIndex === idx;
              return (
                <button
                  key={d.label}
                  type="button"
                  onClick={() =>
                    updateBookingDraft({ selectedDateIndex: idx, selectedDateLabel: d.sub })
                  }
                  className={`p-2.5 rounded-[14px] border text-center transition-all cursor-pointer ${
                    active
                      ? 'border-2 border-[#0F5C6B] bg-[#0F5C6B] text-white'
                      : 'border-[#DCE8EA] bg-white text-[#0B2B33]'
                  }`}
                >
                  <div className="text-[12.5px] font-bold">{d.label}</div>
                  <div
                    className={`text-[11px] mt-0.5 ${
                      active ? 'text-[#D6F3EA]' : 'text-[#5B7480]'
                    }`}
                  >
                    {d.sub}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Slot Grid */}
        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[13px] font-bold text-[#0B2B33]">
            <Clock className="w-4 h-4 text-[#0F5C6B]" />
            <span>{language === 'hi' ? 'समय स्लॉट चुनें' : 'Choose collection slot'}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {slotsList.map((slot) => (
              <Chip
                key={slot}
                label={slot}
                variant="choice"
                selected={bookingDraft.selectedSlot === slot}
                onClick={() => handleSelectSlot(slot)}
                className="justify-center"
              />
            ))}
          </div>
        </div>
      </div>

      <BottomActionBar
        caption={`${formatUiDate(bookingDraft.selectedDateLabel)} • ${bookingDraft.selectedSlot}`}
        ctaLabel={language === 'hi' ? 'समीक्षा और भुगतान' : 'Review & Pay'}
        onCtaClick={() => pushNav({ type: 'reviewPayPage' })}
        withBottomNavOffset
      />
    </div>
  );
};

export default SelectSlotPage;
