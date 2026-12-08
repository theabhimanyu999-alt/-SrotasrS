import React, { useMemo, useState } from 'react';
import { MapPin } from 'lucide-react';
import { SavedAddress, useApp } from '../../state/AppContext';
import dataService from '../../data/dataService';
import { Banner, Button, Chip, FormField, Header } from '../../components/ui';

export interface AddEditAddressPageProps {
  addressId?: string;
}

export const AddEditAddressPage: React.FC<AddEditAddressPageProps> = ({ addressId }) => {
  const {
    savedAddresses,
    addSavedAddress,
    deleteSavedAddress,
    setSelectedPincode,
    pushNav,
    popNav,
    language,
  } = useApp();

  const existing = useMemo(
    () => (addressId ? savedAddresses.find((a) => a.id === addressId) : undefined),
    [addressId, savedAddresses]
  );

  const [label, setLabel] = useState<SavedAddress['label']>(existing?.label || 'Home');
  const [addressLine, setAddressLine] = useState(existing?.addressLine || '');
  const [locality, setLocality] = useState(existing?.locality || '');
  const [pincode, setPincode] = useState(existing?.pincode || '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pinTrimmed = pincode.trim();
  const isSixDigits = /^\d{6}$/.test(pinTrimmed);
  const isServiceable = isSixDigits ? dataService.isPincodeServiceable(pinTrimmed) : null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressLine.trim() || !locality.trim() || !isSixDigits) {
      setErrorMsg('Please enter house/flat details, locality, and a 6-digit pincode.');
      return;
    }
    if (!dataService.isPincodeServiceable(pinTrimmed)) {
      pushNav({ type: 'systemPage', pageId: 'S6', info: pinTrimmed });
      return;
    }
    if (existing) {
      deleteSavedAddress(existing.id);
    }
    addSavedAddress({
      label,
      addressLine: addressLine.trim(),
      locality: locality.trim(),
      pincode: pinTrimmed,
      isDefault: true,
    });
    setSelectedPincode(pinTrimmed);
    popNav();
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-32">
      <Header
        variant="plain"
        title={
          existing
            ? language === 'hi'
              ? 'पता बदलें'
              : 'Edit Address'
            : language === 'hi'
            ? 'नया पता जोड़ें'
            : 'Add Address'
        }
        onBack={popNav}
      />

      <form onSubmit={handleSave} className="px-4 py-4 flex flex-col gap-4">
        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-4">
          <FormField label="Save as">
            <div className="flex gap-2">
              {(['Home', 'Work', 'Other'] as const).map((opt) => (
                <Chip
                  key={opt}
                  label={opt}
                  variant="choice"
                  selected={label === opt}
                  onClick={() => setLabel(opt)}
                />
              ))}
            </div>
          </FormField>

          <FormField label="House / Flat / Floor" required>
            <input
              type="text"
              value={addressLine}
              onChange={(e) => {
                setAddressLine(e.target.value);
                setErrorMsg(null);
              }}
              placeholder="e.g. B-42, Second Floor"
              className="w-full min-h-[46px] px-3.5 rounded-[14px] border border-[#DCE8EA] text-[14px] text-[#0B2B33] focus:outline-none focus:border-[#0F5C6B]"
            />
          </FormField>

          <FormField label="Area / Locality / Landmark" required>
            <input
              type="text"
              value={locality}
              onChange={(e) => {
                setLocality(e.target.value);
                setErrorMsg(null);
              }}
              placeholder="e.g. Green Park, South Delhi"
              className="w-full min-h-[46px] px-3.5 rounded-[14px] border border-[#DCE8EA] text-[14px] text-[#0B2B33] focus:outline-none focus:border-[#0F5C6B]"
            />
          </FormField>

          <FormField
            label="Pincode"
            required
            helper="We verify home collection availability in Delhi NCR."
          >
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#0F5C6B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => {
                  setPincode(e.target.value.replace(/\D/g, ''));
                  setErrorMsg(null);
                }}
                placeholder="110016"
                className="w-full min-h-[46px] pl-10 pr-3.5 rounded-[14px] border border-[#DCE8EA] text-[14px] font-semibold tabular-nums text-[#0B2B33] focus:outline-none focus:border-[#0F5C6B]"
              />
            </div>
          </FormField>

          {isServiceable === true && (
            <Banner
              variant="success"
              message={`Pincode ${pinTrimmed} is serviceable for morning home collection.`}
            />
          )}
          {isServiceable === false && (
            <Banner
              variant="warning"
              title="Outside current home collection area"
              message={`Pincode ${pinTrimmed} is not covered for home collection yet. Save to check nearest options.`}
            />
          )}
          {errorMsg && <Banner variant="warning" message={errorMsg} />}
        </div>

        <Button type="submit" variant="primary" fullWidth>
          {language === 'hi' ? 'पता सहेजें' : 'Save Address'}
        </Button>
      </form>
    </div>
  );
};

export default AddEditAddressPage;
