import React, { useState } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Lock,
  Stethoscope,
  Building2,
  Phone,
  Mail,
  Clock,
  MapPin,
  MessageCircle,
  Share2,
  AlertCircle,
  Trash2,
  Scale,
  Users,
  Heart,
  Droplet,
  ExternalLink,
  Send,
  Sparkles,
} from 'lucide-react';
import { useApp, AboutSubpageId, LegalDocType } from '../../state/AppContext';
import { useOverlay } from '../../state/OverlayContext';
import AuroraGraphic from '../../components/AuroraGraphic';
import EmergencyNotice from '../../components/overlay/EmergencyNotice';
import Toast from '../../components/overlay/Toast';
import { contactConfig } from '../../config/contact';
import { socialConfig } from '../../config/social';
import { PartnerLabsStrip } from '../../components/showcase';
import { formatDemoLabel } from '../../config/demo';
import { brand } from '../../config/brand';
import { FreeCollectionNotice } from '../../components/ui';

interface AboutSubpageScreenProps {
  subpage: AboutSubpageId;
  initialLegalDoc?: LegalDocType;
  onBack: () => void;
  onNavigateToSubpage?: (subpage: AboutSubpageId, legalDoc?: LegalDocType) => void;
}

export const AboutSubpageScreen: React.FC<AboutSubpageScreenProps> = ({
  subpage,
  initialLegalDoc = 'terms',
  onBack,
  onNavigateToSubpage,
}) => {
  const { language, strings, clearCart } = useApp();
  const { showAddToCartToast } = useOverlay();
  const ab = strings.about;

  // Local toast state for demo clicks
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Partner form state
  const [activePartnerTab, setActivePartnerTab] = useState<'lab' | 'clinic' | 'company'>('lab');
  const [partnerFormData, setPartnerFormData] = useState({
    name: '',
    organisation: '',
    phone: '',
    email: '',
    city: 'Delhi',
    message: '',
  });
  const [isPartnerSubmitted, setIsPartnerSubmitted] = useState(false);

  // Legal document active tab
  const [activeLegalTab, setActiveLegalTab] = useState<LegalDocType>(initialLegalDoc);

  // Privacy delete modal state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsPartnerSubmitted(true);
  };

  const handleDeleteData = () => {
    setShowDeleteConfirm(false);
    clearCart();
    setToastMessage(ab.dataDeletedToast || 'Your health data has been deleted from memory.');
  };

  const handleSocialClick = (name: string) => {
    const linkLabel = formatDemoLabel(ab.demoLinkToast || '');
    setToastMessage(linkLabel ? `${name} • ${linkLabel}` : name);
  };

  return (
    <div className="min-h-screen bg-[#F4FAFA] pb-28 font-sans select-none">
      {/* ================= STICKY HEADER ================= */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-5 py-3 border-b border-[#0C6478]/10 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center hover:bg-[#0C6478] hover:text-white transition-all active:scale-95 shadow-2xs"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h1 className="text-[15px] font-extrabold text-[#213A58] font-heading line-clamp-1">
          {subpage === 'story' && ab.sections.story.navTitle}
          {subpage === 'whatWeDo' && ab.sections.whatWeDo.navTitle}
          {subpage === 'promise' && ab.sections.promise.navTitle}
          {subpage === 'partnerStandards' && ab.sections.partnerStandards.navTitle}
          {subpage === 'medicalReview' && ab.sections.medicalReview.navTitle}
          {subpage === 'privacyPromise' && ab.sections.privacyPromise.navTitle}
          {subpage === 'partnerWithUs' && ab.sections.partnerWithUs.navTitle}
          {subpage === 'contact' && ab.sections.contact.navTitle}
          {subpage === 'legal' && ab.sections.legal.navTitle}
        </h1>

        <div className="w-10" />
      </div>

      <div className="px-5 pt-6 flex flex-col gap-6">
        {/* ================= 1. OUR STORY ================= */}
        {subpage === 'story' && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0C6478] uppercase tracking-wider">
                {ab.sections.story.navTitle}
              </span>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                {ab.draftContent}
              </span>
            </div>

            <div className="bg-white rounded-[24px] p-6 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center">
                <Heart className="w-6 h-6" />
              </div>

              <div className="space-y-2">
                <h2 className="text-[18px] font-extrabold text-[#213A58] font-heading leading-snug">
                  {language === 'hi'
                    ? 'सीधे स्रोत से समझ तक: हमारी दिल्ली यात्रा'
                    : 'Clear from the source: Our Delhi story'}
                </h2>
                <p className="text-[14px] text-[#213A58] leading-relaxed bg-[#F4FAFA] p-4 rounded-2xl border border-gray-100 font-medium">
                  {ab.sections.story.content}
                </p>
              </div>

              <div className="text-[12px] text-[#5B7186] space-y-2 pt-2 border-t border-gray-100">
                <p>
                  {language === 'hi'
                    ? 'हम दिल्ली के विभिन्न इलाकों में रहने वाले परिवारों के लिए डायग्नोस्टिक्स को पारदर्शी और तनावमुक्त बनाने के लिए काम कर रहे हैं।'
                    : 'We are committed to making diagnostics transparent and stress-free for families across Delhi NCR.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ================= 2. WHAT WE DO ================= */}
        {subpage === 'whatWeDo' && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0C6478] uppercase tracking-wider">
                {ab.sections.whatWeDo.navTitle}
              </span>
            </div>

            <div className="bg-white rounded-[24px] p-6 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center">
                <Building2 className="w-6 h-6" />
              </div>

              <h2 className="text-[18px] font-extrabold text-[#213A58] font-heading leading-snug">
                {language === 'hi' ? 'हमारा मिशन और कार्यप्रणाली' : 'Our Mission and Model'}
              </h2>

              <p className="text-[14px] text-[#213A58] leading-relaxed bg-[#F4FAFA] p-4 rounded-2xl border border-gray-100 font-medium">
                {ab.sections.whatWeDo.content}
              </p>

              {/* 3 Pillars */}
              <div className="grid grid-cols-1 gap-2.5 pt-2">
                <div className="p-3.5 rounded-2xl bg-white border border-[#0C6478]/15 flex items-start gap-3">
                  <Droplet className="w-5 h-5 text-[#0C6478] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-[13px] font-bold text-[#213A58]">
                      {language === 'hi' ? 'घर पर सैंपल कलेक्शन' : 'Doorstep Sample Collection'}
                    </h4>
                    <p className="text-[11px] text-[#5B7186] mt-0.5">
                      {language === 'hi'
                        ? 'प्रशिक्षित फ्लेबोटोमिस्ट सीलबंद बाँझ किट के साथ आपके घर आते हैं।'
                        : 'Trained phlebotomists arrive with sealed sterile vacutainer kits.'}
                    </p>
                    <p className="text-[11px] text-[#5B7186] mt-1">
                      <FreeCollectionNotice language={language} tone="dark" />
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#0C6478]/15 flex items-start gap-3">
                  <FileText className="w-5 h-5 text-[#0C6478] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-[13px] font-bold text-[#213A58]">
                      {language === 'hi' ? 'सरल भाषा में रिपोर्ट स्टोरी' : 'Visual Report Stories'}
                    </h4>
                    <p className="text-[11px] text-[#5B7186] mt-0.5">
                      {language === 'hi'
                        ? 'स्पष्ट संदर्भ सीमा और तुलनात्मक ट्रेंड बार ताकि समझना आसान हो।'
                        : 'Clear reference range bars and comparative historical graphs.'}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-[#0C6478]/15 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#0C6478] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-[13px] font-bold text-[#213A58]">
                      {language === 'hi' ? 'स्वतंत्र टेक्नोलॉजी समन्वय' : 'Independent Technology Platform'}
                    </h4>
                    <p className="text-[11px] text-[#5B7186] mt-0.5">
                      {language === 'hi'
                        ? 'हम कोई प्रयोगशाला नहीं हैं; हम आपको पार्टनर लैब से जोड़ते हैं।'
                        : 'We coordinate bookings and lab records with licensed partner centers.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= 3. OUR PROMISE ================= */}
        {subpage === 'promise' && (
          <div className="flex flex-col gap-5">
            <div>
              <span className="text-xs font-bold text-[#0C6478] uppercase tracking-wider block">
                {ab.sections.promise.navTitle}
              </span>
              <h2 className="text-[18px] font-extrabold text-[#213A58] font-heading mt-1">
                {language === 'hi' ? 'हर मरीज से हमारे ३ मुख्य वादे' : 'Our 3 Core Patient Commitments'}
              </h2>
            </div>

            <div className="flex flex-col gap-3">
              {ab.sections.promise.items.map((item: string, idx: number) => {
                const icons = [
                  <Droplet key="0" className="w-5 h-5 text-[#0C6478]" />,
                  <ShieldCheck key="1" className="w-5 h-5 text-[#0C6478]" />,
                  <FileText key="2" className="w-5 h-5 text-[#0C6478]" />,
                  <Stethoscope key="3" className="w-5 h-5 text-[#0C6478]" />,
                  <Lock key="4" className="w-5 h-5 text-[#0C6478]" />,
                ];

                return (
                  <div
                    key={idx}
                    className="bg-white rounded-[24px] p-4.5 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex items-start gap-3.5"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#EAF6F6] flex items-center justify-center shrink-0 mt-0.5">
                      {icons[idx % icons.length]}
                    </div>
                    <div>
                      <div className="text-[11px] font-bold text-[#0C6478] uppercase">
                        Promise #{idx + 1}
                      </div>
                      <h3 className="text-[15px] font-bold text-[#213A58] mt-0.5 leading-snug">
                        {item}
                      </h3>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= 4. HOW WE CHOOSE PARTNERS ================= */}
        {subpage === 'partnerStandards' && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0C6478] uppercase tracking-wider">
                {ab.sections.partnerStandards.navTitle}
              </span>
              {(() => {
                const demoBadge = formatDemoLabel(ab.demoContent);
                return demoBadge ? (
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                    {demoBadge}
                  </span>
                ) : null;
              })()}
            </div>

            <div className="bg-white rounded-[24px] p-6 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>

              <div>
                <h2 className="text-[18px] font-extrabold text-[#213A58] font-heading leading-snug">
                  {language === 'hi' ? 'गुणवत्ता और पंजीकरण चेकलिस्ट' : 'Quality and Partner Checklist'}
                </h2>
                <p className="text-[12px] text-[#5B7186] mt-1">
                  {language === 'hi'
                    ? 'हम दिल्ली में केवल सख्त मापदंडों को पूरा करने वाले केंद्रों से साझेदारी करते हैं।'
                    : 'We adhere to clear quality principles across partner labs and diagnostic centers.'}
                </p>
              </div>

              {/* Checklist items */}
              <div className="flex flex-col gap-3 pt-2">
                {ab.sections.partnerStandards.items.map((item: string, idx: number) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-[#F4FAFA] border border-[#0C6478]/10 flex items-start gap-3"
                  >
                    <CheckCircle2 className="w-5 h-5 text-[#1E9E6A] shrink-0 mt-0.5" />
                    <span className="text-[13px] font-semibold text-[#213A58] leading-relaxed">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Diagnostic lab partner network */}
            <div className="pt-2">
              <PartnerLabsStrip showTitle={true} />
            </div>
          </div>
        )}

        {/* ================= 5. MEDICAL REVIEW ================= */}
        {subpage === 'medicalReview' && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0C6478] uppercase tracking-wider">
                {ab.sections.medicalReview.navTitle}
              </span>
            </div>

            <div className="bg-white rounded-[24px] p-6 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center">
                <Stethoscope className="w-6 h-6" />
              </div>

              <div>
                <h2 className="text-[18px] font-extrabold text-[#213A58] font-heading leading-snug">
                  {language === 'hi' ? 'चिकित्सकीय समीक्षा सिद्धांत' : 'Clinical Content Review'}
                </h2>
                <p className="text-[14px] text-[#213A58] mt-2 leading-relaxed bg-[#F4FAFA] p-4 rounded-2xl border border-gray-100 font-medium">
                  {ab.sections.medicalReview.content}
                </p>
              </div>

              {/* Empty state with state-empty-reports image as mandated */}
              <div className="py-8 flex flex-col items-center justify-center text-center gap-3 bg-[#F4FAFA] rounded-2xl border border-dashed border-[#0C6478]/20">
                <AuroraGraphic
                  name="state-empty-reports"
                  width={80}
                  height={80}
                  aspect="w-20 h-20"
                  className="!rounded-2xl"
                />
                <div>
                  <h4 className="text-[14px] font-bold text-[#213A58]">
                    {ab.sections.medicalReview.emptyStateTitle}
                  </h4>
                  <p className="text-[12px] text-[#5B7186] mt-1 max-w-[260px] mx-auto">
                    {language === 'hi'
                      ? 'पंजीकृत डॉक्टरों का विवरण जल्द ही यहाँ प्रकाशित किया जाएगा।'
                      : 'Doctor reviewer roster will be displayed here as clinical articles are released.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= 6. PRIVACY PROMISE ================= */}
        {subpage === 'privacyPromise' && (
          <div className="flex flex-col gap-5">
            <div>
              <span className="text-xs font-bold text-[#0C6478] uppercase tracking-wider block">
                {ab.sections.privacyPromise.navTitle}
              </span>
              <h2 className="text-[18px] font-extrabold text-[#213A58] font-heading mt-1">
                {language === 'hi' ? 'आपकी स्वास्थ्य गोपनीयता हमारा दायित्व है' : 'Your Health Data Stays Yours'}
              </h2>
            </div>

            <div className="bg-white rounded-[24px] p-6 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center">
                <Lock className="w-6 h-6" />
              </div>

              <p className="text-[14px] text-[#213A58] leading-relaxed bg-[#F4FAFA] p-4 rounded-2xl border border-gray-100 font-medium">
                {ab.sections.privacyPromise.content}
              </p>

              <div className="pt-2 flex flex-col gap-3">
                {/* Link to full privacy policy page */}
                <button
                  type="button"
                  onClick={() => onNavigateToSubpage?.('legal', 'privacy')}
                  className="h-[48px] rounded-2xl bg-[#EAF6F6] text-[#0C6478] font-bold text-[13px] flex items-center justify-center gap-2 hover:bg-[#0C6478] hover:text-white transition-all border border-[#0C6478]/20"
                >
                  <span>{ab.sections.privacyPromise.fullPolicyLink}</span>
                  <ExternalLink className="w-4 h-4" />
                </button>

                {/* Delete my data demo button */}
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="h-[48px] rounded-2xl bg-rose-50 text-rose-700 font-bold text-[13px] flex items-center justify-center gap-2 hover:bg-rose-100 transition-colors border border-rose-200"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{ab.sections.privacyPromise.deleteDataBtn}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= 7. PARTNER WITH US ================= */}
        {subpage === 'partnerWithUs' && (
          <div className="flex flex-col gap-5">
            <div>
              <span className="text-xs font-bold text-[#0C6478] uppercase tracking-wider block">
                {ab.sections.partnerWithUs.navTitle}
              </span>
              <h2 className="text-[18px] font-extrabold text-[#213A58] font-heading mt-1">
                {language === 'hi' ? 'दिल्ली स्वास्थ्य नेटवर्क से जुड़ें' : 'Join the Delhi Healthcare Network'}
              </h2>
            </div>

            {/* Three Tabs: Lab, Clinic or doctor, Company */}
            <div className="grid grid-cols-3 gap-1 bg-[#EAF6F6] p-1 rounded-full border border-[#0C6478]/10 shadow-2xs">
              <button
                type="button"
                onClick={() => {
                  setActivePartnerTab('lab');
                  setIsPartnerSubmitted(false);
                }}
                className={`h-10 rounded-full text-xs font-bold transition-all ${
                  activePartnerTab === 'lab'
                    ? 'bg-[#0C6478] text-white shadow-xs'
                    : 'text-[#213A58] hover:text-[#0C6478]'
                }`}
              >
                {ab.sections.partnerWithUs.tabs.lab}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActivePartnerTab('clinic');
                  setIsPartnerSubmitted(false);
                }}
                className={`h-10 rounded-full text-xs font-bold transition-all ${
                  activePartnerTab === 'clinic'
                    ? 'bg-[#0C6478] text-white shadow-xs'
                    : 'text-[#213A58] hover:text-[#0C6478]'
                }`}
              >
                {ab.sections.partnerWithUs.tabs.clinic}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActivePartnerTab('company');
                  setIsPartnerSubmitted(false);
                }}
                className={`h-10 rounded-full text-xs font-bold transition-all ${
                  activePartnerTab === 'company'
                    ? 'bg-[#0C6478] text-white shadow-xs'
                    : 'text-[#213A58] hover:text-[#0C6478]'
                }`}
              >
                {ab.sections.partnerWithUs.tabs.company}
              </button>
            </div>

            {isPartnerSubmitted ? (
              <div className="bg-white rounded-[24px] p-6 border border-[#0C6478]/15 shadow-sm text-center flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-[17px] font-extrabold text-[#213A58] font-heading">
                  {ab.sections.partnerWithUs.form.successTitle}
                </h3>
                <p className="text-xs text-[#5B7186] leading-relaxed max-w-[280px]">
                  {ab.sections.partnerWithUs.form.successDesc}
                </p>
                <button
                  type="button"
                  onClick={() => setIsPartnerSubmitted(false)}
                  className="mt-2 px-5 py-2.5 rounded-full bg-[#EAF6F6] text-[#0C6478] font-bold text-xs hover:bg-[#0C6478] hover:text-white transition-all"
                >
                  {ab.sections.partnerWithUs.form.newInquiry}
                </button>
              </div>
            ) : (
              <form
                onSubmit={handlePartnerSubmit}
                className="bg-white rounded-[24px] p-5 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-3.5"
              >
                <div>
                  <label className="text-xs font-bold text-[#213A58] block mb-1">
                    {ab.sections.partnerWithUs.form.name}
                  </label>
                  <input
                    type="text"
                    required
                    value={partnerFormData.name}
                    onChange={(e) =>
                      setPartnerFormData((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="e.g. Dr. Rajesh Sharma"
                    className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-xs text-[#213A58] focus:outline-none focus:border-[#0C6478] bg-[#F4FAFA]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#213A58] block mb-1">
                    {ab.sections.partnerWithUs.form.organisation}
                  </label>
                  <input
                    type="text"
                    required
                    value={partnerFormData.organisation}
                    onChange={(e) =>
                      setPartnerFormData((p) => ({ ...p, organisation: e.target.value }))
                    }
                    placeholder="e.g. City Diagnostics Lab Delhi"
                    className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-xs text-[#213A58] focus:outline-none focus:border-[#0C6478] bg-[#F4FAFA]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs font-bold text-[#213A58] block mb-1">
                      {ab.sections.partnerWithUs.form.phone}
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={partnerFormData.phone}
                      onChange={(e) =>
                        setPartnerFormData((p) => ({
                          ...p,
                          phone: e.target.value.replace(/\D/g, ''),
                        }))
                      }
                      placeholder="10-digit mobile"
                      className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-xs text-[#213A58] focus:outline-none focus:border-[#0C6478] bg-[#F4FAFA]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#213A58] block mb-1">
                      {ab.sections.partnerWithUs.form.city}
                    </label>
                    <input
                      type="text"
                      required
                      value={partnerFormData.city}
                      onChange={(e) =>
                        setPartnerFormData((p) => ({ ...p, city: e.target.value }))
                      }
                      className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-xs text-[#213A58] focus:outline-none focus:border-[#0C6478] bg-[#F4FAFA]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#213A58] block mb-1">
                    {ab.sections.partnerWithUs.form.email}
                  </label>
                  <input
                    type="email"
                    required
                    value={partnerFormData.email}
                    onChange={(e) =>
                      setPartnerFormData((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="partner@clinic.example"
                    className="w-full h-11 px-3.5 rounded-xl border border-gray-200 text-xs text-[#213A58] focus:outline-none focus:border-[#0C6478] bg-[#F4FAFA]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#213A58] block mb-1">
                    {ab.sections.partnerWithUs.form.message}
                  </label>
                  <textarea
                    rows={3}
                    value={partnerFormData.message}
                    onChange={(e) =>
                      setPartnerFormData((p) => ({ ...p, message: e.target.value }))
                    }
                    placeholder="Tell us about your services, facility address, or inquiry..."
                    className="w-full p-3 rounded-xl border border-gray-200 text-xs text-[#213A58] focus:outline-none focus:border-[#0C6478] bg-[#F4FAFA]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-[52px] rounded-2xl bg-[#0C6478] text-white font-bold text-sm hover:bg-[#095264] transition-colors shadow-sm flex items-center justify-center gap-2 mt-1 active:scale-[0.99]"
                >
                  <Send className="w-4 h-4" />
                  <span>{ab.sections.partnerWithUs.form.submit}</span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* ================= 8. CONTACT US & 9. FOLLOW US ================= */}
        {subpage === 'contact' && (
          <div className="flex flex-col gap-6">
            <div>
              <span className="text-xs font-bold text-[#0C6478] uppercase tracking-wider block">
                {ab.sections.contact.navTitle}
              </span>
              <h2 className="text-[18px] font-extrabold text-[#213A58] font-heading mt-1">
                {language === 'hi' ? `${brand.nameHi} सहायता और शिकायत डेस्क` : `${brand.name} Support & Grievance Desk`}
              </h2>
            </div>

            {/* Emergency Notice (item o) */}
            <EmergencyNotice />

            {/* Direct Channels */}
            <div className="grid grid-cols-1 gap-2.5">
              <a
                href={`tel:${contactConfig.phone.replace(/\s+/g, '')}`}
                className="bg-white p-4 rounded-2xl border border-[#0C6478]/12 shadow-2xs flex items-center justify-between hover:border-[#0C6478]/30 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] text-[#5B7186] font-semibold block">
                      {ab.sections.contact.callUs}
                    </span>
                    <span className="font-extrabold text-[#0C6478] text-sm">
                      {contactConfig.phoneDisplay}
                    </span>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-[#0C6478] bg-[#EAF6F6] px-2.5 py-1 rounded-full">
                  Call
                </span>
              </a>

              <a
                href={`https://wa.me/${contactConfig.whatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white p-4 rounded-2xl border border-[#0C6478]/12 shadow-2xs flex items-center justify-between hover:border-[#0C6478]/30 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] text-[#5B7186] font-semibold block">
                      {ab.sections.contact.whatsApp}
                    </span>
                    <span className="font-extrabold text-emerald-800 text-sm">
                      {contactConfig.whatsappDisplay}
                    </span>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
                  Chat
                </span>
              </a>

              <a
                href={`mailto:${contactConfig.email}`}
                className="bg-white p-4 rounded-2xl border border-[#0C6478]/12 shadow-2xs flex items-center justify-between hover:border-[#0C6478]/30 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] text-[#5B7186] font-semibold block">
                      {ab.sections.contact.emailUs}
                    </span>
                    <span className="font-extrabold text-[#0C6478] text-sm truncate">
                      {contactConfig.email}
                    </span>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-[#0C6478] bg-[#EAF6F6] px-2.5 py-1 rounded-full">
                  Email
                </span>
              </a>
            </div>

            {/* Operating Hours & Address */}
            <div className="bg-white rounded-[24px] p-5 border border-gray-200 shadow-2xs space-y-3 text-xs text-[#213A58]">
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#0C6478] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[#5B7186] block">{ab.sections.contact.operationalHours}</span>
                  <span className="font-bold text-[#213A58]">{contactConfig.hours}</span>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-2 border-t border-gray-100">
                <MapPin className="w-4 h-4 text-[#0C6478] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[#5B7186] block">{ab.sections.contact.officeAddress}</span>
                  <span className="font-bold text-[#213A58]">{contactConfig.address}</span>
                </div>
              </div>
            </div>

            {/* Grievance Officer Card as mandated */}
            <div className="bg-white rounded-[24px] p-5 border border-amber-200/80 bg-gradient-to-r from-amber-50/40 to-white flex flex-col gap-2">
              <span className="text-xs font-bold text-amber-900 uppercase tracking-wide">
                {ab.sections.contact.grievanceTitle}
              </span>
              <p className="text-[11px] text-[#5B7186]">
                {ab.sections.contact.grievanceDesc}
              </p>
              <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/60 text-xs text-amber-950 space-y-1">
                <div>{ab.sections.contact.officerName}</div>
                <div>{ab.sections.contact.officerEmail}</div>
              </div>
            </div>

            {/* Section 9: Follow Us (social icon row with placeholder handles) */}
            <div className="bg-white rounded-[24px] p-5 border border-[#0C6478]/12 flex flex-col gap-3 shadow-2xs">
              <h3 className="text-sm font-bold text-[#213A58] font-heading">
                {ab.sections.followUs.navTitle}
              </h3>
              <p className="text-xs text-[#5B7186]">
                {ab.sections.followUs.subtitle}
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {socialConfig.links.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSocialClick(s.name)}
                    className="p-3 rounded-2xl bg-[#F4FAFA] hover:bg-[#EAF6F6] border border-gray-100 flex items-center justify-between text-left transition-colors"
                  >
                    <div>
                      <span className="font-bold text-xs text-[#213A58] block">{s.name}</span>
                      <span className="text-[11px] text-[#5B7186] truncate">{s.handle}</span>
                    </div>
                    <Share2 className="w-3.5 h-3.5 text-[#0C6478] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= 10. LEGAL & DISCLAIMERS ================= */}
        {subpage === 'legal' && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0C6478] uppercase tracking-wider">
                {ab.sections.legal.navTitle}
              </span>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                {ab.draftForLegalReview}
              </span>
            </div>

            {/* Document Tabs */}
            <div className="grid grid-cols-2 gap-1.5 bg-[#EAF6F6] p-1.5 rounded-2xl border border-[#0C6478]/10 text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveLegalTab('terms')}
                className={`py-2 rounded-xl transition-all ${
                  activeLegalTab === 'terms'
                    ? 'bg-[#0C6478] text-white shadow-xs'
                    : 'text-[#213A58] hover:text-[#0C6478]'
                }`}
              >
                {ab.sections.legal.tabs.terms}
              </button>
              <button
                type="button"
                onClick={() => setActiveLegalTab('privacy')}
                className={`py-2 rounded-xl transition-all ${
                  activeLegalTab === 'privacy'
                    ? 'bg-[#0C6478] text-white shadow-xs'
                    : 'text-[#213A58] hover:text-[#0C6478]'
                }`}
              >
                {ab.sections.legal.tabs.privacy}
              </button>
              <button
                type="button"
                onClick={() => setActiveLegalTab('refund')}
                className={`py-2 rounded-xl transition-all ${
                  activeLegalTab === 'refund'
                    ? 'bg-[#0C6478] text-white shadow-xs'
                    : 'text-[#213A58] hover:text-[#0C6478]'
                }`}
              >
                {ab.sections.legal.tabs.refund}
              </button>
              <button
                type="button"
                onClick={() => setActiveLegalTab('disclaimer')}
                className={`py-2 rounded-xl transition-all ${
                  activeLegalTab === 'disclaimer'
                    ? 'bg-[#0C6478] text-white shadow-xs'
                    : 'text-[#213A58] hover:text-[#0C6478]'
                }`}
              >
                {ab.sections.legal.tabs.disclaimer}
              </button>
            </div>

            {/* Document Body */}
            <div className="bg-white rounded-[24px] p-6 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-4">
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <h3 className="text-base font-extrabold text-[#213A58] font-heading">
                  {activeLegalTab === 'terms' && ab.sections.legal.termsTitle}
                  {activeLegalTab === 'privacy' && ab.sections.legal.privacyTitle}
                  {activeLegalTab === 'refund' && ab.sections.legal.refundTitle}
                  {activeLegalTab === 'disclaimer' && ab.sections.legal.disclaimerTitle}
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  {ab.draftForLegalReview}
                </span>
              </div>

              <div className="text-[13px] text-[#213A58] leading-relaxed space-y-3 font-normal">
                {activeLegalTab === 'terms' && (
                  <p>{ab.sections.legal.termsContent}</p>
                )}
                {activeLegalTab === 'privacy' && (
                  <p>{ab.sections.legal.privacyContent}</p>
                )}
                {activeLegalTab === 'refund' && (
                  <p>{ab.sections.legal.refundContent}</p>
                )}
                {activeLegalTab === 'disclaimer' && (
                  <p>{ab.sections.legal.disclaimerContent}</p>
                )}
              </div>

              <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200/50 text-[11px] text-amber-900 leading-snug">
                {language === 'hi'
                  ? 'यह दस्तावेज कानूनी समीक्षा हेतु एक प्रारंभिक प्रारूप है। अंतिम नियम एवं नीतियां शीघ्र ही लागू की जाएंगी।'
                  : 'This document is a placeholder draft prepared for legal and regulatory review before general publication.'}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Delete Data Confirmation Dialog */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-[340px] bg-white rounded-[24px] p-5 shadow-2xl border border-gray-100 flex flex-col gap-4 animate-in fade-in zoom-in-95">
            <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-extrabold text-[#213A58] font-heading">
                {ab.sections.privacyPromise.deleteDataConfirm}
              </h4>
              <p className="text-xs text-[#5B7186] mt-1 leading-relaxed">
                {formatDemoLabel(ab.sections.privacyPromise.deleteDataDesc)}
              </p>
            </div>
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleDeleteData}
                className="w-full h-[52px] rounded-2xl bg-rose-600 text-white font-bold text-sm hover:bg-rose-700 transition-colors shadow-sm"
              >
                {ab.sections.privacyPromise.confirmDelete}
              </button>
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="w-full h-10 text-xs font-semibold text-gray-500 hover:text-gray-900"
              >
                {ab.sections.privacyPromise.cancel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Demo Toast Notification */}
      <Toast
        isOpen={Boolean(toastMessage)}
        onClose={() => setToastMessage(null)}
        message={toastMessage || ''}
        duration={2500}
      />
    </div>
  );
};

export default AboutSubpageScreen;
