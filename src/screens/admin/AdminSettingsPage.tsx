import React, { useState } from 'react';
import { CheckCircle2, Settings } from 'lucide-react';
import { srotasServices } from '../../services';
import { AdminField, inputClass } from './adminShared';

interface AdminSettingsPageProps {
  refreshTick: number;
  onDataChanged: () => void;
}

export const AdminSettingsPage: React.FC<AdminSettingsPageProps> = ({ onDataChanged }) => {
  const initial = srotasServices.admin.getSettings();

  const [bookingWindowDays, setBookingWindowDays] = useState(String(initial.bookingWindowDays));
  const [cutoffHours, setCutoffHours] = useState(String(initial.freeRescheduleCancelCutoffHours));
  const [doctorBookingFee, setDoctorBookingFee] = useState(String(initial.doctorBookingFee));
  const [freeCollectionThreshold, setFreeCollectionThreshold] = useState(
    String(initial.freeCollectionThreshold)
  );
  const [noShowCutoffMinutes, setNoShowCutoffMinutes] = useState(
    String(initial.noShowCutoffMinutes)
  );
  const [helplineNumber, setHelplineNumber] = useState(initial.helplineNumber);
  const [hideFictionalDoctors, setHideFictionalDoctors] = useState(initial.hideFictionalDoctors);
  const [adminPin, setAdminPin] = useState(initial.adminPin);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = srotasServices.admin.updateSettings({
      bookingWindowDays: Number(bookingWindowDays) || initial.bookingWindowDays,
      freeRescheduleCancelCutoffHours: Number(cutoffHours) || 0,
      doctorBookingFee: Math.max(0, Number(doctorBookingFee) || 0),
      freeCollectionThreshold: Math.max(0, Number(freeCollectionThreshold) || 0),
      noShowCutoffMinutes: Math.max(5, Number(noShowCutoffMinutes) || 15),
      helplineNumber: helplineNumber.trim() || '14416',
      hideFictionalDoctors,
      adminPin: adminPin.trim() || initial.adminPin,
    });
    setBookingWindowDays(String(updated.bookingWindowDays));
    setCutoffHours(String(updated.freeRescheduleCancelCutoffHours));
    setDoctorBookingFee(String(updated.doctorBookingFee));
    setFreeCollectionThreshold(String(updated.freeCollectionThreshold));
    setNoShowCutoffMinutes(String(updated.noShowCutoffMinutes));
    setHelplineNumber(updated.helplineNumber);
    setHideFictionalDoctors(updated.hideFictionalDoctors);
    setAdminPin(updated.adminPin);
    setSavedMsg('Settings saved and synced to patient discovery, booking, fees & Clinic Desk.');
    onDataChanged();
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 sm:p-5 flex flex-col gap-5"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-[19px] font-bold text-[#0B2B33] tracking-tight">
            Global Clinic &amp; App Settings
          </h2>
          <p className="text-[13px] text-[#5B7480] mt-0.5">
            Changes update patient booking slots, fees, policy cutoffs, helpline, and visibility
            immediately.
          </p>
        </div>
      </div>

      {savedMsg && (
        <div className="rounded-[16px] bg-[#EAF7F4] border border-[#1E9E6A]/35 px-4 py-3 text-[13.5px] font-semibold text-[#0B2B33] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#1E9E6A] shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <AdminField
          label="Booking window (days)"
          hint="Number of future days generated and shown in patient slot pickers (1–60)."
        >
          <input
            type="number"
            min={1}
            max={60}
            value={bookingWindowDays}
            onChange={(e) => setBookingWindowDays(e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
        </AdminField>

        <AdminField
          label="Free reschedule / cancel cutoff (hours)"
          hint="Patients see free changes up to this many hours before the visit."
        >
          <input
            type="number"
            min={0}
            max={72}
            value={cutoffHours}
            onChange={(e) => setCutoffHours(e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
        </AdminField>

        <AdminField
          label="Doctor booking platform fee (₹)"
          hint="Added on Doctor Review & Pay (0 means zero booking fee)."
        >
          <input
            type="number"
            min={0}
            value={doctorBookingFee}
            onChange={(e) => setDoctorBookingFee(e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
        </AdminField>

        <AdminField
          label="Free home lab collection threshold (₹)"
          hint="Home collection is free on lab orders at or above this amount."
        >
          <input
            type="number"
            min={0}
            value={freeCollectionThreshold}
            onChange={(e) => setFreeCollectionThreshold(e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
        </AdminField>

        <AdminField
          label="No-show grace period (minutes)"
          hint="Clinic Desk enforces waiting this many minutes past slot start before marking No-show."
        >
          <input
            type="number"
            min={5}
            max={180}
            value={noShowCutoffMinutes}
            onChange={(e) => setNoShowCutoffMinutes(e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
        </AdminField>

        <AdminField
          label="Urgent care / mental health helpline number"
          hint="Shown on Urgent Help / helpline screens."
        >
          <input
            type="text"
            value={helplineNumber}
            onChange={(e) => setHelplineNumber(e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
        </AdminField>

        <AdminField
          label="Admin PIN"
          hint="Required to unlock /admin in a new browser session."
        >
          <input
            type="text"
            value={adminPin}
            onChange={(e) => setAdminPin(e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
        </AdminField>
      </div>

      <label className="rounded-[16px] bg-[#F3F9F9] border border-[#0B2B33]/10 p-4 flex items-center justify-between gap-3 cursor-pointer">
        <div>
          <p className="text-[14px] font-bold text-[#0B2B33]">Hide fictional demo doctors</p>
          <p className="text-[12.5px] text-[#5B7480]">
            When enabled, only real onboarded &amp; published doctors appear in patient discovery.
          </p>
        </div>
        <input
          type="checkbox"
          checked={hideFictionalDoctors}
          onChange={(e) => setHideFictionalDoctors(e.target.checked)}
          className="w-5 h-5 accent-[#0F5C6B] shrink-0"
        />
      </label>

      <div className="flex justify-end">
        <button
          type="submit"
          className="min-h-[44px] px-6 rounded-[14px] bg-[#0F5C6B] text-white text-[14px] font-semibold cursor-pointer hover:bg-[#0c4a56]"
        >
          Save settings
        </button>
      </div>
    </form>
  );
};
