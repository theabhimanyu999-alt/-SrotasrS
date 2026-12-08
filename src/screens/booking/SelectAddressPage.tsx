import React from 'react';
import { Building2, Check, Home, MapPin, Plus } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import dataService from '../../data/dataService';
import { Badge, BottomActionBar, Button, EmptyState, Header } from '../../components/ui';

export const SelectAddressPage: React.FC = () => {
  const {
    savedAddresses,
    setDefaultSavedAddress,
    bookingDraft,
    updateBookingDraft,
    setSelectedPincode,
    pushNav,
    popNav,
    language,
  } = useApp();

  const selectedId =
    bookingDraft.selectedAddressId ||
    savedAddresses.find((a) => a.isDefault)?.id ||
    savedAddresses[0]?.id ||
    '';

  const handleSelect = (id: string, pincode: string) => {
    updateBookingDraft({ selectedAddressId: id });
    setDefaultSavedAddress(id);
    if (dataService.isPincodeServiceable(pincode)) {
      setSelectedPincode(pincode);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-40">
      <Header
        variant="plain"
        title={language === 'hi' ? 'कलेक्शन पता चुनें' : 'Select Address'}
        subtitle={
          language === 'hi'
            ? 'सैंपल लेने के लिए पता चुनें या नया जोड़ें'
            : 'Choose where our phlebotomist should visit'
        }
        onBack={popNav}
      />

      <div className="px-4 py-4 flex flex-col gap-3">
        <Button
          variant="secondary"
          fullWidth
          onClick={() => pushNav({ type: 'addAddressPage' })}
        >
          <Plus className="w-4 h-4" />
          <span>{language === 'hi' ? 'नया पता जोड़ें' : 'Add new address'}</span>
        </Button>

        {savedAddresses.length === 0 ? (
          <EmptyState
            icon={<MapPin className="w-6 h-6" />}
            title="No saved addresses"
            description="Add your home or work address in Delhi NCR for doorstep sample collection."
            actionLabel="Add address"
            onAction={() => pushNav({ type: 'addAddressPage' })}
          />
        ) : (
          savedAddresses.map((addr) => {
            const isSelected = addr.id === selectedId;
            const serviceable = dataService.isPincodeServiceable(addr.pincode);
            const Icon = addr.label === 'Work' ? Building2 : Home;

            return (
              <div
                key={addr.id}
                onClick={() => handleSelect(addr.id, addr.pincode)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelect(addr.id, addr.pincode);
                  }
                }}
                className={`bg-white rounded-[18px] p-4 border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                  isSelected
                    ? 'border-2 border-[#0F5C6B] bg-[#EAF7F4]/40'
                    : 'border-[#DCE8EA]'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[14px] font-bold text-[#0B2B33]">{addr.label}</span>
                      <Badge
                        label={serviceable ? 'Serviceable' : 'Check pincode'}
                        tone={serviceable ? 'mint' : 'amber'}
                      />
                    </div>
                    <p className="text-[13px] text-[#0B2B33] mt-1 leading-snug">
                      {addr.addressLine}, {addr.locality}
                    </p>
                    <p className="text-[12px] font-semibold text-[#5B7480] mt-0.5 tabular-nums">
                      New Delhi • {addr.pincode}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  {isSelected && (
                    <span className="w-6 h-6 rounded-full bg-[#0F5C6B] text-white flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      pushNav({ type: 'addAddressPage', addressId: addr.id });
                    }}
                    className="text-[12px] font-semibold text-[#0F5C6B] underline cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {savedAddresses.length > 0 && (
        <BottomActionBar
          ctaLabel={language === 'hi' ? 'समय स्लॉट चुनें' : 'Continue to select slot'}
          onCtaClick={() => pushNav({ type: 'selectSlotPage' })}
          withBottomNavOffset
        />
      )}
    </div>
  );
};

export default SelectAddressPage;
