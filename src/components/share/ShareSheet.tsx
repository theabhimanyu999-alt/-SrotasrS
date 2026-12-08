import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X, Copy, Check, MessageSquare, Send, Share2 } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { brand } from '../../config/brand';

export const ShareSheet: React.FC = () => {
  const { isShareSheetOpen, closeShare, shareOptions, strings } = useApp();
  const shouldReduceMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);

  if (!isShareSheetOpen) return null;

  const shareStrings = strings.share || {};
  const shareTitle = shareOptions.title || shareStrings.shareSheetTitle || `Share ${brand.name}`;
  const shareText =
    shareOptions.text ||
    shareStrings.shareMessage ||
    `Book lab tests and doctor visits with ${brand.name}. ${brand.tagline}`;
  const shareUrl = shareOptions.url || shareStrings.linkPlaceholder || brand.inviteUrl;

  const fullSharePayload = `${shareText} ${shareUrl}`;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
      } catch {
        // User cancelled or ignored
      }
    } else {
      handleCopyLink();
    }
  };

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
          onClick={closeShare}
        />

        {/* Share Sheet */}
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={shareTitle}
          initial={shouldReduceMotion ? { opacity: 0 } : { y: '100%' }}
          animate={shouldReduceMotion ? { opacity: 1 } : { y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { y: '100%' }}
          transition={
            shouldReduceMotion
              ? { duration: 0.12 }
              : { type: 'spring', damping: 28, stiffness: 320 }
          }
          className="relative w-full max-w-[430px] bg-white rounded-t-[32px] shadow-2xl flex flex-col z-10 overflow-hidden font-sans border-t border-[#0C6478]/15"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Grab Handle */}
          <div className="w-full pt-3 pb-1 flex justify-center select-none">
            <span className="w-12 h-1 rounded-full bg-gray-300 block" />
          </div>

          {/* Header Bar */}
          <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#213A58] font-heading">
              {shareTitle}
            </h3>
            <button
              type="button"
              onClick={closeShare}
              className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-[#5B7186] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Message Preview Box */}
          <div className="p-5 space-y-4">
            <div className="p-3.5 rounded-2xl bg-[#F4FAFA] border border-[#0C6478]/15 space-y-1.5">
              <span className="text-[10px] font-bold text-[#5B7186] uppercase tracking-wider block">
                Preview message
              </span>
              <p className="text-xs text-[#213A58] leading-relaxed font-medium">
                &ldquo;{shareText}&rdquo;
              </p>
              <span className="text-[11px] text-[#0C6478] font-bold block pt-1 border-t border-[#0C6478]/10 break-all">
                {shareUrl}
              </span>
            </div>

            {/* 4 Share Options */}
            <div className="grid grid-cols-1 gap-2.5">
              {/* WhatsApp */}
              <a
                href={`https://wa.me/?text=${encodeURIComponent(fullSharePayload)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full p-3 rounded-2xl bg-[#1E9E6A]/10 hover:bg-[#1E9E6A]/20 text-[#1E9E6A] border border-[#1E9E6A]/25 flex items-center justify-between transition-colors font-bold text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#1E9E6A] text-white flex items-center justify-center">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <span>{shareStrings.whatsapp || 'WhatsApp'}</span>
                </div>
                <Send className="w-4 h-4 text-[#1E9E6A]" />
              </a>

              {/* Messages / SMS */}
              <a
                href={`sms:?body=${encodeURIComponent(fullSharePayload)}`}
                className="w-full p-3 rounded-2xl bg-[#0C6478]/10 hover:bg-[#0C6478]/20 text-[#0C6478] border border-[#0C6478]/25 flex items-center justify-between transition-colors font-bold text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#0C6478] text-white flex items-center justify-center">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <span>{shareStrings.messages || 'SMS / Messages'}</span>
                </div>
                <Send className="w-4 h-4 text-[#0C6478]" />
              </a>

              {/* Copy Link */}
              <button
                type="button"
                onClick={handleCopyLink}
                className="w-full p-3 rounded-2xl bg-white hover:bg-gray-50 text-[#213A58] border border-gray-200 flex items-center justify-between transition-colors font-bold text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gray-100 text-[#5B7186] flex items-center justify-center">
                    {copied ? <Check className="w-4 h-4 text-[#1E9E6A]" /> : <Copy className="w-4 h-4" />}
                  </div>
                  <span>
                    {copied
                      ? shareStrings.linkCopied || 'Invite link copied to clipboard'
                      : shareStrings.copyLink || 'Copy link'}
                  </span>
                </div>
                {copied && <span className="text-[11px] font-bold text-[#1E9E6A]">Copied</span>}
              </button>

              {/* Device Share (if supported) */}
              {typeof navigator !== 'undefined' && 'share' in navigator && (
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="w-full p-3 rounded-2xl bg-white hover:bg-gray-50 text-[#213A58] border border-gray-200 flex items-center justify-between transition-colors font-bold text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gray-100 text-[#5B7186] flex items-center justify-center">
                      <Share2 className="w-4 h-4" />
                    </div>
                    <span>{shareStrings.nativeShare || 'Share via device'}</span>
                  </div>
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ShareSheet;
