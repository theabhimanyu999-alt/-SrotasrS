import React, { useEffect, useMemo, useState } from 'react';
import { Check, UserPlus, Users } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import dataService, { MemberProfileInput } from '../../data/dataService';
import { formatPrice } from '../../utils/formatters';
import {
  Banner,
  BottomActionBar,
  Button,
  ErrorState,
  Header,
  MemberChip,
  OfferStrip,
  PriceBlock,
} from '../../components/ui';

export interface SelectMembersPageProps {
  packageId?: string;
}

export const SelectMembersPage: React.FC<SelectMembersPageProps> = ({ packageId }) => {
  const {
    user,
    familyMembers,
    activePatient,
    addToCart,
    pushNav,
    popNav,
    resetNav,
    language,
    strings,
    updateBookingDraft,
  } = useApp();

  const catStrings = strings.catalogue || {};
  const pkg = useMemo(
    () => (packageId ? dataService.getPackageById(packageId) : undefined),
    [packageId]
  );

  const eligibility = useMemo(
    () => (pkg ? dataService.getPackageEligibility(pkg) : null),
    [pkg]
  );

  const [tierCount, setTierCount] = useState<1 | 2 | 4>(1);
  const [selectedNames, setSelectedNames] = useState<string[]>([]);
  const [showNotEnoughLayer, setShowNotEnoughLayer] = useState(false);

  const allMembers: MemberProfileInput[] = useMemo(
    () => [
      {
        name: user.name,
        relation: language === 'hi' ? 'स्वयं' : 'Self',
        dob: user.dob,
        gender: user.gender,
      },
      ...familyMembers.map((m) => ({
        name: m.name,
        relation: m.relation,
        dob: m.dob,
        gender: m.gender,
      })),
    ],
    [user.name, user.dob, user.gender, familyMembers, language]
  );

  const memberEvaluations = useMemo(() => {
    return allMembers.map((member) => ({
      member,
      fit: pkg ? dataService.checkMemberFitsPackage(member, pkg, language) : { fits: true },
    }));
  }, [allMembers, pkg, language]);

  const eligibleMemberNames = useMemo(
    () => memberEvaluations.filter((e) => e.fit.fits).map((e) => e.member.name),
    [memberEvaluations]
  );

  const effectiveTierCount: 1 | 2 | 4 = useMemo(() => {
    if (!eligibility) return 1;
    if (eligibility.coupleOnly) return 2;
    if (!eligibility.groupPricingEligible) return 1;
    return tierCount;
  }, [eligibility, tierCount]);

  useEffect(() => {
    if (!pkg || !eligibility) return;
    const defaultTier: 1 | 2 | 4 = eligibility.coupleOnly ? 2 : 1;
    setTierCount(defaultTier);
    const preferred = eligibleMemberNames.includes(activePatient)
      ? [
          activePatient,
          ...eligibleMemberNames.filter((n) => n !== activePatient),
        ]
      : eligibleMemberNames;
    setSelectedNames(preferred.slice(0, defaultTier));
    setShowNotEnoughLayer(false);
  }, [pkg?.id, eligibility?.coupleOnly, eligibility?.groupPricingEligible]);

  // Keep selectedNames strictly within currently eligible members when family list updates
  useEffect(() => {
    setSelectedNames((prev) => {
      const valid = prev.filter((name) => eligibleMemberNames.includes(name));
      if (valid.length > 0) return valid.slice(0, effectiveTierCount);
      return eligibleMemberNames.slice(0, effectiveTierCount);
    });
  }, [eligibleMemberNames, effectiveTierCount]);

  const tierPricing = useMemo(() => {
    if (!pkg) return { total: 0, perPerson: 0 };
    return dataService.getPackageMemberPrice(pkg, effectiveTierCount);
  }, [pkg, effectiveTierCount]);

  const twoMemberPerPerson = useMemo(() => {
    if (!pkg) return 0;
    return dataService.getPackageMemberPrice(pkg, 2).perPerson;
  }, [pkg]);

  const toggleMember = (name: string, fits: boolean) => {
    if (!fits) return;
    setSelectedNames((prev) => {
      if (prev.includes(name)) {
        return prev.length > 1 ? prev.filter((n) => n !== name) : prev;
      }
      if (prev.length >= effectiveTierCount) {
        return [...prev.slice(1), name];
      }
      return [...prev, name];
    });
  };

  const finalizeAdd = (countToUse: 1 | 2 | 4, namesToUse: string[]) => {
    if (!pkg) return;
    const finalPricing = dataService.getPackageMemberPrice(pkg, countToUse);

    addToCart({
      id: pkg.id,
      type: 'package',
      name: pkg.name,
      price: finalPricing.total,
      mrp: pkg.mrp * countToUse,
      reportHours: pkg.reportHours || 24,
      fasting: pkg.fasting || 'No fasting required',
      patientName: namesToUse.join(', '),
      memberNames: namesToUse,
      homeCollection: !dataService.isPartnerOnly(pkg),
      memberCount: countToUse,
      memberLabel: eligibility?.coupleOnly
        ? catStrings.forTwoPeople || (language === 'hi' ? '2 लोगों के लिए' : 'For 2 people')
        : countToUse > 1
        ? `${countToUse} ${language === 'hi' ? 'सदस्य' : 'Members'}`
        : undefined,
    });
    updateBookingDraft({ memberCount: countToUse, selectedMemberNames: namesToUse });
    pushNav({ type: 'cartPage' });
  };

  const handleConfirm = () => {
    if (selectedNames.length < effectiveTierCount) {
      setShowNotEnoughLayer(true);
      return;
    }
    finalizeAdd(effectiveTierCount, selectedNames.slice(0, effectiveTierCount));
  };

  if (!pkg || !eligibility) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-44">
        <Header
          variant="plain"
          title={language === 'hi' ? 'सदस्य चुनें' : 'Select Members'}
          onBack={popNav}
        />
        <div className="p-4">
          <ErrorState
            title={language === 'hi' ? 'पैकेज उपलब्ध नहीं है' : 'Package not found'}
            message={
              language === 'hi'
                ? 'हम इस पैकेज के लिए सदस्य चयन नहीं खोल सके। कृपया पुनः प्रयास करें या होम पर जाएँ।'
                : 'We could not load member selection for this package right now.'
            }
            retryLabel={language === 'hi' ? 'पुनः प्रयास करें' : 'Try again'}
            onRetry={popNav}
            goHomeLabel={language === 'hi' ? 'होम पर जाएँ' : 'Go Home'}
            onGoHome={resetNav}
          />
        </div>
      </div>
    );
  }

  const coupleLabel =
    catStrings.forTwoPeople || (language === 'hi' ? '2 लोगों के लिए' : 'For 2 people');
  const canConfirmSelection = selectedNames.length >= effectiveTierCount;

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-56">
      <Header
        variant="plain"
        title={language === 'hi' ? 'सदस्य चुनें' : 'Select Members'}
        subtitle={dataService.getPackageName(pkg, language)}
        onBack={popNav}
      />

      <div className="px-4 py-4 flex flex-col gap-4">
        {/* Package Summary Card */}
        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-[15px] font-bold text-[#0B2B33] font-heading leading-snug break-normal [overflow-wrap:break-word]">
              {dataService.getPackageName(pkg, language)}
            </h2>
            <p className="text-[12px] text-[#5B7480] mt-0.5">
              {dataService.getPackageHeadlineLabel(pkg, language)} •{' '}
              {dataService.getReportTimeLabel(pkg.reportHours, language)}
            </p>
            <p className="text-[11.5px] font-semibold text-[#0F5C6B] mt-1">
              {eligibility.coupleOnly
                ? coupleLabel
                : `${language === 'hi' ? 'उपयुक्त:' : 'For:'} ${dataService.getWhoForLabel(
                    pkg,
                    language
                  )}`}
            </p>
          </div>
          <PriceBlock price={tierPricing.total} mrp={pkg.mrp * effectiveTierCount} size="md" />
        </div>

        {/* Group offer strip ONLY when package is eligible for everyone adult group pricing */}
        {eligibility.groupPricingEligible && (
          <OfferStrip
            text={
              effectiveTierCount === 1
                ? language === 'hi'
                  ? `1 और सदस्य जोड़ें → ${formatPrice(twoMemberPerPerson)}/व्यक्ति दें`
                  : `Add 1 more, pay ${formatPrice(twoMemberPerPerson)} per person`
                : language === 'hi'
                ? `${effectiveTierCount} सदस्य चुने गए → ${formatPrice(tierPricing.perPerson)}/व्यक्ति`
                : `${effectiveTierCount} members selected → ${formatPrice(tierPricing.perPerson)}/person`
            }
            actionLabel={
              effectiveTierCount === 1
                ? language === 'hi'
                  ? '2 चुनें'
                  : 'Switch to 2'
                : undefined
            }
            onAction={effectiveTierCount === 1 ? () => setTierCount(2) : undefined}
          />
        )}

        {/* Couple-only fixed 2-person banner */}
        {eligibility.coupleOnly && (
          <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex items-center justify-between gap-3">
            <div>
              <span className="text-[12px] font-bold text-[#0B2B33] uppercase tracking-wide block">
                {language === 'hi' ? 'सदस्य संख्या' : 'Package booking'}
              </span>
              <span className="text-[14px] font-bold text-[#0F5C6B] mt-0.5 block">
                {coupleLabel}
              </span>
            </div>
            <span className="px-3 py-1.5 rounded-full bg-[#EAF7F4] text-[#0B3C49] text-[12px] font-bold tabular-nums">
              {formatPrice(tierPricing.total)}
            </span>
          </div>
        )}

        {/* Tier Selector ONLY when package is eligible for group pricing */}
        {eligibility.groupPricingEligible && (
          <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex flex-col gap-3">
            <span className="text-[12px] font-bold text-[#0B2B33] uppercase tracking-wide">
              {language === 'hi' ? 'कितने सदस्य?' : 'Number of members'}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {([1, 2, 4] as const).map((tier) => {
                const p = dataService.getPackageMemberPrice(pkg, tier).total;
                const active = effectiveTierCount === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setTierCount(tier)}
                    className={`p-3 rounded-[14px] border text-left transition-all cursor-pointer ${
                      active
                        ? 'border-2 border-[#0F5C6B] bg-[#EAF7F4] text-[#0B3C49]'
                        : 'border-[#DCE8EA] bg-white text-[#0B2B33]'
                    }`}
                  >
                    <div className="text-[13px] font-bold">
                      {tier === 1
                        ? language === 'hi'
                          ? '1 व्यक्ति'
                          : '1 person'
                        : tier === 2
                        ? language === 'hi'
                          ? 'कपल'
                          : 'Couple'
                        : language === 'hi'
                        ? 'परिवार'
                        : 'Family'}
                    </div>
                    <div className="text-[12px] font-semibold text-[#0F5C6B] tabular-nums mt-0.5">
                      {formatPrice(p)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Family Checklist with disabled state + 1-line eligibility reasons */}
        <div className="bg-white rounded-[18px] p-4 border border-[#DCE8EA] flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-bold text-[#0B2B33] flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#0F5C6B]" />
              <span>
                {language === 'hi'
                  ? `परिवार के सदस्य चुनें (${selectedNames.length}/${effectiveTierCount})`
                  : `Choose family members (${selectedNames.length}/${effectiveTierCount})`}
              </span>
            </span>
            <button
              type="button"
              onClick={() => pushNav({ type: 'profileSubpage', page: 'family' })}
              className="text-[12px] font-bold text-[#0F5C6B] inline-flex items-center gap-1 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'नया जोड़ें' : 'Add new'}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {memberEvaluations.map(({ member, fit }) => (
              <MemberChip
                key={member.name}
                name={member.name}
                relation={member.relation || undefined}
                selected={fit.fits && selectedNames.includes(member.name)}
                disabled={!fit.fits}
                disabledReason={fit.reason}
                onClick={() => toggleMember(member.name, fit.fits)}
              />
            ))}
          </div>

          {eligibleMemberNames.length < effectiveTierCount && (
            <Banner
              variant="warning"
              message={
                language === 'hi'
                  ? `इस पैकेज के लिए उपयुक्त ${effectiveTierCount - eligibleMemberNames.length} और सदस्य जोड़ें।`
                  : `Add ${effectiveTierCount - eligibleMemberNames.length} more eligible ${
                      effectiveTierCount - eligibleMemberNames.length === 1 ? 'member' : 'members'
                    } who fits this package to continue.`
              }
              actionLabel={language === 'hi' ? 'सदस्य जोड़ें' : 'Add member'}
              onAction={() => pushNav({ type: 'profileSubpage', page: 'family' })}
            />
          )}

          {eligibleMemberNames.length >= effectiveTierCount &&
            selectedNames.length < effectiveTierCount && (
              <Banner
                variant="info"
                message={
                  language === 'hi'
                    ? `${effectiveTierCount} सदस्य चुनें या नया सदस्य जोड़ें।`
                    : `Select ${effectiveTierCount} eligible ${
                        effectiveTierCount === 1 ? 'member' : 'members'
                      } above, or add a new member.`
                }
                actionLabel={language === 'hi' ? 'सदस्य जोड़ें' : 'Add member'}
                onAction={() => pushNav({ type: 'profileSubpage', page: 'family' })}
              />
            )}
        </div>
      </div>

      {/* Allowed 1-line two-button confirmation layer when fewer members than tier selected */}
      {showNotEnoughLayer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-5">
          <div className="w-full max-w-[380px] bg-white rounded-[22px] p-5 border border-[#DCE8EA] shadow-[var(--shadow-e3)] flex flex-col gap-3">
            <h3 className="text-[16px] font-bold text-[#0B2B33] font-heading">
              {language === 'hi' ? 'पर्याप्त सदस्य नहीं चुने गए' : 'Not enough members added'}
            </h3>
            <p className="text-[13px] text-[#5B7480] leading-snug">
              {language === 'hi'
                ? `आपने ${effectiveTierCount} सदस्यों के लिए ${selectedNames.length} सदस्य चुने हैं।`
                : `You selected ${selectedNames.length} eligible member(s) for a ${effectiveTierCount}-member booking.`}
            </p>
            <div
              className={`grid gap-2.5 pt-1 ${
                eligibility.coupleOnly || selectedNames.length === 0 ? 'grid-cols-1' : 'grid-cols-2'
              }`}
            >
              <Button
                variant="secondary"
                onClick={() => {
                  setShowNotEnoughLayer(false);
                  pushNav({ type: 'profileSubpage', page: 'family' });
                }}
              >
                {language === 'hi' ? 'सदस्य जोड़ें' : 'Add members'}
              </Button>
              {!eligibility.coupleOnly && selectedNames.length > 0 && (
                <Button
                  variant="primary"
                  onClick={() => {
                    setShowNotEnoughLayer(false);
                    finalizeAdd(1, [selectedNames[0]]);
                  }}
                >
                  <Check className="w-4 h-4" />
                  <span>{language === 'hi' ? '1 सदस्य बुक करें' : 'Book 1 member'}</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      <BottomActionBar
        price={tierPricing.total}
        mrp={pkg.mrp * effectiveTierCount}
        caption={
          eligibility.coupleOnly
            ? coupleLabel
            : `${effectiveTierCount} ${
                effectiveTierCount === 1
                  ? language === 'hi'
                    ? 'सदस्य'
                    : 'member'
                  : language === 'hi'
                  ? 'सदस्य'
                  : 'members'
              }`
        }
        ctaLabel={
          canConfirmSelection
            ? language === 'hi'
              ? 'कार्ट में जोड़ें'
              : 'Add to Cart'
            : language === 'hi'
            ? 'सदस्य जोड़ें'
            : 'Add eligible member'
        }
        onCtaClick={() => {
          if (!canConfirmSelection && eligibleMemberNames.length < effectiveTierCount) {
            pushNav({ type: 'profileSubpage', page: 'family' });
            return;
          }
          handleConfirm();
        }}
        withBottomNavOffset
      />
    </div>
  );
};

export default SelectMembersPage;
