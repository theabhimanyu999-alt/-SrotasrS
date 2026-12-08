import React, { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { Button, Chip, FormField, Header } from '../../components/ui';

export const FirstProfilePage: React.FC = () => {
  const { strings, completeKnowYouBetter, popNav } = useApp();
  const homeStrings = strings.home;

  const [name, setName] = useState('');
  const [ageStr, setAgeStr] = useState('');
  const [gender, setGender] = useState<string>('');
  const [referralCode, setReferralCode] = useState('');

  const parsedAge = Number(ageStr);
  const isAgeValid =
    ageStr.trim() !== '' && Number.isInteger(parsedAge) && parsedAge >= 5 && parsedAge <= 99;
  const isFormValid = name.trim().length >= 2 && isAgeValid && gender !== '';

  const genderOptions = [
    { key: 'Male', label: homeStrings.genderMale || 'Male' },
    { key: 'Female', label: homeStrings.genderFemale || 'Female' },
    { key: 'Other', label: homeStrings.genderOther || 'Other' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;
    completeKnowYouBetter({
      name: name.trim(),
      age: parsedAge,
      gender,
      referralCode: referralCode.trim() || undefined,
    });
    popNav();
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-32">
      <Header
        variant="plain"
        title={homeStrings.knowYouBetterTitle || 'Tell us about yourself'}
        onBack={popNav}
      />

      <form onSubmit={handleSubmit} className="px-4 py-4 flex flex-col gap-4">
        <div className="bg-[#EAF7F4] rounded-[18px] p-4 border border-[#7EE0C3]/40 flex items-start gap-3">
          <div className="w-10 h-10 rounded-[14px] bg-[#0F5C6B] text-white flex items-center justify-center shrink-0">
            <UserPlus className="w-5 h-5" />
          </div>
          <p className="text-[13px] font-medium text-[#0B3C49] leading-snug">
            {homeStrings.knowYouBetterSub ||
              'Adding basic patient details ensures accurate reference ranges on every lab report.'}
          </p>
        </div>

        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-4">
          <FormField label={homeStrings.knowYouBetterName || 'Full Name'} required>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={homeStrings.knowYouBetterNamePlaceholder || 'Enter patient name'}
              className="w-full min-h-[46px] px-3.5 rounded-[14px] border border-[#DCE8EA] text-[14px] text-[#0B2B33] focus:outline-none focus:border-[#0F5C6B]"
            />
          </FormField>

          <FormField
            label={homeStrings.knowYouBetterAge || 'Age'}
            required
            error={
              ageStr.trim() !== '' && !isAgeValid
                ? homeStrings.knowYouBetterAgeError || 'Enter an age between 5 and 99'
                : undefined
            }
          >
            <input
              type="number"
              min={5}
              max={99}
              inputMode="numeric"
              value={ageStr}
              onChange={(e) => setAgeStr(e.target.value)}
              placeholder={homeStrings.knowYouBetterAgePlaceholder || 'e.g. 32'}
              className="w-full min-h-[46px] px-3.5 rounded-[14px] border border-[#DCE8EA] text-[14px] tabular-nums text-[#0B2B33] focus:outline-none focus:border-[#0F5C6B]"
            />
          </FormField>

          <FormField label={homeStrings.knowYouBetterGender || 'Gender'} required>
            <div className="flex flex-wrap gap-2">
              {genderOptions.map((opt) => (
                <Chip
                  key={opt.key}
                  label={opt.label}
                  variant="choice"
                  selected={gender === opt.key}
                  onClick={() => setGender(opt.key)}
                />
              ))}
            </div>
          </FormField>

          <FormField label={homeStrings.knowYouBetterReferral || 'Referral code (optional)'}>
            <input
              type="text"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              placeholder={homeStrings.knowYouBetterReferralPlaceholder || 'e.g. SROTAS200'}
              className="w-full min-h-[46px] px-3.5 rounded-[14px] border border-[#DCE8EA] text-[14px] text-[#0B2B33] focus:outline-none focus:border-[#0F5C6B]"
            />
          </FormField>
        </div>

        <Button type="submit" variant="primary" fullWidth disabled={!isFormValid}>
          {homeStrings.knowYouBetterSave || 'Save & Continue'}
        </Button>

        <Button
          type="button"
          variant="ghost"
          fullWidth
          onClick={() => {
            completeKnowYouBetter();
            popNav();
          }}
        >
          {homeStrings.knowYouBetterSkip || 'Skip for now'}
        </Button>
      </form>
    </div>
  );
};

export default FirstProfilePage;
