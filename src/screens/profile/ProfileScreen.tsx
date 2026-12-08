import React, { useState, useMemo } from 'react';
import {
  Users,
  MapPin,
  Package,
  Stethoscope,
  FileText,
  Activity,
  Languages,
  Bell,
  HelpCircle,
  Phone,
  MessageSquare,
  PhoneCall,
  Info,
  FileCheck,
  ShieldCheck,
  RotateCcw,
  AlertTriangle,
  Building2,
  Share2,
  Gift,
  ChevronRight,
  User,
  Wallet,
  Settings,
  Award,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import contactConfig from '../../config/contact';
import { brand } from '../../config/brand';
import { featureFlags } from '../../config/features';
import { PullToRefresh, useTabSessionLoading } from '../../components/loading';
import { Skeleton, Header } from '../../components/ui';
import FitLabel from '../../components/FitLabel';
import { formatPrice } from '../../utils/formatters';

interface ProfileScreenProps {
  onNavigateToCare: (options?: {
    type: 'tests' | 'packages' | 'doctors';
    categoryOrConcern?: string;
    packageId?: string;
    forTarget?: 'Everyone' | 'Women' | 'Men' | 'Kids' | 'Seniors';
  }) => void;
  onNavigateToJourneys: () => void;
}

interface ProfileRowProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle?: string;
  onClick: () => void;
  trailingText?: string;
}

const ProfileRow: React.FC<ProfileRowProps> = ({
  icon: Icon,
  title,
  subtitle,
  onClick,
  trailingText,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full min-h-[52px] p-2.5 rounded-2xl flex items-center justify-between gap-3 text-left hover:bg-[#F3F9F9] active:scale-[0.99] transition-all cursor-pointer group select-none min-w-0"
  >
    <div className="flex items-center gap-3.5 min-w-0 flex-1">
      <div className="w-10 h-10 rounded-xl bg-[#E7F4F6] text-[#0F5C6B] flex items-center justify-center shrink-0 group-hover:bg-[#0F5C6B] group-hover:text-white transition-colors shadow-2xs">
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0 flex-1">
        <FitLabel as="span" maxLines={1} className="text-[14px] font-bold text-[#102027] block leading-snug">
          {title}
        </FitLabel>
        {subtitle && (
          <span className="text-[12px] text-[#5A7078] block leading-tight mt-0.5 line-clamp-1 break-normal">
            {subtitle}
          </span>
        )}
      </div>
    </div>
    <div className="flex items-center gap-2 shrink-0">
      {trailingText && (
        <span className="text-[12px] font-bold text-[#0F5C6B]">
          {trailingText}
        </span>
      )}
      <ChevronRight className="w-4 h-4 text-[#5A7078]/60 group-hover:text-[#0F5C6B] transition-colors" />
    </div>
  </button>
);

export const ProfileScreen: React.FC<ProfileScreenProps> = () => {
  const {
    user,
    familyMembers,
    activePatient,
    language,
    savedAddresses,
    orders,
    appointments,
    prescriptionRequests,
    walletBalance,
    pushNav,
    goToPage,
    openHelp,
    openShare,
    strings,
  } = useApp();

  const { isLoading, refresh } = useTabSessionLoading('profile', 500);
  const pStr = strings.profile || {};
  const [versionTapCount, setVersionTapCount] = useState(0);

  const handleVersionTap = () => {
    const next = versionTapCount + 1;
    if (next >= 7) {
      setVersionTapCount(0);
      pushNav({ type: 'assetCheck' });
    } else {
      setVersionTapCount(next);
    }
  };

  const userInitials = useMemo(() => {
    if (!user.name) return 'U';
    const parts = user.name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }, [user.name]);

  const activeMemberLabel = useMemo(() => {
    if (activePatient === user.name) {
      return `Self (${user.name})`;
    }
    return activePatient;
  }, [activePatient, user.name]);

  const waHref = `https://wa.me/${contactConfig.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    `Hello ${brand.name} team, I need assistance with healthcare services.`
  )}`;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28 font-sans">
        <Header variant="large" title={language === 'hi' ? 'प्रोफ़ाइल' : 'Profile'} />
        <div className="px-4 pt-3 flex flex-col gap-4">
          <Skeleton className="h-24 rounded-[20px]" />
          <Skeleton className="h-56 rounded-[20px]" />
          <Skeleton className="h-40 rounded-[20px]" />
        </div>
      </div>
    );
  }

  return (
    <PullToRefresh onRefresh={() => refresh(500)}>
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28 font-sans select-none">
        <div className="flex flex-col gap-6 px-4 pt-3">
          {/* Header Card (P1) */}
          <div className="bg-white rounded-[20px] p-5 border border-[#0F5C6B]/12 shadow-[0_4px_16px_rgba(16,32,39,0.06)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <div className="w-13 h-13 rounded-full bg-[#0F5C6B] text-white flex items-center justify-center font-black text-lg shadow-xs shrink-0">
                {userInitials}
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-[17px] font-extrabold text-[#102027] font-heading truncate">
                  {user.name}
                </h1>
                <p className="text-[12px] text-[#5A7078] mt-0.5 truncate">+91 98765 43210</p>
                <button
                  type="button"
                  onClick={() => pushNav({ type: 'profileSubpage', page: 'family' })}
                  className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7F4F6] hover:bg-[#0F5C6B] hover:text-white text-[#0F5C6B] transition-all duration-150 cursor-pointer text-[11px] font-bold active:scale-95"
                >
                  <User className="w-3 h-3 shrink-0" />
                  <span className="truncate max-w-[170px]">{activeMemberLabel}</span>
                  <ChevronRight className="w-3 h-3 shrink-0 opacity-70" />
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => goToPage('P2')}
              className="px-3 py-1.5 rounded-xl border border-[#DCE8EA] text-[12px] font-bold text-[#0F5C6B] hover:bg-[#F3F9F9] cursor-pointer shrink-0"
            >
              {language === 'hi' ? 'संपादित करें' : 'Edit'}
            </button>
          </div>

          {/* Group 1: Bookings & Family (Journeys moved here -> P6) */}
          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-bold text-[#5A7078] uppercase tracking-wider px-1">
              {language === 'hi' ? 'मेरी सेवाएं और परिवार' : 'Bookings & family'}
            </span>
            <div className="bg-white rounded-[20px] p-3 border border-[#DCE8EA] shadow-[0_1px_3px_rgba(16,32,39,0.04)] flex flex-col gap-1">
              <ProfileRow
                icon={Package}
                title={language === 'hi' ? 'मेरी बुकिंग' : 'Bookings'}
                subtitle={
                  orders.length > 0
                    ? `${orders.length} ${language === 'hi' ? 'बुकिंग और ट्रैकिंग' : 'active & past orders'}`
                    : pStr.ordersSub || 'Tracking and history'
                }
                trailingText={orders.length > 0 ? String(orders.length) : undefined}
                onClick={() => pushNav({ type: 'bookingsPage' })}
              />
              <ProfileRow
                icon={FileText}
                title={language === 'hi' ? 'रिपोर्ट और चालान' : 'Reports & Invoices'}
                subtitle={language === 'hi' ? 'लैब रिपोर्ट और बिल डाउनलोड करें' : 'Lab reports and billing invoices'}
                onClick={() => pushNav({ type: 'reportsInvoicesPage' })}
              />
              <ProfileRow
                icon={Wallet}
                title={language === 'hi' ? 'स्रोतस कैश वॉलेट' : 'Srotas Cash Wallet'}
                subtitle={language === 'hi' ? 'बैलेंस और लेनदेन' : 'Balance and transaction history'}
                trailingText={formatPrice(walletBalance)}
                onClick={() => pushNav({ type: 'walletPage' })}
              />
              <ProfileRow
                icon={Users}
                title={pStr.familyMembersTitle || 'Family'}
                subtitle={
                  familyMembers.length > 0
                    ? `${familyMembers.length + 1} members`
                    : pStr.familyMembersSub || 'Profiles and members'
                }
                onClick={() => pushNav({ type: 'profileSubpage', page: 'family' })}
              />
              <ProfileRow
                icon={MapPin}
                title={pStr.addressesTitle || 'Addresses'}
                subtitle={
                  savedAddresses.length > 0
                    ? `${savedAddresses.length} saved locations`
                    : pStr.addressesSub || 'Collection locations'
                }
                onClick={() => pushNav({ type: 'profileSubpage', page: 'addresses' })}
              />
              <ProfileRow
                icon={Stethoscope}
                title={pStr.doctorAppointmentsTitle || 'Appointments'}
                subtitle={
                  appointments.length > 0
                    ? `${appointments.length} consultations`
                    : pStr.doctorAppointmentsSub || 'Visit bookings'
                }
                onClick={() => pushNav({ type: 'profileSubpage', page: 'appointments' })}
              />
              <ProfileRow
                icon={FileText}
                title={pStr.prescriptionsTitle || 'Uploads'}
                subtitle={
                  prescriptionRequests.length > 0
                    ? `${prescriptionRequests.length} uploaded files`
                    : pStr.prescriptionsSub || 'Prescriptions and reports'
                }
                onClick={() => pushNav({ type: 'profileSubpage', page: 'prescriptions' })}
              />
              <ProfileRow
                icon={Activity}
                title={pStr.recordsTitle || 'Health Records'}
                subtitle={pStr.recordsSub || 'Lab records and trends'}
                onClick={() => pushNav({ type: 'healthRecordsPage' })}
              />
            </div>
          </div>

          {/* Group 2: Preferences (Routed pages, zero popups) */}
          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-bold text-[#5A7078] uppercase tracking-wider px-1">
              {pStr.preferencesGroup || 'Preferences'}
            </span>
            <div className="bg-white rounded-[20px] p-3 border border-[#DCE8EA] shadow-[0_1px_3px_rgba(16,32,39,0.04)] flex flex-col gap-1">
              <ProfileRow
                icon={Languages}
                title={pStr.languageTitle || 'Language'}
                subtitle={pStr.languageSub || 'English or हिन्दी'}
                trailingText={language === 'hi' ? 'हिन्दी' : 'English'}
                onClick={() => pushNav({ type: 'languagePage' })}
              />
              <ProfileRow
                icon={Bell}
                title={pStr.notificationsTitle || 'Notifications'}
                subtitle={pStr.notificationsSub || 'Booking updates, report alerts and reminders'}
                onClick={() => pushNav({ type: 'profileSubpage', page: 'notifications' })}
              />
              <ProfileRow
                icon={Settings}
                title={language === 'hi' ? 'ऐप सेटिंग्स' : 'Settings'}
                subtitle={language === 'hi' ? 'थीम, गोपनीयता और प्राथमिकताएं' : 'Appearance, privacy and preferences'}
                onClick={() => pushNav({ type: 'settingsPage' })}
              />
            </div>
          </div>

          {/* Group 3: Help and Support */}
          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-bold text-[#5A7078] uppercase tracking-wider px-1">
              {pStr.helpGroup || 'Help and support'}
            </span>
            <div className="bg-white rounded-[20px] p-3 border border-[#DCE8EA] shadow-[0_1px_3px_rgba(16,32,39,0.04)] flex flex-col gap-1">
              <ProfileRow
                icon={HelpCircle}
                title={pStr.helpCentreTitle || 'Help'}
                subtitle={pStr.helpCentreSub || 'Care desk, WhatsApp, callback & FAQs'}
                onClick={() => pushNav({ type: 'profileSubpage', page: 'help' })}
              />
              <ProfileRow
                icon={HelpCircle}
                title={pStr.faqsTitle || 'FAQs'}
                subtitle={pStr.faqsSub || 'Common questions'}
                onClick={() => pushNav({ type: 'profileSubpage', page: 'faqs' })}
              />
              <ProfileRow
                icon={Phone}
                title={pStr.callUsTitle || 'Call'}
                subtitle={contactConfig.phoneDisplay || '+91 11 4012 3456'}
                onClick={() => {
                  window.location.href = `tel:${contactConfig.phone.replace(/[^0-9]/g, '')}`;
                }}
              />
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[52px] p-2.5 rounded-2xl flex items-center justify-between gap-3 text-left hover:bg-[#F3F9F9] active:scale-[0.99] transition-all cursor-pointer group select-none min-w-0"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-[#E7F4F6] text-[#0F5C6B] flex items-center justify-center shrink-0 group-hover:bg-[#0F5C6B] group-hover:text-white transition-colors shadow-2xs">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <FitLabel as="span" maxLines={1} className="text-[14px] font-bold text-[#102027] block leading-snug">
                      {pStr.chatWhatsAppTitle || 'WhatsApp'}
                    </FitLabel>
                    <span className="text-[12px] text-[#5A7078] block leading-tight mt-0.5 line-clamp-1">
                      {pStr.chatWhatsAppSub || 'Direct chat with care team'}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#5A7078]/60 group-hover:text-[#0F5C6B] shrink-0" />
              </a>
              <ProfileRow
                icon={PhoneCall}
                title={pStr.requestCallbackTitle || 'Callback'}
                subtitle={pStr.requestCallbackSub || 'Call back in 15 minutes'}
                onClick={() => pushNav({ type: 'callbackPage' })}
              />
            </div>
          </div>

          {/* Group 4: About & Legal */}
          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-bold text-[#5A7078] uppercase tracking-wider px-1">
              {pStr.aboutGroup || `About ${brand.name}`}
            </span>
            <div className="bg-white rounded-[20px] p-3 border border-[#DCE8EA] shadow-[0_1px_3px_rgba(16,32,39,0.04)] flex flex-col gap-1">
              <ProfileRow
                icon={Info}
                title={pStr.aboutUsTitle || 'About'}
                subtitle={pStr.aboutUsSub || 'Mission and partner labs'}
                onClick={() => pushNav({ type: 'aboutBrand' })}
              />
              <ProfileRow
                icon={FileCheck}
                title={pStr.termsTitle || 'Terms'}
                subtitle={pStr.termsSub || 'Terms and conditions'}
                onClick={() => pushNav({ type: 'aboutSubpage', subpage: 'legal', legalDoc: 'terms' })}
              />
              <ProfileRow
                icon={ShieldCheck}
                title={pStr.privacyTitle || 'Privacy'}
                subtitle={pStr.privacySub || 'Data protection'}
                onClick={() => pushNav({ type: 'aboutSubpage', subpage: 'legal', legalDoc: 'privacy' })}
              />
              <ProfileRow
                icon={RotateCcw}
                title={pStr.refundTitle || 'Refunds'}
                subtitle={pStr.refundSub || 'Policy and timelines'}
                onClick={() => pushNav({ type: 'aboutSubpage', subpage: 'legal', legalDoc: 'refund' })}
              />
              <ProfileRow
                icon={AlertTriangle}
                title={pStr.disclaimerTitle || 'Disclaimer'}
                subtitle={pStr.disclaimerSub || 'Advisory scope and notes'}
                onClick={() => pushNav({ type: 'aboutSubpage', subpage: 'legal', legalDoc: 'disclaimer' })}
              />
              <ProfileRow
                icon={Building2}
                title={pStr.partnerWithUsTitle || 'Partner'}
                subtitle={pStr.partnerWithUsSub || 'For labs and clinics'}
                onClick={() => pushNav({ type: 'aboutSubpage', subpage: 'partnerWithUs' })}
              />
              <ProfileRow
                icon={Share2}
                title={pStr.followUsTitle || 'Follow'}
                subtitle={pStr.followUsSub || 'Social channels and news'}
                onClick={() => pushNav({ type: 'profileSubpage', page: 'followUs' })}
              />
              {featureFlags.corporate && (
                <ProfileRow
                  icon={Building2}
                  title="Corporate Health Benefits"
                  subtitle="Verify employer email"
                  onClick={() => goToPage('P15')}
                />
              )}
              {featureFlags.partners && (
                <ProfileRow
                  icon={Award}
                  title="Partner Rewards"
                  subtitle="Rewards from diagnostic partners"
                  onClick={() => goToPage('P16')}
                />
              )}
            </div>
          </div>

          {/* Group 5: Share */}
          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-bold text-[#5A7078] uppercase tracking-wider px-1">
              {pStr.shareGroup || 'Share'}
            </span>
            <div className="bg-white rounded-[20px] p-3 border border-[#DCE8EA] shadow-[0_1px_3px_rgba(16,32,39,0.04)] flex flex-col gap-1">
              <ProfileRow
                icon={Gift}
                title={pStr.referFriendTitle || 'Refer & Earn'}
                subtitle={pStr.referFriendSub || 'Earn ₹100 Srotas Cash per referral'}
                onClick={() => openShare()}
              />
            </div>
          </div>

          {/* Footer */}
          <footer className="pt-2 pb-6 text-center flex flex-col items-center gap-1.5 select-none">
            <button
              type="button"
              onClick={handleVersionTap}
              className="text-[12px] tabular-nums text-[#5A7078] hover:text-[#0F5C6B] transition-colors cursor-pointer py-1 px-3 rounded-full hover:bg-[#E7F4F6]/50 active:scale-95"
              title="App Version"
            >
              {pStr.appVersion || `${brand.name} v2.4.1 (Build 428)`}
            </button>
            {versionTapCount > 0 && versionTapCount < 7 && (
              <span className="text-[10px] text-[#0F5C6B] font-bold animate-pulse">
                Tapped {versionTapCount}/7 times for Asset Check
              </span>
            )}
            <p className="text-[11px] text-[#5A7078]/80 font-medium max-w-[280px]">
              {pStr.tagline || brand.descriptor}
            </p>
          </footer>
        </div>
      </div>
    </PullToRefresh>
  );
};

export default ProfileScreen;
