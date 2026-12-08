import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  X,
  Phone,
  MessageSquare,
  Clock,
  FileText,
  HelpCircle,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Search,
  Copy,
  Check,
  ArrowLeft,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import contactConfig from '../../config/contact';
import { brand } from '../../config/brand';
import { getHelpSheetFaqs, getAllFaqs, FAQItem } from '../../content/faqs';

type HelpView = 'overview' | 'call' | 'whatsapp' | 'callback' | 'helpMeChoose' | 'faqs';

export const HelpSheet: React.FC = () => {
  const {
    isHelpSheetOpen,
    closeHelp,
    helpContextString,
    helpPreselectedAction,
    selectedPincode,
    user,
    openUploadPrescription,
    language,
    strings,
    pushNav,
    navigate,
  } = useApp();

  const shouldReduceMotion = useReducedMotion();
  const [currentView, setCurrentView] = useState<HelpView>('overview');

  // Callback form state
  const [cbName, setCbName] = useState(user?.name || '');
  const [cbPhone, setCbPhone] = useState('');
  const [cbSlot, setCbSlot] = useState<'morning' | 'afternoon' | 'evening'>('morning');
  const [cbNotes, setCbNotes] = useState('');
  const [cbSubmitted, setCbSubmitted] = useState(false);

  // FAQ search & expanded items
  const [faqSearch, setFaqSearch] = useState('');
  const [expandedCommonIndex, setExpandedCommonIndex] = useState<number | null>(null);
  const [expandedAllFaqId, setExpandedAllFaqId] = useState<string | null>(null);

  // Copy feedback states
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);

  // Sync preselected action when opened
  useEffect(() => {
    if (isHelpSheetOpen) {
      if (helpPreselectedAction === 'upload') {
        closeHelp();
        openUploadPrescription();
        return;
      }
      if (helpPreselectedAction === 'call') {
        setCurrentView('call');
      } else if (helpPreselectedAction === 'whatsapp') {
        setCurrentView('whatsapp');
      } else if (helpPreselectedAction === 'callback') {
        setCurrentView('callback');
      } else if (helpPreselectedAction === 'faqs') {
        setCurrentView('faqs');
      } else {
        setCurrentView('overview');
      }
      setCbSubmitted(false);
      setCopiedPhone(false);
      setCopiedMessage(false);
      setFaqSearch('');
      setExpandedCommonIndex(null);
    }
  }, [isHelpSheetOpen, helpPreselectedAction, closeHelp, openUploadPrescription]);

  // Context-aware 5 common questions
  const commonQuestions = useMemo(() => {
    return getHelpSheetFaqs(helpContextString);
  }, [helpContextString]);

  // All 14 FAQs with search filter
  const allFaqsList = useMemo(() => getAllFaqs(), []);
  const filteredAllFaqs = useMemo(() => {
    if (!faqSearch.trim()) return allFaqsList;
    const q = faqSearch.toLowerCase();
    return allFaqsList.filter((item) => {
      const qText = (language === 'hi' ? item.qHi : item.qEn).toLowerCase();
      const aText = (language === 'hi' ? item.aHi : item.aEn).toLowerCase();
      const catText = item.category.toLowerCase();
      return qText.includes(q) || aText.includes(q) || catText.includes(q);
    });
  }, [allFaqsList, faqSearch, language]);

  // WhatsApp prefilled message
  const prefilledWhatsAppMessage = useMemo(() => {
    const ctx = helpContextString && helpContextString !== 'Home' ? helpContextString : 'Diagnostic tests';
    return `Hello ${brand.name}, I need assistance with: ${ctx}, pincode ${selectedPincode || '110016'}`;
  }, [helpContextString, selectedPincode]);

  const rawCleanPhone = contactConfig.phone.replace(/[^0-9+]/g, '');

  const handleCopyPhone = () => {
    navigator.clipboard?.writeText(contactConfig.phoneDisplay);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2200);
  };

  const handleCopyMessage = () => {
    navigator.clipboard?.writeText(prefilledWhatsAppMessage);
    setCopiedMessage(true);
    setTimeout(() => setCopiedMessage(false), 2200);
  };

  const handleSubmitCallback = (e: React.FormEvent) => {
    e.preventDefault();
    if (cbPhone.trim().length >= 10 && cbName.trim()) {
      setCbSubmitted(true);
    }
  };

  if (!isHelpSheetOpen) return null;

  const isRelevantContext =
    Boolean(helpContextString) &&
    helpContextString !== 'Home' &&
    helpContextString !== 'Header • General Help';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-xs">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.05 : 0.18 }}
          className="absolute inset-0 cursor-pointer"
          onClick={closeHelp}
        />

        {/* Sheet Content Container (Prompt G3 Item 3) */}
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={language === 'hi' ? 'हम आपकी क्या मदद कर सकते हैं?' : 'How can we help?'}
          initial={shouldReduceMotion ? { opacity: 0 } : { y: '100%' }}
          animate={shouldReduceMotion ? { opacity: 1 } : { y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { y: '100%' }}
          transition={
            shouldReduceMotion
              ? { duration: 0.12 }
              : { type: 'spring', damping: 28, stiffness: 320 }
          }
          className="relative w-full max-w-[430px] max-h-[88vh] bg-white rounded-t-[32px] shadow-2xl flex flex-col z-10 overflow-hidden font-sans border-t border-[#0C6478]/15"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Grab Handle */}
          <div className="w-full pt-3 pb-1 flex justify-center select-none">
            <span className="w-12 h-1 rounded-full bg-gray-300 block" />
          </div>

          {/* Header Bar */}
          <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between bg-white/95 backdrop-blur-md sticky top-0 z-10">
            <div className="flex items-center gap-2.5">
              {currentView !== 'overview' && (
                <button
                  type="button"
                  onClick={() => setCurrentView('overview')}
                  className="w-8 h-8 rounded-full bg-[#EAF6F6] text-[#0C6478] hover:bg-[#0C6478] hover:text-white transition-colors flex items-center justify-center -ml-1 cursor-pointer"
                  aria-label={language === 'hi' ? 'वापस' : 'Back'}
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
              <h2 className="text-base font-extrabold text-[#213A58] font-heading">
                {currentView === 'overview' && (language === 'hi' ? 'हम आपकी क्या मदद कर सकते हैं?' : 'How can we help?')}
                {currentView === 'whatsapp' && (language === 'hi' ? 'व्हाट्सएप पर बात करें' : 'Chat on WhatsApp')}
                {currentView === 'call' && (language === 'hi' ? `${brand.nameHi} हेल्पलाइन` : 'Call us')}
                {currentView === 'callback' && (language === 'hi' ? 'कॉल-बैक का अनुरोध' : 'Request a call back')}
                {currentView === 'helpMeChoose' && (language === 'hi' ? 'टेस्ट चुनने में सहायता' : 'Help me choose a test')}
                {currentView === 'faqs' && (language === 'hi' ? 'अक्सर पूछे जाने वाले सवाल' : 'Common questions')}
              </h2>
            </div>

            <button
              type="button"
              onClick={closeHelp}
              className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-[#5B7186] flex items-center justify-center transition-colors cursor-pointer"
              aria-label={language === 'hi' ? 'बंद करें' : 'Close'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Context Line: ONLY when relevant (Prompt G3 Item 3) */}
          {isRelevantContext && currentView === 'overview' && (
            <div className="px-5 py-2 bg-[#F4FAFA] border-b border-[#0C6478]/10 flex items-center gap-2 text-xs">
              <span className="text-[#5B7186] font-medium shrink-0">
                {language === 'hi' ? 'आप देख रहे हैं:' : 'You are looking at:'}
              </span>
              <span className="text-[#0C6478] font-bold truncate">
                {helpContextString}
              </span>
            </div>
          )}

          {/* Scrollable Body */}
          <div className="overflow-y-auto p-5 space-y-4 no-scrollbar">
            {/* ================= 1. OVERVIEW VIEW ================= */}
            {currentView === 'overview' && (
              <div className="space-y-5">
                {/* Clean list of rows with icon, title, chevron (Prompt G3 Item 3) */}
                <div className="flex flex-col gap-2">
                  {/* Row 1: Chat on WhatsApp */}
                  <button
                    type="button"
                    onClick={() => setCurrentView('whatsapp')}
                    className="w-full py-3 px-3.5 rounded-2xl bg-white hover:bg-[#F4FAFA] border border-[#0C6478]/12 flex items-center justify-between transition-all group text-left cursor-pointer active:scale-[0.99] shadow-2xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#1E9E6A]/10 text-[#1E9E6A] flex items-center justify-center shrink-0">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <span className="text-[13px] font-bold text-[#213A58] group-hover:text-[#1E9E6A] transition-colors">
                        {language === 'hi' ? 'व्हाट्सएप पर बात करें' : 'Chat on WhatsApp'}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#5B7186] group-hover:text-[#1E9E6A] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>

                  {/* Row 2: Call us */}
                  <button
                    type="button"
                    onClick={() => setCurrentView('call')}
                    className="w-full py-3 px-3.5 rounded-2xl bg-white hover:bg-[#F4FAFA] border border-[#0C6478]/12 flex items-center justify-between transition-all group text-left cursor-pointer active:scale-[0.99] shadow-2xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#0C6478]/10 text-[#0C6478] flex items-center justify-center shrink-0">
                        <Phone className="w-4 h-4" />
                      </div>
                      <span className="text-[13px] font-bold text-[#213A58] group-hover:text-[#0C6478] transition-colors">
                        {language === 'hi' ? 'हमें कॉल करें' : 'Call us'}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#5B7186] group-hover:text-[#0C6478] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>

                  {/* Row 3: Request a call back */}
                  <button
                    type="button"
                    onClick={() => setCurrentView('callback')}
                    className="w-full py-3 px-3.5 rounded-2xl bg-white hover:bg-[#F4FAFA] border border-[#0C6478]/12 flex items-center justify-between transition-all group text-left cursor-pointer active:scale-[0.99] shadow-2xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#15919B]/10 text-[#15919B] flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4" />
                      </div>
                      <span className="text-[13px] font-bold text-[#213A58] group-hover:text-[#15919B] transition-colors">
                        {language === 'hi' ? 'कॉल-बैक का अनुरोध करें' : 'Request a call back'}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#5B7186] group-hover:text-[#15919B] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>

                  {/* Row 4: Help me choose a test */}
                  <button
                    type="button"
                    onClick={() => setCurrentView('helpMeChoose')}
                    className="w-full py-3 px-3.5 rounded-2xl bg-white hover:bg-[#F4FAFA] border border-[#0C6478]/12 flex items-center justify-between transition-all group text-left cursor-pointer active:scale-[0.99] shadow-2xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#0C6478]/10 text-[#0C6478] flex items-center justify-center shrink-0">
                        <HelpCircle className="w-4 h-4" />
                      </div>
                      <span className="text-[13px] font-bold text-[#213A58] group-hover:text-[#0C6478] transition-colors">
                        {language === 'hi' ? 'टेस्ट चुनने में सहायता' : 'Help me choose a test'}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#5B7186] group-hover:text-[#0C6478] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>

                  {/* Row 5: Upload a prescription */}
                  <button
                    type="button"
                    onClick={() => {
                      closeHelp();
                      openUploadPrescription();
                    }}
                    className="w-full py-3 px-3.5 rounded-2xl bg-white hover:bg-[#F4FAFA] border border-[#0C6478]/12 flex items-center justify-between transition-all group text-left cursor-pointer active:scale-[0.99] shadow-2xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#0C6478]/10 text-[#0C6478] flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <span className="text-[13px] font-bold text-[#213A58] group-hover:text-[#0C6478] transition-colors">
                        {language === 'hi' ? 'प्रिस्क्रिप्शन अपलोड करें' : 'Upload a prescription'}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#5B7186] group-hover:text-[#0C6478] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>
                </div>

                {/* Under the list: "Common questions" (Prompt G3 Item 3) */}
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[13px] font-extrabold text-[#213A58] font-heading uppercase tracking-wide">
                      {language === 'hi' ? 'सामान्य प्रश्न' : 'Common questions'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setCurrentView('faqs')}
                      className="text-xs font-bold text-[#0C6478] hover:underline cursor-pointer"
                    >
                      {language === 'hi' ? 'सभी प्रश्न देखें' : 'See all questions'}
                    </button>
                  </div>

                  <div className="space-y-2">
                    {commonQuestions.map((faq, idx) => {
                      const isExpanded = expandedCommonIndex === idx;
                      return (
                        <div
                          key={faq.id}
                          className="rounded-2xl border border-gray-200 overflow-hidden bg-white shadow-2xs"
                        >
                          <button
                            type="button"
                            onClick={() => setExpandedCommonIndex(isExpanded ? null : idx)}
                            className="w-full p-3 text-left flex items-start justify-between gap-2.5 hover:bg-gray-50 transition-colors cursor-pointer"
                          >
                            <span className="text-xs font-bold text-[#213A58] leading-snug">
                              {language === 'hi' ? faq.qHi : faq.qEn}
                            </span>
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-[#0C6478] shrink-0 mt-0.5" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                            )}
                          </button>

                          {isExpanded && (
                            <div className="px-3 pb-3 text-xs text-[#5B7186] leading-relaxed border-t border-gray-100 pt-2 bg-[#F4FAFA]/50">
                              {language === 'hi' ? faq.aHi : faq.aEn}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Small emergency line at bottom (Prompt G3 Item 3) */}
                <div className="pt-2">
                  <div className="p-3 bg-rose-50/80 border border-rose-200/70 rounded-2xl flex items-center justify-between gap-3 text-xs text-rose-900">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span className="font-semibold text-[11px]">
                        {language === 'hi' ? 'आपातकाल की स्थिति में 112 पर कॉल करें।' : 'If this is an emergency, call 112.'}
                      </span>
                    </div>
                    <a
                      href="tel:112"
                      className="h-7 px-3 rounded-full bg-rose-600 text-white font-bold flex items-center shrink-0 text-[11px] shadow-2xs hover:bg-rose-700 active:scale-95 transition-all"
                    >
                      {language === 'hi' ? 'कॉल 112' : 'Call 112'}
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* ================= 2. CHAT ON WHATSAPP VIEW ================= */}
            {currentView === 'whatsapp' && (
              <div className="space-y-4">
                <p className="text-xs text-[#5B7186] leading-relaxed">
                  {language === 'hi'
                    ? 'दिल्ली केयर डेस्क के साथ त्वरित संदेश सहायता और सवाल समाधान।'
                    : 'Quick message support and test queries with our Delhi patient care coordinator.'}
                </p>

                {/* Pre-filled Message Bubble Card */}
                <div className="p-3.5 rounded-2xl bg-[#EAF6F6]/80 border border-[#0C6478]/15 space-y-2">
                  <span className="text-[10px] font-bold text-[#5B7186] uppercase tracking-wider block">
                    {language === 'hi' ? 'तैयार संदेश:' : 'Pre-filled message:'}
                  </span>
                  <div className="p-3 bg-white rounded-xl border border-gray-200 text-xs text-[#213A58] leading-relaxed shadow-2xs">
                    {prefilledWhatsAppMessage}
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <a
                    href={`https://wa.me/${rawCleanPhone.replace(/^\+/, '')}?text=${encodeURIComponent(
                      prefilledWhatsAppMessage
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-11 rounded-full bg-[#1E9E6A] hover:bg-[#178559] text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99]"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>{language === 'hi' ? 'व्हाट्सएप खोलें' : 'Open WhatsApp'}</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="w-full h-10 rounded-full border border-gray-300 text-[#213A58] font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    {copiedMessage ? (
                      <>
                        <Check className="w-4 h-4 text-[#1E9E6A]" />
                        <span className="text-[#1E9E6A]">
                          {language === 'hi' ? 'संदेश कॉपी हो गया' : 'Message copied to clipboard'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>{language === 'hi' ? 'संदेश कॉपी करें' : 'Copy Message'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* ================= 3. CALL US VIEW ================= */}
            {currentView === 'call' && (
              <div className="space-y-4">
                <p className="text-xs text-[#5B7186] leading-relaxed">
                  {language === 'hi'
                    ? 'सैंपल कलेक्शन स्लॉट और टेस्ट की जानकारी के लिए हमारे दिल्ली केयर डेस्क से सीधे बात करें।'
                    : 'Speak directly with our Delhi care desk for slot coordination, test inquiries, or fasting guidance.'}
                </p>

                <div className="p-4 rounded-2xl bg-[#F4FAFA] border border-[#0C6478]/15 space-y-3">
                  <div>
                    <span className="text-[11px] font-bold text-[#5B7186] uppercase tracking-wider block">
                      {language === 'hi' ? 'हेल्पलाइन नंबर' : 'Helpline Number'}
                    </span>
                    <span className="text-lg font-black text-[#0C6478] tabular-nums mt-0.5 block">
                      {contactConfig.phoneDisplay}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-[#0C6478]/10 flex items-center justify-between text-xs">
                    <span className="text-[#5B7186]">
                      {language === 'hi' ? 'समय' : 'Operating Hours'}
                    </span>
                    <span className="font-bold text-[#213A58]">
                      {contactConfig.hours}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <a
                    href={`tel:${rawCleanPhone}`}
                    className="w-full h-11 rounded-full bg-[#0C6478] hover:bg-[#094e5e] text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99]"
                  >
                    <Phone className="w-4 h-4" />
                    <span>{language === 'hi' ? 'अभी कॉल करें' : 'Call Now'}</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    className="w-full h-10 rounded-full border border-[#0C6478]/25 text-[#0C6478] font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-[#EAF6F6] transition-colors cursor-pointer"
                  >
                    {copiedPhone ? (
                      <>
                        <Check className="w-4 h-4 text-[#1E9E6A]" />
                        <span className="text-[#1E9E6A]">
                          {language === 'hi' ? 'नंबर कॉपी हो गया' : 'Phone number copied to clipboard'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>{language === 'hi' ? 'नंबर कॉपी करें' : 'Copy Number'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* ================= 4. REQUEST A CALL BACK VIEW ================= */}
            {currentView === 'callback' && (
              <div className="space-y-4">
                {cbSubmitted ? (
                  <div className="p-6 rounded-2xl bg-[#EAF6F6]/80 border border-[#0C6478]/15 text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-[#1E9E6A]/10 text-[#1E9E6A] flex items-center justify-center mx-auto">
                      <Check className="w-6 h-6 text-[#1E9E6A]" />
                    </div>
                    <h3 className="text-base font-extrabold text-[#213A58]">
                      {language === 'hi' ? 'कॉल-बैक अनुरोध दर्ज' : 'Call Back Requested'}
                    </h3>
                    <p className="text-xs text-[#5B7186] leading-relaxed">
                      {language === 'hi'
                        ? 'धन्यवाद। हमारी केयर टीम आपके चुने हुए समय पर आपसे संपर्क करेगी।'
                        : 'Thank you. Our care team will call you during your selected window.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setCurrentView('overview')}
                      className="mt-2 px-5 py-2 rounded-full bg-[#0C6478] text-white font-bold text-xs hover:bg-[#094e5e] cursor-pointer"
                    >
                      {language === 'hi' ? 'वापस जाएं' : 'Back to Help'}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitCallback} className="space-y-3 text-xs">
                    <p className="text-[#5B7186] leading-relaxed">
                      {language === 'hi'
                        ? 'अपना संपर्क विवरण साझा करें और हमारे केयर समन्वयक आपसे बात करेंगे।'
                        : 'Share your contact details and our care coordinator will reach out to assist you.'}
                    </p>

                    <div>
                      <label className="font-bold text-[#213A58] block mb-1">
                        {language === 'hi' ? 'मरीज का नाम' : 'Patient Name'}
                      </label>
                      <input
                        type="text"
                        required
                        value={cbName}
                        onChange={(e) => setCbName(e.target.value)}
                        className="w-full h-10 px-3.5 rounded-xl border border-gray-300 focus:border-[#0C6478] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-[#213A58] block mb-1">
                        {language === 'hi' ? '10 अंकों का मोबाइल नंबर' : '10-Digit Mobile Number'}
                      </label>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        pattern="[0-9]{10}"
                        value={cbPhone}
                        onChange={(e) => setCbPhone(e.target.value.replace(/\D/g, ''))}
                        placeholder="9876543210"
                        className="w-full h-10 px-3.5 rounded-xl border border-gray-300 focus:border-[#0C6478] focus:outline-none tabular-nums"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-[#213A58] block mb-1">
                        {language === 'hi' ? 'सुविधाजनक समय' : 'Preferred Time Window'}
                      </label>
                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          type="button"
                          onClick={() => setCbSlot('morning')}
                          className={`py-2 px-1 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
                            cbSlot === 'morning'
                              ? 'bg-[#0C6478] text-white border-[#0C6478]'
                              : 'bg-gray-50 text-[#5B7186] border-gray-200'
                          }`}
                        >
                          8 AM - 12 PM
                        </button>
                        <button
                          type="button"
                          onClick={() => setCbSlot('afternoon')}
                          className={`py-2 px-1 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
                            cbSlot === 'afternoon'
                              ? 'bg-[#0C6478] text-white border-[#0C6478]'
                              : 'bg-gray-50 text-[#5B7186] border-gray-200'
                          }`}
                        >
                          12 PM - 4 PM
                        </button>
                        <button
                          type="button"
                          onClick={() => setCbSlot('evening')}
                          className={`py-2 px-1 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
                            cbSlot === 'evening'
                              ? 'bg-[#0C6478] text-white border-[#0C6478]'
                              : 'bg-gray-50 text-[#5B7186] border-gray-200'
                          }`}
                        >
                          4 PM - 8 PM
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="font-bold text-[#213A58] block mb-1">
                        {language === 'hi' ? 'कोई टिप्पणी या प्रश्न (वैकल्पिक)' : 'Notes or questions (optional)'}
                      </label>
                      <textarea
                        rows={2}
                        value={cbNotes}
                        onChange={(e) => setCbNotes(e.target.value)}
                        placeholder={
                          language === 'hi'
                            ? 'उदा. माताजी के लिए कल सुबह फास्टिंग शुगर टेस्ट की आवश्यकता है'
                            : 'e.g. Need fasting test for mother tomorrow morning'
                        }
                        className="w-full p-2.5 rounded-xl border border-gray-300 focus:border-[#0C6478] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full h-11 rounded-full bg-[#0C6478] text-white font-bold text-xs shadow-md mt-2 hover:bg-[#094e5e] cursor-pointer"
                    >
                      {language === 'hi' ? 'अनुरोध भेजें' : 'Submit Request'}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* ================= 5. HELP ME CHOOSE A TEST VIEW ================= */}
            {currentView === 'helpMeChoose' && (
              <div className="space-y-4">
                <p className="text-xs text-[#5B7186] leading-relaxed">
                  {language === 'hi'
                    ? 'यदि आप सुनिश्चित नहीं हैं कि कौन-सा टेस्ट या हेल्थ चेकअप आपके या आपके परिवार के लिए सही है, तो आप हमारे केयर समन्वयक से मार्गदर्शन प्राप्त कर सकते हैं।'
                    : 'Not sure which test or health package matches your requirements? Our patient care coordinator will guide you based on your needs.'}
                </p>

                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => setCurrentView('call')}
                    className="w-full p-3.5 rounded-2xl bg-white border border-[#0C6478]/20 flex items-center justify-between text-left hover:bg-[#F4FAFA] cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-[#0C6478]/10 text-[#0C6478] flex items-center justify-center shrink-0">
                        <Phone className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-[#213A58]">
                          {language === 'hi' ? 'केयर समन्वयक से फोन पर बात करें' : 'Talk to care coordinator on phone'}
                        </h4>
                        <span className="text-[11px] text-[#5B7186]">
                          {contactConfig.phoneDisplay}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#5B7186]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setCurrentView('whatsapp')}
                    className="w-full p-3.5 rounded-2xl bg-white border border-[#0C6478]/20 flex items-center justify-between text-left hover:bg-[#F4FAFA] cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-[#1E9E6A]/10 text-[#1E9E6A] flex items-center justify-center shrink-0">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-[#213A58]">
                          {language === 'hi' ? 'व्हाट्सएप पर सहायता मांगें' : 'Ask our care team on WhatsApp'}
                        </h4>
                        <span className="text-[11px] text-[#5B7186]">
                          {language === 'hi' ? 'त्वरित संदेश सहायता' : 'Quick reply on chat'}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#5B7186]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      closeHelp();
                      openUploadPrescription();
                    }}
                    className="w-full p-3.5 rounded-2xl bg-white border border-[#0C6478]/20 flex items-center justify-between text-left hover:bg-[#F4FAFA] cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-[#0C6478]/10 text-[#0C6478] flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-[#213A58]">
                          {language === 'hi' ? 'डॉक्टर की पर्ची अपलोड करें' : 'Upload doctor prescription'}
                        </h4>
                        <span className="text-[11px] text-[#5B7186]">
                          {language === 'hi' ? 'हमारी टीम टेस्ट छांट देगी' : 'Our team reviews & suggests tests'}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#5B7186]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      closeHelp();
                      navigate('tests');
                    }}
                    className="w-full p-3.5 rounded-2xl bg-[#EAF6F6] border border-[#0C6478]/20 flex items-center justify-between text-left hover:bg-[#0C6478]/10 cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-[#0C6478] text-white flex items-center justify-center shrink-0">
                        <Search className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-[#0C6478]">
                          {strings.flowContext?.browseTests ||
                            (language === 'hi' ? 'टेस्ट और चेकअप देखें' : 'Browse tests & checkups')}
                        </h4>
                        <span className="text-[11px] text-[#5B7186]">
                          {strings.flowContext?.browseTestsDesc ||
                            (language === 'hi'
                              ? 'स्वास्थ्य लक्ष्य के अनुसार जाँच और पैकेज देखें'
                              : 'Compare checkups and tests by health goal')}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#0C6478]" />
                  </button>
                </div>
              </div>
            )}

            {/* ================= 6. ALL FAQS VIEW WITH SEARCH ================= */}
            {currentView === 'faqs' && (
              <div className="space-y-3">
                {/* Search Box */}
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={faqSearch}
                    onChange={(e) => setFaqSearch(e.target.value)}
                    placeholder={
                      language === 'hi'
                        ? 'प्रश्न खोजें (फास्टिंग, रिपोर्ट, शुल्क...)'
                        : 'Search questions (fasting, reports, fees...)'
                    }
                    className="w-full h-10 pl-9 pr-8 rounded-xl border border-gray-300 focus:border-[#0C6478] focus:outline-none text-xs"
                  />
                  {faqSearch && (
                    <button
                      type="button"
                      onClick={() => setFaqSearch('')}
                      className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {filteredAllFaqs.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[#5B7186] space-y-2">
                    <p>
                      {language === 'hi'
                        ? 'कोई उत्तर नहीं मिला। बेझिझक हमें कॉल करें या व्हाट्सएप पर पूछें।'
                        : 'No answers matching your search. Feel free to call us or chat on WhatsApp.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredAllFaqs.map((faq) => {
                      const isOpen = expandedAllFaqId === faq.id;
                      return (
                        <div
                          key={faq.id}
                          className="rounded-2xl border border-gray-200 overflow-hidden bg-white shadow-2xs"
                        >
                          <button
                            type="button"
                            onClick={() => setExpandedAllFaqId(isOpen ? null : faq.id)}
                            className="w-full p-3.5 text-left flex items-start justify-between gap-3 hover:bg-gray-50 transition-colors cursor-pointer"
                          >
                            <div>
                              <span className="text-[10px] font-bold uppercase text-[#0C6478] tracking-wider block mb-0.5">
                                {faq.category}
                              </span>
                              <span className="text-xs font-bold text-[#213A58] leading-snug">
                                {language === 'hi' ? faq.qHi : faq.qEn}
                              </span>
                            </div>
                            {isOpen ? (
                              <ChevronUp className="w-4 h-4 text-[#0C6478] shrink-0 mt-0.5" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                            )}
                          </button>

                          {isOpen && (
                            <div className="px-3.5 pb-3.5 text-xs text-[#5B7186] leading-relaxed border-t border-gray-100 pt-2 bg-[#F4FAFA]/50">
                              {language === 'hi' ? faq.aHi : faq.aEn}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default HelpSheet;
