import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, MapPin, Search, ShoppingBag, X } from 'lucide-react';
import dataService, { ResolvedDestination } from '../../data/dataService';
import { useApp } from '../../state/AppContext';
import { formatPrice } from '../../utils/formatters';
import HomeArtwork, { getDestinationVisual } from '../home/HomeArtwork';
import { ErrorState, Header, Skeleton, Tabs } from '../../components/ui';

type AllConcernsTab = 'concerns' | 'lifestyle' | 'organs';

interface AllConcernsScreenProps {
  initialTab?: AllConcernsTab;
  onBack: () => void;
  onOpenCart: () => void;
}

export const AllConcernsScreen: React.FC<AllConcernsScreenProps> = ({
  initialTab = 'concerns',
  onBack,
  onOpenCart,
}) => {
  const {
    language,
    strings,
    cart,
    selectedPincode,
    setIsLocationSheetOpen,
    pushNav,
    resetNav,
    hasVisitedScreen,
    markScreenVisited,
  } = useApp();

  const homeStrings = strings.home;
  const catStrings = strings.catalogue;
  const [activeTab, setActiveTab] = useState<AllConcernsTab>(initialTab);
  const [query, setQuery] = useState('');
  const [retryTick, setRetryTick] = useState(0);

  const screenKey = 'allConcerns';
  const [isInitialLoading, setIsInitialLoading] = useState(() => !hasVisitedScreen(screenKey));

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!isInitialLoading) return;
    const t = window.setTimeout(() => {
      setIsInitialLoading(false);
      markScreenVisited(screenKey);
    }, 200);
    return () => window.clearTimeout(t);
  }, [isInitialLoading, markScreenVisited]);

  const concernSection = useMemo(
    () => dataService.getHomeSectionByAxis('Health Concern'),
    []
  );
  const lifestyleSection = useMemo(() => dataService.getHomeSectionByAxis('Lifestyle'), []);
  const organSection = useMemo(() => dataService.getHomeSectionByAxis('Organ'), []);

  const currentSection =
    activeTab === 'lifestyle'
      ? lifestyleSection
      : activeTab === 'organs'
      ? organSection
      : concernSection;

  const filteredDestinations = useMemo(() => {
    const items = currentSection?.liveDestinations || [];
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((dest) => {
      const enTitle = dest.title.toLowerCase();
      const hiTitle = dataService
        .getDestinationTitle(currentSection!.axis, dest.title, 'hi')
        .toLowerCase();
      const desc = (
        dataService.getDestinationCardDescription(dest, language) || ''
      ).toLowerCase();
      return enTitle.includes(q) || hiTitle.includes(q) || desc.includes(q);
    });
  }, [currentSection, query, language]);

  const headerTitle =
    activeTab === 'lifestyle'
      ? catStrings.allConcernsTabLifestyle || 'Lifestyle'
      : activeTab === 'organs'
      ? catStrings.allConcernsTabOrgans || 'Organs'
      : catStrings.allConcernsTitle;

  const searchPlaceholder =
    activeTab === 'lifestyle'
      ? catStrings.searchLifestylePlaceholder || 'Search lifestyle habits'
      : activeTab === 'organs'
      ? catStrings.searchOrgansPlaceholder || 'Search organs'
      : catStrings.searchConcernsPlaceholder;

  const handleOpenDestination = (dest: ResolvedDestination) => {
    if (dest.axis === 'Health Concern' && dest.slug === 'allergy') {
      pushNav({ type: 'allergyLanding' });
      return;
    }
    pushNav({ type: 'destination', axis: dest.axis, slug: dest.slug });
  };

  if (!concernSection && !lifestyleSection && !organSection) {
    return (
      <div className="min-h-screen bg-[#F4FAFA] flex flex-col font-sans pb-48">
        <Header
          variant="plain"
          title={headerTitle}
          onBack={onBack}
          cartCount={cart.length}
          onCartClick={onOpenCart}
        />
        <div className="p-4">
          <ErrorState
            title={language === 'hi' ? 'श्रेणियाँ लोड नहीं हो सकीं' : 'Could not load categories'}
            message={
              language === 'hi'
                ? 'हम इस समय स्वास्थ्य श्रेणियाँ लोड नहीं कर सके। कृपया पुनः प्रयास करें या होम पर जाएँ।'
                : 'We could not load health categories right now. Please try again or return Home.'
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
    <div key={retryTick} className="min-h-screen bg-[#F4FAFA] flex flex-col font-sans pb-48 select-none">
      {/* Unified Dark-Teal Sticky Header with Search */}
      <header
        className="sticky top-0 z-30 w-full px-4 pt-3 pb-3.5 text-white shadow-md"
        style={{
          background:
            'linear-gradient(155deg, #213A58 0%, #0C6478 58%, #0F7E8D 100%)',
        }}
      >
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={onBack}
              aria-label={strings.details?.back || 'Back'}
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="text-[16px] font-extrabold font-heading text-white leading-tight break-normal [overflow-wrap:break-word]">
                {headerTitle}
              </h1>
              <button
                type="button"
                onClick={() => setIsLocationSheetOpen(true)}
                className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#CCF4EF] cursor-pointer text-left"
              >
                <MapPin className="w-3 h-3 text-[#80EE98] shrink-0" />
                <span className="leading-snug">
                  {(homeStrings.locationLabel || 'Delhi • {pincode}').replace(
                    '{pincode}',
                    selectedPincode || '110016'
                  )}
                </span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label="View Cart"
            className="relative w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4.5 h-4.5 text-white" />
            {cart.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF8FA3] text-white text-[10px] font-black flex items-center justify-center tabular-nums">
                {cart.length}
              </span>
            )}
          </button>
        </div>

        <div className="relative flex items-center min-h-[44px] py-1 rounded-2xl bg-white px-3.5 shadow-sm">
          <Search className="w-4 h-4 text-[#0C6478] shrink-0 mr-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="flex-1 min-w-0 text-[13.5px] text-[#213A58] placeholder:text-[#5B7186]/75 bg-transparent focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={strings.common.clearAll}
              className="p-1.5 text-[#5B7186] hover:text-[#213A58] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      <div className="px-4 pt-3.5 flex flex-col gap-4">
        {/* Segmented Tabs: Health Concerns | Lifestyle | Organs */}
        <Tabs
          value={activeTab}
          onChange={(tab) => {
            setActiveTab(tab);
            setQuery('');
          }}
          items={[
            {
              id: 'concerns',
              label: catStrings.allConcernsTabConcerns || 'Health Concerns',
              count: concernSection?.liveDestinations.length || 0,
            },
            {
              id: 'lifestyle',
              label: catStrings.allConcernsTabLifestyle || 'Lifestyle',
              count: lifestyleSection?.liveDestinations.length || 0,
            },
            {
              id: 'organs',
              label: catStrings.allConcernsTabOrgans || 'Organs',
              count: organSection?.liveDestinations.length || 0,
            },
          ]}
        />

        {isInitialLoading ? (
          <Skeleton variant="list" count={4} />
        ) : filteredDestinations.length === 0 ? (
          <div className="bg-white rounded-[22px] p-6 border border-[#0C6478]/12 text-center flex flex-col items-center gap-3">
            <p className="text-[14px] font-bold text-[#213A58]">
              {homeStrings.searchNoResults}
            </p>
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="h-9 px-4 rounded-full bg-[#0C6478] text-white text-[12px] font-bold cursor-pointer"
              >
                {strings.common.clearAll}
              </button>
            )}
          </div>
        ) : (
          /* 3-Column Grid (Blueprint C8) */
          <div className="grid grid-cols-3 gap-2.5">
            {filteredDestinations.map((dest) => {
              const vis = getDestinationVisual(dest.axis, dest.title, dest.slug);
              const title = dataService.getDestinationTitle(dest.axis, dest.title, language);
              const organPrice =
                activeTab === 'organs'
                  ? dest.featured?.price ?? dest.livePackages[0]?.price
                  : undefined;

              return (
                <button
                  key={`${dest.axis}-${dest.slug}`}
                  type="button"
                  onClick={() => handleOpenDestination(dest)}
                  className="bg-white rounded-[18px] p-2.5 border border-[#0C6478]/12 shadow-[0_2px_10px_rgba(12,100,120,0.05)] flex flex-col items-center text-center gap-2 cursor-pointer active:scale-[0.97] transition-transform"
                >
                  <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0">
                    <HomeArtwork
                      imageSlot={dest.imageSlot}
                      assetKey={vis.assetKey}
                      icon={vis.icon}
                      variant="card"
                      iconSize="md"
                      gradient={vis.gradient}
                      className="w-full h-full"
                    />
                  </div>
                  <span className="text-[12px] font-extrabold text-[#213A58] font-heading leading-tight break-normal [overflow-wrap:break-word]">
                    {title}
                  </span>
                  {organPrice != null && (
                    <span className="text-[11px] font-bold text-[#0C6478] tabular-nums leading-none">
                      {formatPrice(organPrice)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AllConcernsScreen;
