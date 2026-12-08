import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  UserPlus,
  MapPin,
  LocateFixed,
  Clock,
  ShieldAlert,
  Building2,
  Check,
  Plus,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import dataService, { TestItem, PackageItem } from '../../data/dataService';
import prescriptionConfig from '../../config/prescription';
import PrescriptionStepper from './PrescriptionStepper';
import { isMemberMinor } from '../../utils/prescriptionMatcher';
import { formatUiDate } from '../../utils/formatters';

interface S5ScheduleScreenProps {
  selectedTests: TestItem[];
  switchedPackage: PackageItem | null;
  patientName: string;
  guardianName: string;
  selectedAddressId: string;
  selectedDateIndex: number;
  selectedSlot: string;
  onSelectPatient: (name: string) => void;
  onChangeGuardianName: (name: string) => void;
  onSelectAddress: (id: string) => void;
  onSelectDateIndex: (idx: number) => void;
  onSelectSlot: (slot: string) => void;
  onBack: () => void;
  onContinue: () => void;
}

const MORNING_SLOTS = ['06:00-07:00', '07:00-08:00', '08:00-09:00', '09:00-10:00', '10:00-11:00'];
const EVENING_SLOTS = ['16:00-17:00', '17:00-18:00', '18:00-19:00', '19:00-20:00'];

export const S5ScheduleScreen: React.FC<S5ScheduleScreenProps> = ({
  selectedTests,
  switchedPackage,
  patientName,
  guardianName,
  selectedAddressId,
  selectedDateIndex,
  selectedSlot,
  onSelectPatient,
  onChangeGuardianName,
  onSelectAddress,
  onSelectDateIndex,
  onSelectSlot,
  onBack,
  onContinue,
}) => {
  const {
    strings,
    language,
    user,
    familyMembers,
    addFamilyMember,
    savedAddresses,
    addSavedAddress,
  } = useApp();

  const t = strings.rxFlow.s5;
  const rxT = strings.rxFlow;

  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRelation, setNewMemberRelation] = useState('');
  const [newMemberDob, setNewMemberDob] = useState('1992-05-15');

  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrLine, setAddrLine] = useState('');
  const [addrLocality, setAddrLocality] = useState('New Delhi');
  const [addrPincode, setAddrPincode] = useState('110016');
  const [isLocating, setIsLocating] = useState(false);

  const memberOptions = useMemo(() => {
    const base = [{ name: user.name, relation: language === 'hi' ? 'स्वयं' : 'Self', dob: user.dob }];
    familyMembers.forEach((fm) => {
      if (!base.some((b) => b.name.toLowerCase() === fm.name.toLowerCase())) {
        base.push(fm);
      }
    });
    return base;
  }, [user, familyMembers, language]);

  const activeMemberObj = memberOptions.find((m) => m.name === patientName) || memberOptions[0];
  const minorDetected = isMemberMinor(activeMemberObj?.dob, prescriptionConfig.minorAgeCutoffYears);

  const allPartnerOnly = useMemo(() => {
    if (switchedPackage) return dataService.isPartnerOnly(switchedPackage);
    return selectedTests.length > 0 && selectedTests.every((test) => dataService.isPartnerOnly(test));
  }, [switchedPackage, selectedTests]);

  const fastingRequired = useMemo(() => {
    if (switchedPackage) {
      return /fast/i.test(switchedPackage.fasting || '');
    }
    return selectedTests.some((test) => /fast/i.test(test.fasting || ''));
  }, [switchedPackage, selectedTests]);

  const next7Days = useMemo(() => {
    const out: Array<{ idx: number; label: string; sub: string }> = [];
    const now = new Date();
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(now.getTime() + i * 24 * 3600 * 1000);
      const dayName =
        i === 0
          ? language === 'hi'
            ? 'आज'
            : 'Today'
          : i === 1
          ? language === 'hi'
            ? 'कल'
            : 'Tomorrow'
          : d.toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'short' });
      const dateStr = formatUiDate(d);
      out.push({ idx: i, label: dayName, sub: dateStr });
    }
    return out;
  }, [language]);

  const handleSaveMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;
    addFamilyMember({
      name: newMemberName.trim(),
      relation: newMemberRelation.trim() || 'Family',
      dob: newMemberDob || '1992-05-15',
    });
    onSelectPatient(newMemberName.trim());
    setNewMemberName('');
    setNewMemberRelation('');
    setShowAddMember(false);
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLine.trim()) return;
    const cleanPin = addrPincode.replace(/\D/g, '').slice(0, 6) || '110016';
    addSavedAddress({
      label: 'Other',
      addressLine: addrLine.trim(),
      locality: addrLocality.trim() || 'New Delhi',
      pincode: cleanPin,
      isDefault: false,
    });
    setAddrLine('');
    setShowAddAddress(false);
  };

  const handleLocateMe = () => {
    setIsLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => {
          const defAddr = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];
          if (defAddr) onSelectAddress(defAddr.id);
          setIsLocating(false);
        },
        () => {
          const defAddr = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];
          if (defAddr) onSelectAddress(defAddr.id);
          setIsLocating(false);
        },
        { timeout: 3000 }
      );
    } else {
      setIsLocating(false);
    }
  };

  const canProceed = (!minorDetected || guardianName.trim().length > 1) && Boolean(patientName);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center bg-[#F4FAFA]">
      <div className="w-full max-w-[430px] h-full flex flex-col bg-[#F4FAFA] shadow-2xl overflow-hidden">
        {/* Top Bar */}
        <div className="bg-white px-4 pt-3.5 pb-2.5 flex items-center justify-between gap-2 border-b border-gray-100">
          <button
            type="button"
            onClick={onBack}
            aria-label={rxT.back}
            className="w-11 h-11 rounded-full hover:bg-gray-100 text-[#0C6478] flex items-center justify-center cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-[17px] font-extrabold text-[#213A58] font-heading truncate">
            {t.title}
          </h2>
          <div className="w-11" />
        </div>

        <PrescriptionStepper
          current={3}
          labels={{
            scan: rxT.stepperScan,
            tests: rxT.stepperTests,
            book: rxT.stepperBook,
          }}
        />

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4 pb-28">
          {/* 1. Member Selector */}
          <section className="bg-white rounded-[22px] p-4 border border-[#0C6478]/12 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[14px] font-extrabold text-[#213A58] font-heading">
                {t.memberHeading}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddMember((v) => !v)}
                className="h-8 px-3 rounded-full bg-[#EAF6F6] text-[#0C6478] text-[11.5px] font-extrabold flex items-center gap-1 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{t.addMember}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {memberOptions.map((m) => {
                const selected = m.name === patientName;
                return (
                  <button
                    key={m.name}
                    type="button"
                    onClick={() => onSelectPatient(m.name)}
                    className={`min-h-[42px] px-3.5 py-2 rounded-2xl border text-left flex items-center gap-2 cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#0C6478] border-[#0C6478] text-white'
                        : 'bg-[#F4FAFA] border-[#0C6478]/15 text-[#213A58]'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                    <span className="text-[12.5px] font-bold">{m.name}</span>
                  </button>
                );
              })}
            </div>

            {showAddMember && (
              <form
                onSubmit={handleSaveMember}
                className="p-3 rounded-2xl bg-[#F4FAFA] border border-[#0C6478]/15 flex flex-col gap-2"
              >
                <input
                  type="text"
                  required
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  placeholder={t.memberNamePh}
                  className="h-10 px-3 rounded-xl bg-white border border-gray-200 text-[13px] text-[#213A58]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newMemberRelation}
                    onChange={(e) => setNewMemberRelation(e.target.value)}
                    placeholder={t.memberRelationPh}
                    className="h-10 px-3 rounded-xl bg-white border border-gray-200 text-[13px] text-[#213A58]"
                  />
                  <input
                    type="date"
                    aria-label={t.memberDobLabel}
                    value={newMemberDob}
                    onChange={(e) => setNewMemberDob(e.target.value)}
                    className="h-10 px-3 rounded-xl bg-white border border-gray-200 text-[12px] text-[#213A58]"
                  />
                </div>
                <button
                  type="submit"
                  className="h-10 rounded-full bg-[#0C6478] text-white text-[12.5px] font-extrabold cursor-pointer"
                >
                  {t.saveMember}
                </button>
              </form>
            )}

            {/* Minor Guardian Requirement (age < 18) */}
            {minorDetected && (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 flex flex-col gap-2">
                <div className="flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-extrabold text-amber-900">
                      {t.minorTitle}
                    </div>
                    <p className="text-[11.5px] text-amber-800 mt-0.5 leading-snug">
                      {t.minorBody.replace('{name}', patientName)}
                    </p>
                  </div>
                </div>
                <input
                  type="text"
                  value={guardianName}
                  onChange={(e) => onChangeGuardianName(e.target.value)}
                  placeholder={t.guardianNamePh}
                  className="h-10 px-3 rounded-xl bg-white border border-amber-300 text-[13px] text-[#213A58] focus:outline-none focus:border-[#0C6478]"
                />
              </div>
            )}
          </section>

          {/* 2. Collection Address */}
          <section className="bg-white rounded-[22px] p-4 border border-[#0C6478]/12 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[14px] font-extrabold text-[#213A58] font-heading">
                {t.addressHeading}
              </h3>
              <button
                type="button"
                onClick={handleLocateMe}
                disabled={isLocating}
                className="h-8 px-3 rounded-full bg-[#EAF6F6] text-[#0C6478] text-[11.5px] font-extrabold flex items-center gap-1 cursor-pointer"
              >
                <LocateFixed className="w-3.5 h-3.5" />
                <span>{isLocating ? t.locating : t.locateMe}</span>
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {savedAddresses.map((addr) => {
                const selected = addr.id === selectedAddressId;
                return (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => onSelectAddress(addr.id)}
                    className={`w-full p-3 rounded-2xl border text-left flex items-start gap-2.5 cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#EAF6F6] border-[#0C6478]'
                        : 'bg-[#F8FBFB] border-gray-200'
                    }`}
                  >
                    <MapPin
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        selected ? 'text-[#0C6478]' : 'text-[#5B7186]'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[12.5px] font-extrabold text-[#213A58]">{addr.label}</div>
                      <div className="text-[12px] text-[#5B7186] leading-snug">
                        {addr.addressLine}, {addr.locality} - {addr.pincode}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowAddAddress((v) => !v)}
              className="self-start h-8 px-3 rounded-full border border-[#0C6478]/20 text-[#0C6478] text-[11.5px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.addAddress}</span>
            </button>

            {showAddAddress && (
              <form
                onSubmit={handleSaveAddress}
                className="p-3 rounded-2xl bg-[#F4FAFA] border border-[#0C6478]/15 flex flex-col gap-2"
              >
                <input
                  type="text"
                  required
                  value={addrLine}
                  onChange={(e) => setAddrLine(e.target.value)}
                  placeholder={t.addressLinePh}
                  className="h-10 px-3 rounded-xl bg-white border border-gray-200 text-[13px]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={addrLocality}
                    onChange={(e) => setAddrLocality(e.target.value)}
                    placeholder={t.localityPh}
                    className="h-10 px-3 rounded-xl bg-white border border-gray-200 text-[13px]"
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={addrPincode}
                    onChange={(e) => setAddrPincode(e.target.value)}
                    placeholder={t.pincodePh}
                    className="h-10 px-3 rounded-xl bg-white border border-gray-200 text-[13px]"
                  />
                </div>
                <button
                  type="submit"
                  className="h-10 rounded-full bg-[#0C6478] text-white text-[12.5px] font-extrabold cursor-pointer"
                >
                  {t.saveAddress}
                </button>
              </form>
            )}
          </section>

          {/* 3. Auto Fasting Reminder */}
          <section className="rounded-[22px] p-3.5 bg-[#EAF6F6] border border-[#0C6478]/15 flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-[#0C6478] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="text-[12.5px] font-extrabold text-[#0C6478]">
                {t.fastingHeading}
              </div>
              <p className="text-[12px] text-[#213A58] mt-0.5 leading-snug">
                {fastingRequired ? t.fastingAutoLine : t.noFastingLine}
              </p>
            </div>
          </section>

          {/* 4. 7-Day Slot Picker OR Partner Callback Notice */}
          {allPartnerOnly ? (
            <section className="rounded-[22px] p-4 bg-amber-50 border border-amber-200 flex items-start gap-3">
              <Building2 className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[13.5px] font-extrabold text-amber-900">
                  {t.partnerSkipTitle}
                </div>
                <p className="text-[12px] text-amber-800 mt-1 leading-snug">
                  {t.partnerSkipBody}
                </p>
              </div>
            </section>
          ) : (
            <section className="bg-white rounded-[22px] p-4 border border-[#0C6478]/12 flex flex-col gap-3">
              <h3 className="text-[14px] font-extrabold text-[#213A58] font-heading">
                {t.slotHeading}
              </h3>

              {/* 7-Day Date Strip */}
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {next7Days.map((d) => {
                  const selected = d.idx === selectedDateIndex;
                  return (
                    <button
                      key={d.idx}
                      type="button"
                      onClick={() => onSelectDateIndex(d.idx)}
                      className={`shrink-0 min-w-[74px] py-2 px-2.5 rounded-2xl border text-center cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[#0C6478] border-[#0C6478] text-white'
                          : 'bg-[#F8FBFB] border-gray-200 text-[#213A58]'
                      }`}
                    >
                      <div className="text-[12px] font-extrabold">{d.label}</div>
                      <div
                        className={`text-[10.5px] mt-0.5 ${
                          selected ? 'text-white/85' : 'text-[#5B7186]'
                        }`}
                      >
                        {d.sub}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Morning Band */}
              <div>
                <div className="text-[11.5px] font-bold text-[#5B7186] mb-1.5">
                  {t.morningBand}
                </div>
                <div className="flex flex-wrap gap-2">
                  {MORNING_SLOTS.map((slot, sIdx) => {
                    const selected = slot === selectedSlot;
                    const isEarliest = sIdx === 0 || (selectedDateIndex === 0 && sIdx === 1);
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => onSelectSlot(slot)}
                        className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-[12px] font-bold flex items-center gap-1.5 cursor-pointer ${
                          selected
                            ? 'bg-[#0C6478] border-[#0C6478] text-white'
                            : 'bg-[#F4FAFA] border-[#0C6478]/15 text-[#213A58]'
                        }`}
                      >
                        <span>{slot}</span>
                        {isEarliest && sIdx === 1 && (
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9.5px] font-black uppercase ${
                              selected ? 'bg-[#80EE98] text-[#094e5e]' : 'bg-[#1E9E6A]/15 text-[#1E9E6A]'
                            }`}
                          >
                            {t.earliestBadge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Evening Band */}
              <div>
                <div className="text-[11.5px] font-bold text-[#5B7186] mb-1.5">
                  {t.eveningBand}
                </div>
                <div className="flex flex-wrap gap-2">
                  {EVENING_SLOTS.map((slot) => {
                    const selected = slot === selectedSlot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => onSelectSlot(slot)}
                        className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-[12px] font-bold cursor-pointer ${
                          selected
                            ? 'bg-[#0C6478] border-[#0C6478] text-white'
                            : 'bg-[#F4FAFA] border-[#0C6478]/15 text-[#213A58]'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Sticky Bottom CTA */}
        <div className="p-4 bg-white border-t border-gray-100">
          <button
            type="button"
            disabled={!canProceed}
            onClick={onContinue}
            className="w-full h-12 rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-extrabold text-[14.5px] flex items-center justify-center shadow-md disabled:opacity-45 cursor-pointer"
          >
            {t.reviewPayBtn}
          </button>
        </div>
      </div>
    </div>
  );
};

export default S5ScheduleScreen;
