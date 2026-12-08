import React, { useEffect, useState } from 'react';
import { RefreshCw, WifiOff } from 'lucide-react';
import ImageSlot from './ImageSlot';

export interface DoctorPageShellProps {
  loading?: boolean;
  skeletonMode?: 'home' | 'list' | 'specialities' | 'wizard';
  error?: boolean;
  onRetry?: () => void;
  onGoToDoctors?: () => void;
  empty?: {
    slot: string;
    title: string;
    subtitle: string;
    primaryLabel?: string;
    onPrimary?: () => void;
    secondaryLabel?: string;
    onSecondary?: () => void;
  };
  language?: string;
  children: React.ReactNode;
}

const ShimmerBlock: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`bg-[#EAF7F4] animate-pulse motion-reduce:animate-none ${className}`} />
);

export const DoctorPageShell: React.FC<DoctorPageShellProps> = ({
  loading = false,
  skeletonMode = 'list',
  error = false,
  onRetry,
  onGoToDoctors,
  empty,
  language = 'en',
  children,
}) => {
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const goOnline = () => setIsOffline(false);
    const goOffline = () => setIsOffline(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  if (loading) {
    return (
      <div className="px-4 py-4 flex flex-col gap-4" aria-busy="true">
        {skeletonMode === 'home' && (
          <>
            <ShimmerBlock className="h-[48px] rounded-full w-full" />
            <ShimmerBlock className="h-[196px] rounded-[24px] w-full" />
            <ShimmerBlock className="h-[76px] rounded-[20px] w-full" />
            <ShimmerBlock className="h-[76px] rounded-[20px] w-full" />
            <ShimmerBlock className="h-[76px] rounded-[20px] w-full" />
            <div className="grid grid-cols-3 gap-3">
              <ShimmerBlock className="h-[108px] rounded-[20px]" />
              <ShimmerBlock className="h-[108px] rounded-[20px]" />
              <ShimmerBlock className="h-[108px] rounded-[20px]" />
            </div>
          </>
        )}
        {skeletonMode === 'list' && (
          <>
            <div className="flex gap-2">
              <ShimmerBlock className="h-[40px] w-20 rounded-full" />
              <ShimmerBlock className="h-[40px] w-24 rounded-full" />
              <ShimmerBlock className="h-[40px] w-28 rounded-full" />
            </div>
            <ShimmerBlock className="h-[132px] rounded-[20px] w-full" />
            <ShimmerBlock className="h-[132px] rounded-[20px] w-full" />
            <ShimmerBlock className="h-[132px] rounded-[20px] w-full" />
          </>
        )}
        {skeletonMode === 'specialities' && (
          <div className="grid grid-cols-3 gap-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <ShimmerBlock key={i} className="h-[108px] rounded-[20px]" />
            ))}
          </div>
        )}
        {skeletonMode === 'wizard' && (
          <>
            <ShimmerBlock className="h-[68px] rounded-[20px] w-full" />
            <div className="grid grid-cols-3 gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <ShimmerBlock key={i} className="h-[108px] rounded-[20px]" />
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-4 py-12 flex flex-col items-center text-center gap-4">
        <div className="w-32">
          <ImageSlot slot="empty_no_doctors" ratio="4:3" rounded="md" className="w-full" />
        </div>
        <div className="max-w-[290px]">
          <h2 className="doc-title text-[#0B2B33]">
            {language === 'hi' ? 'अभी डॉक्टर लोड नहीं हो सके' : 'Could not load doctors right now'}
          </h2>
          <p className="doc-body text-[#5B7480] mt-1">
            {language === 'hi'
              ? 'कृपया पुनः प्रयास करें या डॉक्टर पेज पर वापस जाएँ।'
              : 'Please try again or return to Doctors.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="min-h-[44px] px-5 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13.5px] font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{language === 'hi' ? 'पुनः प्रयास करें' : 'Try again'}</span>
            </button>
          )}
          {onGoToDoctors && (
            <button
              type="button"
              onClick={onGoToDoctors}
              className="min-h-[44px] px-5 rounded-full bg-white border border-[#0B2B33]/12 text-[#0B2B33] text-[13.5px] font-semibold cursor-pointer"
            >
              {language === 'hi' ? 'डॉक्टर पर जाएँ' : 'Go to Doctors'}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {isOffline && (
        <div className="mx-4 mt-3 px-3.5 py-2.5 rounded-[16px] bg-white text-[#A86A0A] doc-small font-semibold flex items-center gap-2 border border-[#A86A0A]/40">
          <WifiOff className="w-4 h-4 shrink-0 text-[#A86A0A]" />
          <span>
            {language === 'hi'
              ? 'आप ऑफ़लाइन हैं। आपका विवरण सहेजा गया है।'
              : 'You are offline. Your details are saved.'}
          </span>
        </div>
      )}

      {empty ? (
        <div className="px-4 py-10 flex flex-col items-center text-center gap-4">
          <div className="w-36">
            <ImageSlot slot={empty.slot} ratio="4:3" rounded="md" className="w-full" />
          </div>
          <div className="max-w-[300px]">
            <h2 className="doc-title text-[#0B2B33]">{empty.title}</h2>
            <p className="doc-body text-[#5B7480] mt-1">{empty.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-1">
            {empty.primaryLabel && empty.onPrimary && (
              <button
                type="button"
                onClick={empty.onPrimary}
                className="min-h-[44px] px-5 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13.5px] font-semibold cursor-pointer"
              >
                {empty.primaryLabel}
              </button>
            )}
            {empty.secondaryLabel && empty.onSecondary && (
              <button
                type="button"
                onClick={empty.onSecondary}
                className="min-h-[44px] px-5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13.5px] font-semibold cursor-pointer"
              >
                {empty.secondaryLabel}
              </button>
            )}
          </div>
        </div>
      ) : (
        children
      )}
    </div>
  );
};

export default DoctorPageShell;
