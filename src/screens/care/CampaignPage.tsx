import React, { useEffect, useMemo, useState } from 'react';
import dataService, { PackageItem, TestItem } from '../../data/dataService';
import { useApp } from '../../state/AppContext';
import HomeArtwork from '../home/HomeArtwork';
import { PackageCatalogueCard, TestRowCard } from '../../components/CatalogueCards';
import {
  Accordion,
  AdvisorBanner,
  EmptyState,
  ErrorState,
  Header,
  Skeleton,
} from '../../components/ui';

interface CampaignPageProps {
  slug: string;
}

export const CampaignPage: React.FC<CampaignPageProps> = ({ slug }) => {
  const {
    language,
    strings,
    cart,
    popNav,
    pushNav,
    resetNav,
    openCart,
    openHelp,
    hasVisitedScreen,
    markScreenVisited,
  } = useApp();
  const [retryTick, setRetryTick] = useState(0);

  const cStrings = strings.campaigns;
  const visitKey = `campaignPage:${slug}`;
  const [skeletonReady, setSkeletonReady] = useState<boolean>(() =>
    hasVisitedScreen(visitKey)
  );

  useEffect(() => {
    if (hasVisitedScreen(visitKey)) {
      setSkeletonReady(true);
      return;
    }
    setSkeletonReady(false);
    const t = setTimeout(() => {
      markScreenVisited(visitKey);
      setSkeletonReady(true);
    }, 180);
    return () => clearTimeout(t);
  }, [visitKey, hasVisitedScreen, markScreenVisited]);

  const campaign = useMemo(() => dataService.getCampaignBySlug(slug), [slug]);
  const title = language === 'hi' ? campaign.titleHi : campaign.titleEn;
  const badge = language === 'hi' ? campaign.badgeHi : campaign.badgeEn;
  const intro = language === 'hi' ? campaign.introHi : campaign.introEn;
  const faqs = language === 'hi' ? campaign.faqsHi : campaign.faqsEn;

  const openPackage = (pkg: PackageItem, section?: 'includes') =>
    pushNav({ type: 'packageDetail', id: pkg.id, initialSection: section });
  const openTest = (test: TestItem) => pushNav({ type: 'testDetail', id: test.id });

  if (!campaign || (skeletonReady && campaign.packages.length === 0 && campaign.tests.length === 0)) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col font-sans pb-48">
        <Header
          variant="plain"
          title={title || cStrings.headerTitle}
          onBack={popNav}
          cartCount={cart.length}
          onCartClick={openCart}
        />
        <div className="p-4">
          <ErrorState
            title={language === 'hi' ? 'अभियान लोड नहीं हो सका' : 'Campaign unavailable'}
            message={
              language === 'hi'
                ? 'हम इस समय यह अभियान लोड नहीं कर सके। कृपया पुनः प्रयास करें या होम पर जाएँ।'
                : 'We could not load this campaign right now. Please try again or return Home.'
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
        title={title || cStrings.headerTitle}
        onBack={popNav}
        cartCount={cart.length}
        onCartClick={openCart}
      />

      {!skeletonReady ? (
        <Skeleton variant="hub" />
      ) : (
        <div className="px-4 pt-3 flex flex-col gap-5">
          {/* Hero Banner */}
          <div
            className="relative overflow-hidden rounded-[24px] p-5 text-white shadow-[var(--shadow-e2)] flex items-center justify-between gap-3"
            style={{
              background: 'linear-gradient(145deg, #072F3A 0%, #0F5C6B 58%, #138A94 100%)',
            }}
          >
            <div className="min-w-0 flex-1 flex flex-col gap-1.5">
              <span className="self-start px-2.5 py-0.5 rounded-full bg-white/15 text-[#7EE0C3] text-[10.5px] font-bold uppercase tracking-wider">
                {badge}
              </span>
              <h2 className="text-[20px] font-extrabold font-heading leading-snug">
                {title}
              </h2>
              <p className="text-[12.5px] text-white/90 leading-relaxed">
                {intro}
              </p>
            </div>
            <HomeArtwork
              imageSlot={campaign.imageSlot}
              icon={campaign.icon}
              variant="card"
              iconSize="lg"
              gradient="linear-gradient(145deg, #0F5C6B 0%, #138A94 100%)"
              className="w-20 h-20 rounded-2xl shrink-0 border border-white/20"
            />
          </div>

          {/* Curated Packages */}
          {campaign.packages.length > 0 && (
            <section className="flex flex-col gap-2.5">
              <h3 className="text-[16px] font-extrabold text-[#0B2B33] font-heading">
                {cStrings.recommendedTitle}
              </h3>
              <div className="-mx-4 px-4 flex items-start gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-1">
                {campaign.packages.map((pkg) => (
                  <PackageCatalogueCard
                    key={pkg.id}
                    pkg={pkg}
                    layout="carousel"
                    onOpen={openPackage}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Individual Tests */}
          {campaign.tests.length > 0 && (
            <section className="flex flex-col gap-2.5">
              <h3 className="text-[16px] font-extrabold text-[#0B2B33] font-heading">
                {strings.catalogue.testsSectionHeading}
              </h3>
              <div className="flex flex-col gap-2.5">
                {campaign.tests.map((test) => (
                  <TestRowCard key={test.id} test={test} onOpen={openTest} />
                ))}
              </div>
            </section>
          )}

          {campaign.packages.length === 0 && campaign.tests.length === 0 && (
            <EmptyState
              title={strings.catalogue.noItemsInDestination}
              actionLabel={strings.details.back}
              onAction={popNav}
            />
          )}

          {/* FAQs */}
          {faqs.length > 0 && (
            <section className="flex flex-col gap-2.5">
              <h3 className="text-[16px] font-extrabold text-[#0B2B33] font-heading">
                {cStrings.faqsTitle}
              </h3>
              <Accordion
                items={faqs.map((faq, idx) => ({
                  id: `campaign-faq-${idx}`,
                  title: faq.q,
                  content: (
                    <p className="text-[13px] text-[#5B7480] leading-relaxed">
                      {faq.a}
                    </p>
                  ),
                }))}
              />
            </section>
          )}

          {/* Advisor Banner */}
          <AdvisorBanner
            onCall={() => openHelp({ context: title, preselected: 'call' })}
            onCallback={() => pushNav({ type: 'callbackPage' })}
          />
        </div>
      )}
    </div>
  );
};

export default CampaignPage;
