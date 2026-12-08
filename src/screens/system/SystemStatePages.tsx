import React, { useState } from 'react';
import {
  AlertTriangle,
  Download,
  MapPinOff,
  Phone,
  RefreshCw,
  ShieldAlert,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { Banner, Button, EmptyState, ErrorState, Header } from '../../components/ui';

export interface SystemStatePageProps {
  pageId: 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6';
  info?: string;
}

export const SystemStatePages: React.FC<SystemStatePageProps> = ({ pageId, info }) => {
  const { popNav, navigate, pushNav, openHelp } = useApp();
  const [notifyMobile, setNotifyMobile] = useState('');
  const [notified, setNotified] = useState(false);

  if (pageId === 'S1') {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
        <Header variant="plain" title="Connection Offline" onBack={popNav} />
        <div className="px-4 py-8 flex-1 flex flex-col items-center justify-center text-center gap-4">
          <div className="w-16 h-16 rounded-[20px] bg-[#072F3A] text-[#F4A62A] flex items-center justify-center">
            <WifiOff className="w-8 h-8" />
          </div>
          <h2 className="text-[20px] font-bold text-[#0B2B33] font-heading">You are offline</h2>
          <p className="text-[13.5px] text-[#5B7480] max-w-[300px]">
            Your saved lab reports and bookings remain available offline. Reconnect to book new slots.
          </p>
          <Button variant="primary" onClick={() => window.location.reload()}>
            <RefreshCw className="w-4 h-4" />
            <span>Retry connection</span>
          </Button>
        </div>
      </div>
    );
  }

  if (pageId === 'S2') {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
        <Header variant="plain" title="App Update" onBack={popNav} />
        <div className="px-4 py-8 flex-1 flex flex-col items-center justify-center text-center gap-4">
          <div className="w-16 h-16 rounded-[20px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center">
            <Download className="w-8 h-8" />
          </div>
          <h2 className="text-[20px] font-bold text-[#0B2B33] font-heading">Update available</h2>
          <p className="text-[13.5px] text-[#5B7480] max-w-[300px]">
            A newer version of Srotas includes updated lab packages and faster Report Story loading.
          </p>
          <Button variant="primary" onClick={() => window.location.reload()}>
            Update Now
          </Button>
        </div>
      </div>
    );
  }

  if (pageId === 'S3') {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
        <Header variant="plain" title="Empty States" onBack={popNav} />
        <div className="px-4 py-4 flex flex-col gap-4">
          <EmptyState
            title="Your cart is empty"
            description="Add blood tests or preventive health checkups to get started."
            actionLabel="Browse tests"
            onAction={() => navigate('tests')}
          />
          <EmptyState
            title="No bookings yet"
            description="Your home collection and lab visit bookings will appear here."
          />
        </div>
      </div>
    );
  }

  if (pageId === 'S4') {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
        <Header variant="plain" title="Something Went Wrong" onBack={popNav} />
        <div className="px-4 py-8">
          <ErrorState
            title="We could not complete this request"
            message={info || 'Please try again in a moment, or reach our Delhi care team.'}
            onRetry={popNav}
          />
        </div>
      </div>
    );
  }

  if (pageId === 'S5') {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
        <Header variant="plain" title="Permission Needed" onBack={popNav} />
        <div className="px-4 py-6 flex flex-col gap-4">
          <div className="bg-white rounded-[18px] p-5 border border-[#DCE8EA] flex flex-col items-center text-center gap-3">
            <div className="w-14 h-14 rounded-[16px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h2 className="text-[18px] font-bold text-[#0B2B33] font-heading">
              {info || 'Camera or Location permission was denied'}
            </h2>
            <p className="text-[13px] text-[#5B7480] leading-relaxed">
              You can allow access in your browser site settings anytime, or choose an address / upload a file manually.
            </p>
            <Button variant="primary" fullWidth onClick={popNav}>
              Go Back
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // S6: Area not serviceable
  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
      <Header
        variant="plain"
        title="Area Not Serviceable Yet"
        subtitle={info ? `Pincode ${info}` : undefined}
        onBack={popNav}
      />
      <div className="px-4 py-4 flex flex-col gap-4">
        <div className="bg-white rounded-[18px] p-5 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-3">
          <div className="w-12 h-12 rounded-[14px] bg-[#F4A62A]/18 text-[#0B2B33] flex items-center justify-center">
            <MapPinOff className="w-6 h-6" />
          </div>
          <h2 className="text-[18px] font-bold text-[#0B2B33] font-heading">
            Home collection is coming soon to {info || 'this pincode'}
          </h2>
          <p className="text-[13px] text-[#5B7480] leading-relaxed">
            Our morning phlebotomists currently cover Delhi NCR pincodes. Scans & partner lab visits in South & Central Delhi are still available to book.
          </p>

          {!notified ? (
            <div className="flex items-center gap-2 pt-1">
              <input
                type="tel"
                maxLength={10}
                value={notifyMobile}
                onChange={(e) => setNotifyMobile(e.target.value.replace(/\D/g, ''))}
                placeholder="10-digit mobile for launch alert"
                className="flex-1 min-h-[44px] px-3.5 rounded-[14px] border border-[#DCE8EA] text-[13.5px] tabular-nums"
              />
              <Button
                variant="primary"
                disabled={notifyMobile.length < 10}
                onClick={() => setNotified(true)}
                className="min-h-[44px]"
              >
                Notify me
              </Button>
            </div>
          ) : (
            <Banner
              variant="success"
              message="Thank you! We will notify you on WhatsApp or SMS when home collection starts in your area."
            />
          )}
        </div>

        <Button
          variant="secondary"
          fullWidth
          onClick={() => pushNav({ type: 'tileLanding', tileId: 'scans' })}
        >
          <AlertTriangle className="w-4 h-4 hidden" />
          <span>Book Scans & Partner Lab Visits Instead</span>
        </Button>

        <Button
          variant="ghost"
          fullWidth
          onClick={() => openHelp({ context: 'Area Not Serviceable', preselected: 'call' })}
        >
          <Phone className="w-4 h-4" />
          <span>Talk to Delhi Care Desk</span>
        </Button>
      </div>
    </div>
  );
};

export default SystemStatePages;
