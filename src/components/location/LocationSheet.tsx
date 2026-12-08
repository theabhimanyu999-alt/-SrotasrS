import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, CheckCircle2, AlertCircle, Search, Home } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import dataService from '../../data/dataService';

interface LocationSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LocationSheet: React.FC<LocationSheetProps> = ({ isOpen, onClose }) => {
  const { selectedPincode, setSelectedPincode, strings } = useApp();
  const [inputPincode, setInputPincode] = useState('');
  const [checkResult, setCheckResult] = useState<'serviceable' | 'notServiceable' | null>(null);
  const [isNotified, setIsNotified] = useState(false);

  const locStrings = strings.location || {
    sheetTitle: 'Delhi Serviceable Area',
    sheetDesc: 'Home sample collection is available across covered Delhi pincodes',
    checkPincodeLabel: 'Check Delhi Pincode',
    checkPincodePlaceholder: 'Enter 6-digit Delhi pincode',
    checkBtn: 'Check',
    serviceable: 'Serviceable for Home Collection',
    notServiceable: 'Pincode currently not covered for doorstep collection',
    savedAddresses: 'Saved Delhi Addresses',
    currentLocation: 'Current',
    homeAddress: 'Green Park, New Delhi 110016',
    serviceablePincodesTitle: 'All Serviceable Delhi Pincodes',
    freeDoorstepNote: 'Phlebotomists operate morning collection slots across all listed pincodes.',
    close: 'Close',
  };

  const serviceablePincodes = dataService.getServiceablePincodes();

  const handleCheck = () => {
    const cleaned = inputPincode.trim();
    if (!cleaned) return;
    if (dataService.isPincodeServiceable(cleaned)) {
      setCheckResult('serviceable');
    } else {
      setCheckResult('notServiceable');
    }
  };

  const handleSelectPincode = (pin: string) => {
    setSelectedPincode(pin);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
            onClick={onClose}
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="relative w-full max-w-[430px] max-h-[85vh] bg-white rounded-t-[28px] shadow-2xl flex flex-col z-10 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-[#F4FAFA]">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-[#213A58] text-base leading-tight">
                    {locStrings.sheetTitle}
                  </h3>
                  <p className="text-xs text-[#5B7186] font-medium">
                    {(locStrings.availableInPincode || 'Home collection available in {pincode}').replace(
                      '{pincode}',
                      selectedPincode || '110016'
                    )}{' '}
                    ·{' '}
                    <span className="font-semibold text-[#167950]">
                      {locStrings.freeOn999Plus || 'Free on Rs 999+'}
                    </span>
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-gray-200/60 text-gray-500 transition-colors"
                aria-label={locStrings.close}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-4 overflow-y-auto space-y-4">
              {/* Pincode Search / Check Box */}
              <div className="p-3.5 rounded-2xl bg-[#F4FAFA] border border-[#0C6478]/15 space-y-2.5">
                <label className="text-xs font-bold text-[#213A58] block">
                  {locStrings.checkPincodeLabel}
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      maxLength={6}
                      value={inputPincode}
                      onChange={(e) => {
                        setInputPincode(e.target.value.replace(/\D/g, ''));
                        setCheckResult(null);
                      }}
                      placeholder={locStrings.checkPincodePlaceholder}
                      className="w-full pl-9 pr-3 py-2 bg-white rounded-xl border border-gray-200 text-sm font-semibold text-[#213A58] placeholder:text-gray-400 focus:outline-none focus:border-[#0C6478]"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCheck();
                      }}
                    />
                  </div>
                  <button
                    onClick={handleCheck}
                    disabled={inputPincode.trim().length !== 6}
                    className="px-4 py-2 rounded-xl bg-[#0C6478] disabled:opacity-40 text-white font-bold text-xs hover:bg-[#094e5e] transition-colors"
                  >
                    {locStrings.checkBtn}
                  </button>
                </div>

                {/* Check result feedback */}
                {checkResult === 'serviceable' && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-2.5 rounded-xl bg-[#46DFB1]/15 border border-[#46DFB1]/40 flex items-center justify-between text-xs text-[#0C6478]"
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-[#0C6478] shrink-0" />
                      <span>{locStrings.serviceable}</span>
                    </div>
                    <button
                      onClick={() => handleSelectPincode(inputPincode.trim())}
                      className="px-2.5 py-1 rounded-lg bg-[#0C6478] text-white font-bold text-[11px]"
                    >
                      Use {inputPincode.trim()}
                    </button>
                  </motion.div>
                )}

                {checkResult === 'notServiceable' && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200/80 space-y-2 text-xs text-neutral-800"
                  >
                    <div className="flex items-center gap-1.5 font-bold text-amber-900">
                      <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                      <span>Coming soon to your area</span>
                    </div>
                    <p className="text-[11px] text-neutral-600 leading-relaxed">
                      We currently operate morning collection across covered South Delhi pincodes. Enter your mobile number to get notified when we launch in your area.
                    </p>
                    {isNotified ? (
                      <p className="text-[11px] font-medium text-emerald-700 bg-emerald-50 p-2 rounded-lg border border-emerald-200">
                        Thank you. We will inform you when doorstep service arrives in your area.
                      </p>
                    ) : (
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="tel"
                          maxLength={10}
                          placeholder="Enter 10-digit mobile"
                          className="flex-1 px-3 py-1.5 bg-white rounded-lg border border-neutral-300 text-xs text-neutral-900 focus:outline-none focus:border-[#0C6478]"
                        />
                        <button
                          type="button"
                          onClick={() => setIsNotified(true)}
                          className="px-3 py-1.5 rounded-lg bg-[#0C6478] text-white font-bold text-xs hover:bg-[#094e5e] transition-colors shrink-0"
                        >
                          Notify me
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}
              </div>

              {/* Saved Addresses */}
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#5B7186] mb-2">
                  {locStrings.savedAddresses}
                </h4>
                <div
                  onClick={() => handleSelectPincode('110016')}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                    selectedPincode === '110016'
                      ? 'border-[#0C6478] bg-[#EAF6F6]'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#0C6478]/10 text-[#0C6478] flex items-center justify-center">
                      <Home className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#213A58]">
                        {locStrings.homeAddress}
                      </div>
                      <div className="text-xs text-[#5B7186]">
                        Primary address • South Delhi
                      </div>
                    </div>
                  </div>
                  {selectedPincode === '110016' && (
                    <span className="px-2 py-0.5 rounded-full bg-[#0C6478] text-white text-[10px] font-bold">
                      {locStrings.currentLocation}
                    </span>
                  )}
                </div>
              </div>

              {/* Serviceable Delhi Pincodes Chips */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#5B7186]">
                    {locStrings.serviceablePincodesTitle}
                  </h4>
                </div>
                <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-1">
                  {serviceablePincodes.map((pin) => (
                    <button
                      key={pin}
                      onClick={() => handleSelectPincode(pin)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        selectedPincode === pin
                          ? 'bg-[#0C6478] text-white shadow-sm'
                          : 'bg-white border border-gray-200 text-[#213A58] hover:border-[#0C6478]/40'
                      }`}
                    >
                      {pin}
                    </button>
                  ))}
                </div>
              </div>

              {/* Note */}
              <div className="p-3 rounded-xl bg-[#EAF6F6]/60 border border-[#0C6478]/10 text-[11px] text-[#0C6478] font-medium leading-relaxed">
                {locStrings.freeDoorstepNote}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default LocationSheet;
