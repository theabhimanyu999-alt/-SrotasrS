import React from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Lock,
  Stethoscope,
  Building2,
  Phone,
  Share2,
  Scale,
  Users,
  Heart,
  Droplet,
} from 'lucide-react';
import { useApp, AboutSubpageId, LegalDocType } from '../../state/AppContext';
import { useCardTap } from '../../utils/cardTapHelper';
import { PaperTexture, JaaliPattern } from '../../components/texture';
import { contactConfig } from '../../config/contact';
import { socialConfig } from '../../config/social';
import { formatDemoLabel } from '../../config/demo';
import Logo from '../../components/Logo';

interface AboutMainScreenProps {
  onBack: () => void;
  onOpenSubpage: (subpage: AboutSubpageId, legalDoc?: LegalDocType) => void;
}

export const AboutMainScreen: React.FC<AboutMainScreenProps> = ({
  onBack,
  onOpenSubpage,
}) => {
  const { language, strings } = useApp();
  const ab = strings.about;

  return (
    <div className="min-h-screen bg-[#F4FAFA] pb-28 font-sans select-none">
      {/* ================= HEADER WITH PAPERTEXTURE & JAALI ONLY BEHIND HEADER ================= */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#EAF6F6] via-[#EAF6F6]/90 to-[#F4FAFA] pt-3 pb-7 px-5 border-b border-[#0C6478]/10">
        <PaperTexture className="absolute inset-0 pointer-events-none" style={{ opacity: 0.06 }} />
        <JaaliPattern opacity={0.05} />

        <div className="relative z-10">
          {/* Top Bar with Back Button */}
          <div className="flex items-center justify-between pb-4">
            <button
              type="button"
              onClick={onBack}
              className="w-10 h-10 rounded-full bg-white/90 border border-[#0C6478]/15 flex items-center justify-center text-[#0C6478] hover:bg-white transition-all shadow-2xs active:scale-95"
              aria-label="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <span className="text-[13px] font-bold text-[#0C6478] uppercase tracking-wider">
              {ab.title}
            </span>
            <div className="w-10" />
          </div>

          {/* Logo Brand Icon */}
          <div className="mb-3">
            <Logo variant="icon" size={48} />
          </div>

          {/* Tagline & Subtagline as specified */}
          <h1 className="text-[26px] font-black text-[#213A58] font-heading leading-tight tracking-tight [text-wrap:balance]">
            {ab.tagline}
          </h1>
          <p className="text-[15px] font-bold text-[#0C6478] mt-1 font-heading">
            {ab.subtagline}
          </p>

          <p className="text-[12px] text-[#5B7186] mt-2 leading-relaxed max-w-[340px]">
            {language === 'hi'
              ? 'दिल्ली एनसीआर में प्रामाणिक डायग्नोस्टिक समन्वय और स्वास्थ्य स्पष्टता।'
              : 'Authentic diagnostic care coordination and health clarity across Delhi NCR.'}
          </p>
        </div>
      </div>

      {/* ================= MAIN SECTIONS (28px spacing, soft tinted containers, NO dividers) ================= */}
      <div className="px-5 pt-6 flex flex-col gap-7">
        {/* Section 1: Our Story Card */}
        <AboutSectionCard
          title={ab.sections.story.navTitle}
          description={ab.sections.story.cardDesc}
          badge={ab.draftContent}
          badgeType="amber"
          icon={<Heart className="w-5 h-5 text-[#0C6478]" />}
          onTap={() => onOpenSubpage('story')}
        />

        {/* Section 2: What We Do Card */}
        <AboutSectionCard
          title={ab.sections.whatWeDo.navTitle}
          description={ab.sections.whatWeDo.cardDesc}
          icon={<Building2 className="w-5 h-5 text-[#0C6478]" />}
          onTap={() => onOpenSubpage('whatWeDo')}
        />

        {/* Section 3: Our Promise Card */}
        <div className="bg-white rounded-[24px] p-5 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-[15px] font-extrabold text-[#213A58] font-heading">
                  {ab.sections.promise.navTitle}
                </h3>
                <span className="text-[11px] text-[#5B7186]">
                  {ab.sections.promise.cardDesc}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenSubpage('promise')}
              className="text-xs font-bold text-[#0C6478] hover:underline"
            >
              {language === 'hi' ? 'सभी देखें' : 'View all'}
            </button>
          </div>

          {/* 5 Promise items list */}
          <div className="flex flex-col gap-2 pt-1">
            {ab.sections.promise.items.slice(0, 3).map((item: string, idx: number) => (
              <div
                key={idx}
                className="p-2.5 rounded-xl bg-[#F4FAFA] border border-[#0C6478]/10 flex items-start gap-2.5 text-xs text-[#213A58]"
              >
                <CheckCircle2 className="w-4 h-4 text-[#1E9E6A] shrink-0 mt-0.5" />
                <span className="font-semibold leading-relaxed">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: How We Choose Partners Card */}
        <AboutSectionCard
          title={ab.sections.partnerStandards.navTitle}
          description={ab.sections.partnerStandards.cardDesc}
          badge={formatDemoLabel(ab.demoContent) || undefined}
          badgeType="amber"
          icon={<CheckCircle2 className="w-5 h-5 text-[#0C6478]" />}
          onTap={() => onOpenSubpage('partnerStandards')}
        />

        {/* Section 5: Medical Review Card */}
        <AboutSectionCard
          title={ab.sections.medicalReview.navTitle}
          description={ab.sections.medicalReview.cardDesc}
          icon={<Stethoscope className="w-5 h-5 text-[#0C6478]" />}
          onTap={() => onOpenSubpage('medicalReview')}
        />

        {/* Section 6: Privacy Promise Card */}
        <AboutSectionCard
          title={ab.sections.privacyPromise.navTitle}
          description={ab.sections.privacyPromise.cardDesc}
          icon={<Lock className="w-5 h-5 text-[#0C6478]" />}
          onTap={() => onOpenSubpage('privacyPromise')}
        />

        {/* Section 7: Partner With Us Card */}
        <AboutSectionCard
          title={ab.sections.partnerWithUs.navTitle}
          description={ab.sections.partnerWithUs.cardDesc}
          icon={<Users className="w-5 h-5 text-[#0C6478]" />}
          onTap={() => onOpenSubpage('partnerWithUs')}
        />

        {/* Section 8: Contact Us & Grievance Card */}
        <div className="bg-white rounded-[24px] p-5 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-[15px] font-extrabold text-[#213A58] font-heading">
                  {ab.sections.contact.navTitle}
                </h3>
                <span className="text-[11px] text-[#5B7186]">
                  {ab.sections.contact.cardDesc}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenSubpage('contact')}
              className="text-xs font-bold text-[#0C6478] hover:underline"
            >
              {language === 'hi' ? 'विवरण' : 'Details'}
            </button>
          </div>

          {/* Quick Contact Points */}
          <div className="grid grid-cols-2 gap-2 text-xs pt-1">
            <a
              href={`tel:${contactConfig.phone.replace(/\s+/g, '')}`}
              className="p-3 rounded-2xl bg-[#F4FAFA] border border-gray-100 flex flex-col gap-0.5 hover:bg-[#EAF6F6] transition-colors"
            >
              <span className="text-[11px] text-[#5B7186]">{ab.sections.contact.callUs}</span>
              <span className="font-bold text-[#0C6478]">{contactConfig.phoneDisplay}</span>
            </a>
            <a
              href={`mailto:${contactConfig.email}`}
              className="p-3 rounded-2xl bg-[#F4FAFA] border border-gray-100 flex flex-col gap-0.5 hover:bg-[#EAF6F6] transition-colors"
            >
              <span className="text-[11px] text-[#5B7186]">{ab.sections.contact.emailUs}</span>
              <span className="font-bold text-[#0C6478] truncate">{contactConfig.email}</span>
            </a>
          </div>
        </div>

        {/* Section 9: Follow Us Card */}
        <AboutSectionCard
          title={ab.sections.followUs.navTitle}
          description={ab.sections.followUs.cardDesc}
          icon={<Share2 className="w-5 h-5 text-[#0C6478]" />}
          onTap={() => onOpenSubpage('contact')}
        />

        {/* Section 10: Legal & Disclaimers Card */}
        <AboutSectionCard
          title={ab.sections.legal.navTitle}
          description={ab.sections.legal.cardDesc}
          badge={ab.draftForLegalReview}
          badgeType="amber"
          icon={<Scale className="w-5 h-5 text-[#0C6478]" />}
          onTap={() => onOpenSubpage('legal', 'terms')}
        />

        {/* ================= FOOTER WITH VERSION, MADE IN DELHI, TAGLINE ================= */}
        <div className="text-center pt-2 pb-6 flex flex-col items-center gap-1.5 text-xs text-[#5B7186]">
          <span className="font-bold text-[#213A58]">
            {ab.tagline}
          </span>
          <span>{ab.madeInDelhi}</span>
          <span className="tabular-nums text-[11px] text-gray-400 mt-1">
            {ab.appVersion}
          </span>
        </div>
      </div>
    </div>
  );
};

/* Reusable Section Card using whole-card tap system */
const AboutSectionCard: React.FC<{
  title: string;
  description: string;
  icon: React.ReactNode;
  badge?: string;
  badgeType?: 'teal' | 'amber';
  onTap: () => void;
}> = ({ title, description, icon, badge, badgeType = 'teal', onTap }) => {
  const cardTap = useCardTap(onTap);

  return (
    <div
      {...cardTap}
      role="link"
      tabIndex={0}
      aria-label={`Open ${title}`}
      className="bg-white rounded-[24px] p-4.5 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex items-center justify-between gap-3 hover:border-[#0C6478]/30 transition-all duration-150 cursor-pointer active:scale-[0.985] active:shadow-md select-none"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-[15px] font-extrabold text-[#213A58] font-heading line-clamp-1">
              {title}
            </h3>
            {badge && (
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  badgeType === 'amber'
                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                    : 'bg-[#EAF6F6] text-[#0C6478] border border-[#0C6478]/20'
                }`}
              >
                {badge}
              </span>
            )}
          </div>
          <p className="text-[12px] text-[#5B7186] line-clamp-1 mt-0.5">
            {description}
          </p>
        </div>
      </div>
      <ChevronRight className="w-4 h-4 text-[#0C6478] shrink-0" />
    </div>
  );
};

export default AboutMainScreen;
