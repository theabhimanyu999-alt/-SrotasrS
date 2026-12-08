import React from 'react';
import {
  Activity,
  Apple,
  Baby,
  Bone,
  Building2,
  CalendarCheck2,
  CalendarX2,
  ClipboardList,
  Droplets,
  Ear,
  Eye,
  FileSearch,
  HeartPulse,
  MapPin,
  SearchX,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Thermometer,
  UserCheck,
  Utensils,
} from 'lucide-react';
import { getAssetUrl } from '../../assets/assetLoader';

export type ImageSlotRatio = '1:1' | '4:3' | 'wide';
export type ImageSlotRounded = 'md' | 'lg' | 'full' | 'none';

export interface ImageSlotProps {
  slot: string;
  alt?: string;
  ratio?: ImageSlotRatio;
  rounded?: ImageSlotRounded;
  className?: string;
  iconSize?: number;
}

const PLAIN_MINT_FALLBACK_SLOTS = new Set(['reason_report', 'reason_notsure']);

const SLOT_ICON_MAP: Record<string, React.ComponentType<{ className?: string; size?: number }>> = {
  // 12 Speciality slots (1:1)
  spec_general: Stethoscope,
  spec_diabetes: Activity,
  spec_women: Sparkles,
  spec_child: Baby,
  spec_heart: HeartPulse,
  spec_skin: UserCheck,
  spec_ent: Ear,
  spec_bones: Bone,
  spec_stomach: Utensils,
  spec_kidney: Droplets,
  spec_eyes: Eye,
  spec_diet: Apple,

  // 8 Reason slots (4:3)
  reason_unwell: Thermometer,
  reason_checkup: CalendarCheck2,
  reason_report: FileSearch,
  reason_ongoing: HeartPulse,
  reason_pain: Bone,
  reason_women: Sparkles,
  reason_child: Baby,
  reason_notsure: Stethoscope,

  // Scenes & Start tiles
  hero_match: Stethoscope,
  start_feel: ClipboardList,
  start_spec: Stethoscope,
  start_report: FileSearch,
  hero_clinic: Building2,
  empty_no_doctors: SearchX,
  empty_no_visits: CalendarX2,
  booking_success: CalendarCheck2,
  checkin: UserCheck,
  review_thanks: Sparkles,
  emergency_calm: ShieldAlert,
  map_card: MapPin,
};

const ASSET_ALIAS_MAP: Record<string, string> = {
  spec_general: 'spec-general',
  spec_diabetes: 'spec-diabetes',
  spec_women: 'spec-women',
  spec_child: 'spec-child',
  spec_heart: 'spec-heart',
  spec_skin: 'spec-skin',
  spec_ent: 'spec-ent',
  spec_bones: 'spec-bones',
  spec_stomach: 'spec-stomach',
  spec_kidney: 'spec-kidney',
  spec_eyes: 'spec-eyes',
  spec_diet: 'spec-diet',
  reason_unwell: 'reason-unwell',
  reason_checkup: 'reason-checkup',
  reason_report: 'reason-report',
  reason_ongoing: 'reason-ongoing',
  reason_pain: 'reason-pain',
  reason_women: 'reason-women',
  reason_child: 'reason-child',
  reason_notsure: 'reason-notsure',
  hero_match: 'hero-clinic-visit',
  hero_clinic: 'hero-clinic-visit',
  empty_no_doctors: 'state-empty-search',
  empty_no_visits: 'state-empty-search',
  booking_success: 'success-appointment',
  map_card: 'trust-clinic',
};

export const ImageSlot: React.FC<ImageSlotProps> = ({
  slot,
  alt = '',
  ratio = '1:1',
  rounded = 'md',
  className = '',
  iconSize = 24,
}) => {
  const assetUrl =
    getAssetUrl(slot) ||
    (ASSET_ALIAS_MAP[slot] ? getAssetUrl(ASSET_ALIAS_MAP[slot]) : null) ||
    getAssetUrl(slot.replace(/_/g, '-'));

  const roundedClass =
    rounded === 'full'
      ? 'rounded-full'
      : rounded === 'lg'
      ? 'rounded-[20px]'
      : rounded === 'none'
      ? 'rounded-none'
      : 'rounded-[16px]';

  const aspectClass =
    ratio === '4:3' ? 'aspect-[4/3]' : ratio === 'wide' ? '' : 'aspect-square';

  const Icon = SLOT_ICON_MAP[slot] || Stethoscope;
  const usePlainMintOnly = PLAIN_MINT_FALLBACK_SLOTS.has(slot);

  if (assetUrl) {
    return (
      <div
        className={`relative overflow-hidden bg-[#EAF7F4] ${aspectClass} ${roundedClass} ${className}`}
      >
        <img
          src={assetUrl}
          alt={alt}
          loading="lazy"
          className="w-full h-full object-cover block"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#EAF7F4] flex items-center justify-center ${aspectClass} ${roundedClass} ${className}`}
      aria-hidden={alt ? undefined : true}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
    >
      {!usePlainMintOnly && (
        <Icon size={iconSize} className="text-[#0F5C6B] stroke-[2]" />
      )}
    </div>
  );
};

export default ImageSlot;
