import React from 'react';
import { Sparkles, Stethoscope, ArrowLeft, Home } from 'lucide-react';
import { BlueprintPageId, getRouteMeta } from '../../navigation/routes';
import { Header, Button, DotGridOverlay, StreamLines } from '../../components/ui';
import { useApp } from '../../state/AppContext';

interface BlueprintPlaceholderScreenProps {
  pageId: BlueprintPageId;
  customTitle?: string;
  onBack?: () => void;
  isRootTab?: boolean;
}

export const BlueprintPlaceholderScreen: React.FC<BlueprintPlaceholderScreenProps> = ({
  pageId,
  customTitle,
  onBack,
  isRootTab = false,
}) => {
  const { language, popNav, resetNav, setActiveTab } = useApp();
  const meta = getRouteMeta(pageId);
  const title =
    customTitle ||
    (language === 'hi' && meta?.titleHi ? meta.titleHi : meta?.title) ||
    (language === 'hi' ? 'आने वाला अनुभाग' : 'Upcoming section');

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      popNav();
    }
  };

  const handleGoHome = () => {
    resetNav();
    setActiveTab('home');
  };

  const HeroIcon = pageId === 'DR1' ? Stethoscope : Sparkles;

  return (
    <div className="min-h-screen bg-[var(--surface)] pb-28 flex flex-col">
      <Header variant="plain" title={title} onBack={isRootTab ? undefined : handleBack} />

      <div className="p-4 flex flex-col gap-4">
        <div
          className="relative overflow-hidden rounded-[22px] p-5 text-white"
          style={{
            background: 'linear-gradient(160deg, var(--teal-950) 0%, var(--teal-700) 100%)',
          }}
        >
          <StreamLines opacity={0.1} />
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <HeroIcon className="w-5 h-5 text-[var(--mint-300)]" />
            </div>
            <div className="min-w-0">
              <h1 className="ds-h2 text-white truncate">{title}</h1>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden bg-white rounded-[18px] border border-[var(--line)] p-6 text-center flex flex-col items-center gap-3 shadow-[var(--e1)]">
          <DotGridOverlay opacity={0.04} />
          <div className="relative z-10 flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[var(--mint-50)] text-[var(--teal-700)] flex items-center justify-center">
              <HeroIcon className="w-6 h-6" />
            </div>
            <h2 className="ds-h3 text-[var(--ink)]">
              {language === 'hi' ? 'अगले अपडेट में आ रहा है' : 'Coming in the next update'}
            </h2>
            <p className="ds-body text-[var(--slate)] max-w-[300px]">
              {meta?.plannedSummary ||
                (language === 'hi'
                  ? 'यह अनुभाग अगले अपडेट में उपलब्ध होगा।'
                  : 'This section will be available in the next update.')}
            </p>
            <div className="flex items-center gap-2.5 pt-2 w-full max-w-[280px]">
              {!isRootTab && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1"
                  icon={<ArrowLeft className="w-4 h-4" />}
                  onClick={handleBack}
                >
                  {language === 'hi' ? 'वापस' : 'Back'}
                </Button>
              )}
              <Button
                variant="primary"
                size="sm"
                className="flex-1"
                icon={<Home className="w-4 h-4" />}
                onClick={handleGoHome}
              >
                {language === 'hi' ? 'होम' : 'Home'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlueprintPlaceholderScreen;
