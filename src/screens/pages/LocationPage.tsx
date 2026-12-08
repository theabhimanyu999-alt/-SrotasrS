import React, { useState } from 'react';
import { Home, MapPin, Search } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import dataService from '../../data/dataService';
import { Banner, Button, Chip, Header } from '../../components/ui';

export const LocationPage: React.FC = () => {
  const { selectedPincode, setSelectedPincode, savedAddresses, strings, pushNav, popNav } = useApp();
  const [inputPincode, setInputPincode] = useState('');
  const [checkResult, setCheckResult] = useState<'serviceable' | 'notServiceable' | null>(null);

  const locStrings = strings.location || {
    sheetTitle: 'Delhi Serviceable Area',
    sheetDesc: 'Home sample collection is available across covered Delhi pincodes',
    checkPincodeLabel: 'Check Delhi NCR Pincode',
    checkPincodePlaceholder: 'Enter 6-digit pincode',
    checkBtn: 'Check',
    serviceable: 'Serviceable for Home Sample Collection',
    savedAddresses: 'Saved Delhi Addresses',
    serviceablePincodesTitle: 'Covered Delhi Pincodes',
    freeDoorstepNote: 'Morning phlebotomists operate 6:30 AM – 11:00 AM across covered pincodes.',
  };

  const serviceablePincodes = dataService.getServiceablePincodes();

  const handleCheck = () => {
    const cleaned = inputPincode.trim();
    if (!/^\d{6}$/.test(cleaned)) return;
    if (dataService.isPincodeServiceable(cleaned)) {
      setCheckResult('serviceable');
    } else {
      setCheckResult('notServiceable');
      pushNav({ type: 'systemPage', pageId: 'S6', info: cleaned });
    }
  };

  const handleSelectPincode = (pin: string) => {
    setSelectedPincode(pin);
    popNav();
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
      <Header
        variant="plain"
        title={locStrings.sheetTitle}
        subtitle={`Selected: Delhi • ${selectedPincode}`}
        onBack={popNav}
      />

      <div className="px-4 py-4 flex flex-col gap-4">
        <div className="bg-[#EAF7F4] rounded-[16px] px-3.5 py-2.5 border border-[#DCE8EA] text-[12px] text-[#0B2B33] flex flex-col gap-0.5">
          <span className="font-semibold text-[#0B3C49]">
            {(locStrings.availableInPincode || 'Home collection available in {pincode}').replace(
              '{pincode}',
              selectedPincode || '110016'
            )}
          </span>
          <span className="text-[#167950] font-semibold">
            {locStrings.freeOn999Plus || 'Free on Rs 999+'}
          </span>
        </div>

        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-3">
          <label className="text-[12.5px] font-bold text-[#0B2B33]">
            {locStrings.checkPincodeLabel}
          </label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#5B7480] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={inputPincode}
                onChange={(e) => {
                  setInputPincode(e.target.value.replace(/\D/g, ''));
                  setCheckResult(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCheck();
                }}
                placeholder={locStrings.checkPincodePlaceholder}
                className="w-full min-h-[44px] pl-9 pr-3 rounded-[14px] border border-[#DCE8EA] text-[14px] font-semibold tabular-nums text-[#0B2B33] focus:outline-none focus:border-[#0F5C6B]"
              />
            </div>
            <Button
              variant="primary"
              onClick={handleCheck}
              disabled={inputPincode.trim().length !== 6}
              className="min-h-[44px]"
            >
              {locStrings.checkBtn}
            </Button>
          </div>

          {checkResult === 'serviceable' && (
            <Banner
              variant="success"
              message={locStrings.serviceable}
              actionLabel={`Use ${inputPincode.trim()}`}
              onAction={() => handleSelectPincode(inputPincode.trim())}
            />
          )}
        </div>

        {/* Saved Addresses */}
        <div className="flex flex-col gap-2.5">
          <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#5B7480] px-1">
            {locStrings.savedAddresses}
          </h3>
          {savedAddresses.map((addr) => {
            const active = selectedPincode === addr.pincode;
            return (
              <button
                key={addr.id}
                type="button"
                onClick={() => handleSelectPincode(addr.pincode)}
                className={`p-3.5 rounded-[18px] border text-left flex items-center justify-between gap-3 cursor-pointer ${
                  active ? 'border-2 border-[#0F5C6B] bg-[#EAF7F4]' : 'border-[#DCE8EA] bg-white'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                    <Home className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14px] font-bold text-[#0B2B33] truncate">
                      {addr.label} • {addr.locality}
                    </div>
                    <div className="text-[12px] text-[#5B7480] truncate">
                      {addr.addressLine} ({addr.pincode})
                    </div>
                  </div>
                </div>
                {active && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#0F5C6B] text-white text-[11px] font-bold shrink-0">
                    Active
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Pincodes Grid */}
        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex flex-col gap-2.5">
          <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#5B7480] flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#0F5C6B]" />
            <span>{locStrings.serviceablePincodesTitle}</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {serviceablePincodes.map((pin) => (
              <Chip
                key={pin}
                label={pin}
                variant="choice"
                selected={selectedPincode === pin}
                onClick={() => handleSelectPincode(pin)}
              />
            ))}
          </div>
          <p className="text-[12px] text-[#5B7480] pt-1">{locStrings.freeDoorstepNote}</p>
        </div>
      </div>
    </div>
  );
};

export default LocationPage;
