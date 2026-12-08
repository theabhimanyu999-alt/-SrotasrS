import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Home,
  MapPin,
  PhoneCall,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import HomeArtwork from '../home/HomeArtwork';
import {
  Banner,
  Button,
  ErrorState,
  FormField,
  Header,
  Skeleton,
  StepList,
  Toast,
} from '../../components/ui';

export const HomeCollectionLandingPage: React.FC = () => {
  const {
    strings,
    language,
    user,
    selectedPincode,
    cart,
    popNav,
    pushNav,
    resetNav,
    openCart,
    setFlowContext,
    submitCallbackTicket,
    hasVisitedScreen,
    markScreenVisited,
  } = useApp();
  const [retryTick, setRetryTick] = useState(0);

  const hc = strings.homeCollectionPage;
  const visitKey = 'homeCollectionLanding';

  const [skeletonReady, setSkeletonReady] = useState<boolean>(() =>
    hasVisitedScreen(visitKey)
  );
  const [mobile, setMobile] = useState('9876543210');
  const [name, setName] = useState(user.name || '');
  const [consent, setConsent] = useState(true);
  const [errors, setErrors] = useState<{ mobile?: string; name?: string; consent?: string }>({});
  const [submittedTicketId, setSubmittedTicketId] = useState<string | null>(null);
  const [toastOpen, setToastOpen] = useState(false);

  useEffect(() => {
    if (hasVisitedScreen(visitKey)) {
      setSkeletonReady(true);
      return;
    }
    const t = setTimeout(() => {
      markScreenVisited(visitKey);
      setSkeletonReady(true);
    }, 180);
    return () => clearTimeout(t);
  }, [hasVisitedScreen, markScreenVisited]);

  const handleSubmitCallback = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = mobile.replace(/\D/g, '');
    const nextErrors: { mobile?: string; name?: string; consent?: string } = {};

    if (digits.length !== 10) {
      nextErrors.mobile = hc.validationMobile;
    }
    if (!name.trim()) {
      nextErrors.name = hc.validationName;
    }
    if (!consent) {
      nextErrors.consent = hc.validationConsent;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const ticket = submitCallbackTicket({
      mobile: digits,
      name: name.trim(),
      city: 'Delhi NCR',
      pincode: selectedPincode || '110001',
      topic: 'Home collection',
    });
    setSubmittedTicketId(ticket.id);
    setToastOpen(true);
  };

  const handleChooseTests = () => {
    setFlowContext({
      type: 'homeCollection',
      id: 'home-collection',
      label: hc.stickyChipLabel,
    });
    pushNav({ type: 'tileLanding', tileId: 'blood' });
  };

  const trustCards = [
    { icon: Home, title: hc.trust1Title, sub: hc.trust1Sub },
    { icon: Clock, title: hc.trust2Title, sub: hc.trust2Sub },
    { icon: UserCheck, title: hc.trust3Title, sub: hc.trust3Sub },
  ];

  if (!hc) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col font-sans pb-48">
        <Header
          variant="plain"
          title={language === 'hi' ? 'होम कलेक्शन' : 'Home Collection'}
          onBack={popNav}
          cartCount={cart.length}
          onCartClick={openCart}
        />
        <div className="p-4">
          <ErrorState
            title={language === 'hi' ? 'होम कलेक्शन लोड नहीं हो सका' : 'Page could not load'}
            message={
              language === 'hi'
                ? 'हम इस समय होम कलेक्शन विवरण लोड नहीं कर सके। कृपया पुनः प्रयास करें या होम पर जाएँ।'
                : 'We could not load home collection details right now. Please try again or return Home.'
            }
            retryLabel={language === 'hi' ? 'पुनः प्रयास करें' : 'Try again'}
            onRetry={() => setRetryTick((prev) => prev + 1)}
            goHomeLabel={language === 'hi' ? 'होम पर जाएँ' : 'Go Home'}
            onGoHome={resetNav}
          />
        </div>
      </div>
    );
  }

  return (
    <div key={retryTick} className="min-h-screen bg-[#F3F9F9] flex flex-col font-sans pb-48 select-none">
      <Header
        variant="plain"
        title={hc.headerTitle}
        onBack={popNav}
        cartCount={cart.length}
        onCartClick={openCart}
      />

      {!skeletonReady ? (
        <Skeleton variant="hub" />
      ) : (
        <div className="px-4 pt-3 flex flex-col gap-4">
          {/* Hero Banner with clean teal gradient + centered artwork icon fallback */}
          <div
            className="relative overflow-hidden rounded-[24px] p-5 text-white shadow-[var(--shadow-e2)] flex flex-col gap-3"
            style={{ background: 'linear-gradient(145deg, #072F3A 0%, #0F5C6B 60%, #138A94 100%)' }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                <span className="self-start px-2.5 py-0.5 rounded-full bg-white/15 text-[#7EE0C3] text-[10.5px] font-bold uppercase tracking-wider">
                  {hc.heroBadge}
                </span>
                <h2 className="text-[21px] font-extrabold font-heading leading-tight">
                  {hc.heroTitle}
                </h2>
                <p className="text-[12.5px] text-white/90 leading-relaxed">
                  {hc.heroSub}
                </p>
                <span className="self-start mt-1 px-2.5 py-0.5 rounded-full bg-white/15 text-[#D6F3EA] text-[11px] font-semibold leading-snug">
                  {strings.home.trustFreeCollection}
                </span>
              </div>
              <HomeArtwork
                assetKey="step-collector"
                icon="home"
                variant="tile"
                iconSize="lg"
                gradient="linear-gradient(145deg, #0F5C6B 0%, #138A94 100%)"
                className="w-16 h-16 rounded-2xl shrink-0 border border-white/20"
              />
            </div>
          </div>

          {/* 3 Trust Pillars */}
          <div className="grid grid-cols-3 gap-2">
            {trustCards.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-[18px] p-3 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-1.5"
                >
                  <div className="w-8 h-8 rounded-xl bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="text-[12.5px] font-extrabold text-[#0B2B33] leading-snug">
                    {item.title}
                  </div>
                  <p className="text-[11px] text-[#5B7480] leading-snug">
                    {item.sub}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Schedule Your Test Today: Prefilled Editable Callback Form + Choose Tests Route */}
          <form
            onSubmit={handleSubmitCallback}
            className="bg-white rounded-[22px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-3.5"
          >
            <div>
              <h3 className="text-[17px] font-extrabold text-[#0B2B33] font-heading leading-snug">
                {hc.scheduleHeading}
              </h3>
              <p className="text-[12.5px] text-[#5B7480] leading-snug mt-0.5">
                {hc.scheduleSub}
              </p>
            </div>

            {submittedTicketId && (
              <Banner
                variant="success"
                title={hc.callbackSubmittedTitle.replace('{id}', submittedTicketId)}
                message={hc.callbackSubmittedSub}
              />
            )}

            <FormField
              label={hc.mobileLabel}
              required
              value={mobile}
              onChange={(e) => {
                setMobile(e.target.value.replace(/\D/g, '').slice(0, 10));
                if (errors.mobile) setErrors((prev) => ({ ...prev, mobile: undefined }));
              }}
              inputMode="numeric"
              maxLength={10}
              placeholder={hc.mobilePlaceholder}
              error={errors.mobile}
            />

            <FormField
              label={hc.nameLabel}
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder={hc.namePlaceholder}
              error={errors.name}
            />

            {/* City & Pincode Row */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[12.5px] font-semibold text-[#0B2B33]">
                {hc.cityLabel}
              </label>
              <div className="min-h-[46px] rounded-[14px] border border-[#DCE8EA] bg-[#F3F9F9] px-3.5 py-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <MapPin className="w-4 h-4 text-[#0F5C6B] shrink-0" />
                  <span className="text-[13.5px] font-semibold text-[#0B2B33]">
                    Delhi NCR • {selectedPincode || '110001'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => pushNav({ type: 'locationPage' })}
                  className="text-[12.5px] font-bold text-[#0F5C6B] hover:underline cursor-pointer shrink-0"
                >
                  {hc.changeCity}
                </button>
              </div>
            </div>

            {/* Consent Checkbox */}
            <div className="flex flex-col gap-1">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    if (errors.consent) setErrors((prev) => ({ ...prev, consent: undefined }));
                  }}
                  className="mt-1 w-4 h-4 accent-[#0F5C6B] rounded shrink-0"
                />
                <span className="text-[12px] text-[#5B7480] leading-relaxed">
                  {hc.consentText}
                </span>
              </label>
              {errors.consent && (
                <p className="text-[12px] font-medium text-[#D64545]">{errors.consent}</p>
              )}
            </div>

            <div className="flex flex-col gap-2.5 pt-1">
              <Button
                type="submit"
                variant="primary"
                fullWidth
                icon={<PhoneCall className="w-4 h-4" />}
              >
                {hc.submitCallbackBtn}
              </Button>

              <Button
                type="button"
                variant="secondary"
                fullWidth
                icon={<CheckCircle2 className="w-4 h-4" />}
                onClick={handleChooseTests}
              >
                {hc.chooseTestsBtn}
              </Button>
            </div>
          </form>

          {/* 4-Step Home Collection Journey */}
          <div className="bg-white rounded-[22px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4.5 h-4.5 text-[#1E9E6A] shrink-0" />
              <h3 className="text-[16px] font-extrabold text-[#0B2B33] font-heading">
                {hc.journeyHeading}
              </h3>
            </div>
            <StepList
              steps={(hc.journeySteps || []).map((s: { title: string; desc: string }) => ({
                title: s.title,
                subtitle: s.desc,
              }))}
            />
          </div>

          <div className="px-2 pb-1 text-center flex flex-col gap-1">
            <p className="text-[11.5px] text-[#5B7480] leading-snug">
              {strings.home.homeFooterFreeCollection}
            </p>
            <p className="text-[11.5px] text-[#5B7480] leading-snug">
              {strings.catalogue?.medicalNote}
            </p>
          </div>
        </div>
      )}

      <Toast
        isOpen={toastOpen}
        message={
          submittedTicketId
            ? hc.callbackSubmittedTitle.replace('{id}', submittedTicketId)
            : ''
        }
        onClose={() => setToastOpen(false)}
      />
    </div>
  );
};

export default HomeCollectionLandingPage;
