import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Bell,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Info,
  MapPin,
  Mic,
  Phone,
  Search,
  Share2,
  ShoppingBag,
  Sparkles,
  Star,
  Wallet,
} from 'lucide-react';
import { formatPrice } from '../../utils/formatters';
import { StreamLines, DotGridOverlay } from './Patterns';
import SROTAS_CONFIG from '../../config/features';
import { srotasServices } from '../../services';

/* =========================================================================
 * 1. BUTTON (primary, secondary outline, ghost, danger, icon-round)
 * ========================================================================= */
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'icon-round';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon,
  fullWidth = false,
  className = '',
  children,
  ...rest
}) => {
  const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'px-5 rounded-[14px] bg-[#0F5C6B] hover:bg-[#0B3C49] text-white font-semibold shadow-[var(--shadow-e1)] disabled:opacity-45',
    secondary:
      'px-5 rounded-[14px] bg-white hover:bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]/30 font-semibold disabled:opacity-45',
    ghost:
      'px-3 rounded-[14px] bg-transparent hover:bg-[#EAF7F4] text-[#0F5C6B] font-semibold disabled:opacity-45',
    danger:
      'px-5 rounded-[14px] bg-[#D64545] hover:bg-[#B83737] text-white font-semibold shadow-[var(--shadow-e1)] disabled:opacity-45',
    'icon-round':
      'w-11 h-11 rounded-full bg-white border border-[#DCE8EA] text-[#0F5C6B] hover:bg-[#EAF7F4] shadow-[var(--shadow-e1)]',
  };

  const sizeClasses =
    variant === 'icon-round'
      ? ''
      : size === 'sm'
      ? 'min-h-[40px] text-[13px]'
      : size === 'lg'
      ? 'min-h-[52px] text-[15px]'
      : variant === 'ghost'
      ? 'min-h-[44px] text-[14px]'
      : 'min-h-[48px] text-[14px]';

  return (
    <button
      type={rest.type || 'button'}
      className={`inline-flex items-center justify-center gap-2 transition-transform duration-120 active:scale-[0.97] cursor-pointer disabled:cursor-not-allowed select-none ${
        variantClasses[variant]
      } ${sizeClasses} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
};

/* =========================================================================
 * 2. CHIP (filter / choice / status)
 * ========================================================================= */
export interface ChipProps {
  label?: string;
  children?: React.ReactNode;
  variant?: 'filter' | 'choice' | 'status';
  selected?: boolean;
  tone?: 'teal' | 'mint' | 'success' | 'amber' | 'danger' | 'coral';
  onClick?: () => void;
  icon?: React.ReactNode;
  className?: string;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  children,
  variant = 'filter',
  selected = false,
  tone = 'teal',
  onClick,
  icon,
  className = '',
}) => {
  const display = label ?? children;
  if (variant === 'status') {
    const toneMap: Record<string, string> = {
      teal: 'bg-[#EAF7F4] text-[#0B3C49] border-[#DCE8EA]',
      mint: 'bg-[#D6F3EA] text-[#0B3C49] border-[#7EE0C3]/60',
      success: 'bg-[#1E9E6A]/12 text-[#1E9E6A] border-[#1E9E6A]/25',
      amber: 'bg-[#F4A62A]/18 text-[#0B2B33] border-[#F4A62A]/35',
      danger: 'bg-[#D64545]/12 text-[#D64545] border-[#D64545]/25',
      coral: 'bg-[#E8503A]/12 text-[#E8503A] border-[#E8503A]/25',
    };
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[12px] font-semibold ${toneMap[tone]} ${className}`}
      >
        {icon}
        <span>{display}</span>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-[40px] px-4 rounded-full border text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all duration-120 active:scale-[0.97] cursor-pointer ${
        selected
          ? variant === 'choice'
            ? 'bg-[#D6F3EA] text-[#0B3C49] border-[#0F5C6B]'
            : 'bg-[#0F5C6B] text-white border-[#0F5C6B]'
          : 'bg-white text-[#0B2B33] border-[#DCE8EA] hover:border-[#138A94]'
      } ${className}`}
    >
      {icon}
      <span>{display}</span>
    </button>
  );
};

/* =========================================================================
 * 3. BADGE
 * ========================================================================= */
export interface BadgeProps {
  label?: string;
  children?: React.ReactNode;
  tone?: 'mint' | 'amber' | 'coral' | 'success' | 'danger' | 'neutral' | 'teal';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  children,
  tone = 'mint',
  className = '',
}) => {
  // Never white text on mint or amber per Design System §2
  const tones: Record<NonNullable<BadgeProps['tone']>, string> = {
    mint: 'bg-[#D6F3EA] text-[#167950]',
    teal: 'bg-[#EAF7F4] text-[#0F5C6B] border border-[#DCE8EA]',
    amber: 'bg-[#F4A62A] text-[#0B2B33]',
    coral: 'bg-[#E8503A] text-white',
    success: 'bg-[#1E9E6A] text-white',
    danger: 'bg-[#D64545] text-white',
    neutral: 'bg-[#F3F9F9] text-[#5B7480] border border-[#DCE8EA]',
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-[0.04em] ${tones[tone]} ${className}`}
    >
      {label ?? children}
    </span>
  );
};

/* =========================================================================
 * 4. AVATAR
 * ========================================================================= */
export interface AvatarProps {
  name: string;
  src?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  src,
  size = 'md',
  className = '',
}) => {
  const sizes = {
    sm: 'w-9 h-9 text-[12px]',
    md: 'w-11 h-11 text-[14px]',
    lg: 'w-14 h-14 text-[18px]',
  };
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('') || 'S';

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizes[size]} rounded-full object-cover border border-[#DCE8EA] shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${sizes[size]} rounded-full bg-[#0F5C6B] text-white font-bold flex items-center justify-center shrink-0 ${className}`}
    >
      {initials}
    </div>
  );
};

/* =========================================================================
 * 5. RATING
 * ========================================================================= */
export interface RatingProps {
  average?: number;
  count: number;
  minForAverage?: number;
  newLabel?: string;
  className?: string;
}

export const Rating: React.FC<RatingProps> = ({
  average,
  count,
  minForAverage = SROTAS_CONFIG.decisions.D14_reviews.minForAverage,
  newLabel = 'New on Srotas',
  className = '',
}) => {
  const showAverage = count >= minForAverage && typeof average === 'number';
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EAF7F4] text-[#0B3C49] text-[12px] font-semibold tabular-nums ${className}`}
    >
      <Star className="w-3.5 h-3.5 text-[#F4A62A] fill-[#F4A62A]" />
      {showAverage ? (
        <span>
          {average.toFixed(1)}/5 ({count})
        </span>
      ) : (
        <span>{newLabel}</span>
      )}
    </span>
  );
};

/* =========================================================================
 * 6. PRICE BLOCK (20/800 teal-900, 12/500 slate strike-through MRP, ₹ always)
 * ========================================================================= */
export interface PriceBlockProps {
  price: number;
  mrp?: number;
  suffix?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const PriceBlock: React.FC<PriceBlockProps> = ({
  price,
  mrp,
  suffix,
  size = 'md',
  className = '',
}) => {
  const priceClass =
    size === 'lg'
      ? 'text-[24px] font-bold leading-[28px]'
      : size === 'sm'
      ? 'text-[16px] font-bold leading-[20px]'
      : 'text-[20px] font-bold leading-[24px]';

  return (
    <div className={`inline-flex items-baseline gap-1.5 tabular-nums ${className}`}>
      <span className={`${priceClass} text-[#0B3C49] font-heading`}>
        {formatPrice(price)}
      </span>
      {mrp && mrp > price && (
        <span className="text-[12px] font-medium text-[#5B7480] line-through">
          {formatPrice(mrp)}
        </span>
      )}
      {suffix && (
        <span className="text-[12px] font-medium text-[#5B7480]">{suffix}</span>
      )}
    </div>
  );
};

/* =========================================================================
 * 7. SECTION HEADER (title, optional accentWord, subtitle, "See all")
 * ========================================================================= */
export interface SectionHeaderProps {
  title: string;
  accentWord?: string;
  accentTone?: 'amber' | 'coral';
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  accentWord,
  accentTone = 'amber',
  subtitle,
  actionLabel,
  onAction,
  className = '',
}) => {
  const renderTitle = () => {
    if (!accentWord || !title.includes(accentWord)) {
      return title;
    }
    const idx = title.indexOf(accentWord);
    const before = title.slice(0, idx);
    const after = title.slice(idx + accentWord.length);
    const accentColor = accentTone === 'coral' ? 'text-[#E8503A]' : 'text-[#F4A62A]';
    return (
      <>
        {before}
        <span className={accentColor}>{accentWord}</span>
        {after}
      </>
    );
  };

  return (
    <div className={`flex items-center justify-between gap-3 ${className}`}>
      <div className="min-w-0">
        <h2 className="text-[20px] font-semibold text-[#0B2B33] leading-[26px] font-heading">
          {renderTitle()}
        </h2>
        {subtitle && (
          <p className="text-[13px] font-medium text-[#5B7480] leading-[18px] mt-0.5 truncate">
            {subtitle}
          </p>
        )}
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="min-h-[44px] px-2 inline-flex items-center gap-0.5 text-[13px] font-semibold text-[#0F5C6B] shrink-0 cursor-pointer"
        >
          <span>{actionLabel}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

/* =========================================================================
 * 8. OFFER STRIP (mint-50 with teal-900 text — never white text on mint)
 * ========================================================================= */
export interface OfferStripProps {
  text: string;
  icon?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const OfferStrip: React.FC<OfferStripProps> = ({
  text,
  icon,
  actionLabel,
  onAction,
  className = '',
}) => (
  <div
    className={`rounded-[14px] bg-[#EAF7F4] border border-[#7EE0C3]/40 px-3.5 py-2.5 flex items-center justify-between gap-2 text-[#0B3C49] ${className}`}
  >
    <div className="flex items-center gap-2 min-w-0">
      <span className="text-[#0F5C6B] shrink-0">
        {icon || <Sparkles className="w-4 h-4" />}
      </span>
      <span className="text-[12.5px] font-semibold leading-[18px]">{text}</span>
    </div>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="text-[12px] font-bold text-[#0F5C6B] underline shrink-0 cursor-pointer"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

/* =========================================================================
 * 9. BANNER (info / success / warning)
 * ========================================================================= */
export interface BannerProps {
  variant?: 'info' | 'success' | 'warning';
  title?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const Banner: React.FC<BannerProps> = ({
  variant = 'info',
  title,
  message,
  actionLabel,
  onAction,
  className = '',
}) => {
  const styles: Record<NonNullable<BannerProps['variant']>, string> = {
    info: 'bg-[#EAF7F4] border-[#138A94]/25 text-[#0B3C49]',
    success: 'bg-[#D6F3EA] border-[#1E9E6A]/30 text-[#0B3C49]',
    warning: 'bg-[#F4A62A]/16 border-[#F4A62A]/40 text-[#0B2B33]',
  };
  return (
    <div
      className={`rounded-[18px] border p-3.5 flex items-start justify-between gap-3 ${styles[variant]} ${className}`}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <Info className="w-4 h-4 mt-0.5 shrink-0" />
        <div className="min-w-0">
          {title && <div className="text-[13px] font-bold leading-[18px]">{title}</div>}
          <p className="text-[12.5px] font-medium leading-[18px]">{message}</p>
        </div>
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="text-[12px] font-bold underline shrink-0 cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

/* =========================================================================
 * 10. LIST ROW (title, subtitle, chevron, badge)
 * ========================================================================= */
export interface ListRowProps {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  badge?: string;
  trailing?: React.ReactNode;
  showChevron?: boolean;
  onClick?: () => void;
  className?: string;
}

export const ListRow: React.FC<ListRowProps> = ({
  icon,
  title,
  subtitle,
  badge,
  trailing,
  showChevron = true,
  onClick,
  className = '',
}) => {
  const Comp = onClick ? 'button' : 'div';
  return (
    <Comp
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full min-h-[56px] px-3.5 py-3 rounded-[18px] bg-white border border-[#DCE8EA] flex items-center justify-between gap-3 text-left transition-all ${
        onClick ? 'hover:bg-[#EAF7F4]/50 active:scale-[0.99] cursor-pointer' : ''
      } ${className}`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {icon && (
          <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
            {icon}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[14px] font-semibold text-[#0B2B33] leading-snug break-normal [overflow-wrap:break-word]">
              {title}
            </span>
            {badge && <Badge label={badge} tone="mint" />}
          </div>
          {subtitle && (
            <p className="text-[12px] font-medium text-[#5B7480] leading-snug break-normal [overflow-wrap:break-word] mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {trailing}
        {showChevron && onClick && (
          <ChevronRight className="w-4 h-4 text-[#5B7480]" />
        )}
      </div>
    </Comp>
  );
};

/* =========================================================================
 * 11. TABS (segmented)
 * ========================================================================= */
export interface TabsProps<T extends string> {
  items: Array<{ id: T; label: string; count?: number }>;
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  className = '',
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      className={`p-1 rounded-full bg-[#EAF7F4] border border-[#DCE8EA] flex items-center gap-1 overflow-x-auto no-scrollbar ${className}`}
    >
      {items.map((item) => {
        const isActive = item.id === value;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={`min-h-[38px] px-3.5 rounded-full text-[12.5px] font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center justify-center gap-1.5 flex-1 ${
              isActive
                ? 'bg-[#0F5C6B] text-white shadow-[var(--shadow-e1)]'
                : 'text-[#5B7480] hover:text-[#0B3C49]'
            }`}
          >
            <span>{item.label}</span>
            {typeof item.count === 'number' && (
              <span
                className={`text-[11px] tabular-nums ${
                  isActive ? 'text-[#D6F3EA]' : 'text-[#5B7480]'
                }`}
              >
                ({item.count})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* =========================================================================
 * 12. ACCORDION
 * ========================================================================= */
export interface AccordionItemData {
  id?: string;
  title: string;
  subtitle?: string;
  content: React.ReactNode;
  defaultOpen?: boolean;
}

export interface AccordionProps {
  title?: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children?: React.ReactNode;
  items?: AccordionItemData[];
  className?: string;
}

const SingleAccordion: React.FC<{
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, defaultOpen = false, children, className = '' }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={`bg-white rounded-[18px] border border-[#DCE8EA] overflow-hidden ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
      >
        <div className="min-w-0">
          <div className="text-[14px] font-semibold text-[#0B2B33]">{title}</div>
          {subtitle && (
            <div className="text-[12px] font-medium text-[#5B7480] mt-0.5">{subtitle}</div>
          )}
        </div>
        {open ? (
          <ChevronUp className="w-4 h-4 text-[#0F5C6B] shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-[#5B7480] shrink-0" />
        )}
      </button>
      {open && <div className="px-4 pb-4 pt-1 border-t border-[#DCE8EA]/60">{children}</div>}
    </div>
  );
};

export const Accordion: React.FC<AccordionProps> = ({
  title = '',
  subtitle,
  defaultOpen = false,
  children,
  items,
  className = '',
}) => {
  if (items && items.length > 0) {
    return (
      <div className={`flex flex-col gap-2.5 ${className}`}>
        {items.map((item, idx) => (
          <SingleAccordion
            key={item.id || idx}
            title={item.title}
            subtitle={item.subtitle}
            defaultOpen={item.defaultOpen}
          >
            {item.content}
          </SingleAccordion>
        ))}
      </div>
    );
  }
  return (
    <SingleAccordion
      title={title}
      subtitle={subtitle}
      defaultOpen={defaultOpen}
      className={className}
    >
      {children}
    </SingleAccordion>
  );
};

/* =========================================================================
 * 13. FORM FIELD (label, helper, error)
 * ========================================================================= */
export interface FormFieldProps {
  label: string;
  helper?: string;
  error?: string;
  required?: boolean;
  children?: React.ReactNode;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
  maxLength?: number;
  disabled?: boolean;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  helper,
  error,
  required,
  children,
  value,
  onChange,
  placeholder,
  type = 'text',
  inputMode,
  maxLength,
  disabled,
  className = '',
}) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    <label className="text-[12.5px] font-semibold text-[#0B2B33]">
      {label}
      {required && <span className="text-[#D64545] ml-0.5">*</span>}
    </label>
    {children ?? (
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        inputMode={inputMode}
        maxLength={maxLength}
        disabled={disabled}
        className={`w-full min-h-[46px] rounded-[14px] border bg-white px-3.5 text-[14px] text-[#0B2B33] placeholder:text-[#5B7480]/70 focus:outline-none ${
          error
            ? 'border-[#D64545] focus:border-[#D64545]'
            : 'border-[#DCE8EA] focus:border-[#0F5C6B]'
        }`}
      />
    )}
    {error ? (
      <p className="text-[12px] font-medium text-[#D64545]">{error}</p>
    ) : helper ? (
      <p className="text-[12px] font-medium text-[#5B7480]">{helper}</p>
    ) : null}
  </div>
);

/* =========================================================================
 * 14. STEPPER & STEP LIST
 * ========================================================================= */
export interface StepperProps {
  currentStep: number;
  totalSteps: number;
  labels?: string[];
  className?: string;
}

export const Stepper: React.FC<StepperProps> = ({
  currentStep,
  totalSteps,
  labels,
  className = '',
}) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    <div className="flex items-center gap-1.5">
      {Array.from({ length: totalSteps }).map((_, idx) => {
        const active = idx < currentStep;
        return (
          <div
            key={idx}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              active ? 'bg-[#0F5C6B]' : 'bg-[#DCE8EA]'
            }`}
          />
        );
      })}
    </div>
    <div className="flex items-center justify-between text-[11px] font-semibold text-[#5B7480] tabular-nums">
      <span>
        Step {currentStep} of {totalSteps}
      </span>
      {labels?.[currentStep - 1] && <span>{labels[currentStep - 1]}</span>}
    </div>
  </div>
);

export interface StepListProps {
  steps: Array<{ title: string; subtitle?: string }>;
  className?: string;
}

export const StepList: React.FC<StepListProps> = ({ steps, className = '' }) => (
  <div className={`flex flex-col gap-3 ${className}`}>
    {steps.map((step, idx) => (
      <div key={idx} className="flex items-start gap-3">
        <div className="w-7 h-7 rounded-full bg-[#EAF7F4] text-[#0B3C49] border border-[#7EE0C3]/60 text-[12px] font-bold flex items-center justify-center shrink-0 tabular-nums">
          {idx + 1}
        </div>
        <div className="min-w-0 flex-1 pt-0.5">
          <div className="text-[14px] font-semibold text-[#0B2B33]">{step.title}</div>
          {step.subtitle && (
            <p className="text-[12px] font-medium text-[#5B7480] mt-0.5">{step.subtitle}</p>
          )}
        </div>
      </div>
    ))}
  </div>
);

/* =========================================================================
 * 15. TIMELINE
 * ========================================================================= */
export interface TimelineProps {
  steps: Array<{ label: string; time?: string; completed?: boolean; active?: boolean }>;
  className?: string;
}

export const Timeline: React.FC<TimelineProps> = ({ steps, className = '' }) => (
  <div className={`flex flex-col ${className}`}>
    {steps.map((step, idx) => {
      const isLast = idx === steps.length - 1;
      return (
        <div key={idx} className="flex gap-3">
          <div className="flex flex-col items-center">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                step.completed
                  ? 'bg-[#1E9E6A] text-white'
                  : step.active
                  ? 'bg-[#0F5C6B] text-white ring-4 ring-[#D6F3EA]'
                  : 'bg-[#F3F9F9] border border-[#DCE8EA] text-[#5B7480]'
              }`}
            >
              {step.completed ? <Check className="w-3.5 h-3.5" /> : <span className="w-2 h-2 rounded-full bg-current" />}
            </div>
            {!isLast && (
              <div
                className={`w-0.5 flex-1 min-h-[24px] my-1 ${
                  step.completed ? 'bg-[#1E9E6A]' : 'bg-[#DCE8EA]'
                }`}
              />
            )}
          </div>
          <div className="pb-4 min-w-0 flex-1">
            <div className="text-[13.5px] font-semibold text-[#0B2B33]">{step.label}</div>
            {step.time && (
              <div className="text-[11.5px] font-medium text-[#5B7480] mt-0.5 tabular-nums">
                {step.time}
              </div>
            )}
          </div>
        </div>
      );
    })}
  </div>
);

/* =========================================================================
 * 16. MEMBER CHIP
 * ========================================================================= */
export interface MemberChipProps {
  name: string;
  relation?: string;
  selected?: boolean;
  disabled?: boolean;
  disabledReason?: string;
  onClick?: () => void;
  className?: string;
}

export const MemberChip: React.FC<MemberChipProps> = ({
  name,
  relation,
  selected = false,
  disabled = false,
  disabledReason,
  onClick,
  className = '',
}) => (
  <button
    type="button"
    disabled={disabled}
    onClick={disabled ? undefined : onClick}
    className={`min-h-[44px] px-3.5 py-2 border inline-flex items-center gap-2.5 transition-all shrink-0 text-left ${
      disabled ? 'rounded-[16px] w-full' : 'rounded-full active:scale-[0.97] cursor-pointer'
    } ${
      disabled
        ? 'bg-[#F5F8F8] border-[#DCE8EA] text-[#5B7480] opacity-75 cursor-not-allowed'
        : selected
        ? 'bg-[#D6F3EA] border-[#0F5C6B] text-[#0B3C49]'
        : 'bg-white border-[#DCE8EA] text-[#0B2B33]'
    } ${className}`}
  >
    <Avatar name={name} size="sm" className="!w-7 !h-7 !text-[11px] shrink-0" />
    <div className="text-left min-w-0 flex-1">
      <div className="text-[12.5px] font-semibold leading-tight">{name}</div>
      {relation && (
        <div className="text-[10.5px] font-medium text-[#5B7480] leading-tight">
          {relation}
        </div>
      )}
      {disabled && disabledReason && (
        <div className="text-[11px] font-medium text-[#B45309] leading-snug mt-0.5">
          {disabledReason}
        </div>
      )}
    </div>
  </button>
);

/* =========================================================================
 * 17. ADVISOR BANNER
 * ========================================================================= */
export interface AdvisorBannerProps {
  title?: string;
  subtitle?: string;
  hours?: string;
  callLabel?: string;
  callbackLabel?: string;
  onCall?: () => void;
  onCallback?: () => void;
  className?: string;
}

export const AdvisorBanner: React.FC<AdvisorBannerProps> = ({
  title = 'Not sure what to book?',
  subtitle = 'Talk to a health advisor. 7 AM to 10 PM.',
  hours = SROTAS_CONFIG.decisions.D12_advisorHours.label,
  callLabel = 'Call now',
  callbackLabel = 'Request a call',
  onCall,
  onCallback,
  className = '',
}) => (
  <div
    className={`relative overflow-hidden rounded-[18px] p-4 text-white shadow-[var(--shadow-e2)] ${className}`}
    style={{ background: 'var(--gradient-header)' }}
  >
    <StreamLines />
    <div className="relative z-10 flex items-center justify-between gap-3">
      <div className="min-w-0 flex-1">
        <span className="inline-block px-2 py-0.5 rounded-full bg-[#D6F3EA] text-[#0B3C49] text-[10.5px] font-bold mb-1.5">
          {hours}
        </span>
        <h3 className="text-[15px] font-bold leading-[20px] font-heading">{title}</h3>
        <p className="text-[12px] text-white/85 mt-0.5 leading-[17px]">{subtitle}</p>
      </div>
      <div className="flex flex-col gap-2 shrink-0">
        {onCall && (
          <button
            type="button"
            onClick={onCall}
            className="min-h-[40px] px-3.5 rounded-[14px] bg-[#E8503A] hover:bg-[#d3422c] text-white text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>{callLabel}</span>
          </button>
        )}
        {onCallback && (
          <button
            type="button"
            onClick={onCallback}
            className="min-h-[36px] px-3 rounded-[14px] bg-white/15 hover:bg-white/25 text-white text-[12px] font-semibold cursor-pointer"
          >
            {callbackLabel}
          </button>
        )}
      </div>
    </div>
  </div>
);

/* =========================================================================
 * 18. BOTTOM ACTION BAR (sticky price + CTA)
 * ========================================================================= */
export interface BottomActionBarProps {
  price?: number;
  mrp?: number;
  caption?: string;
  ctaLabel: string;
  onCtaClick: () => void;
  disabled?: boolean;
  withBottomNavOffset?: boolean;
  className?: string;
}

export const BottomActionBar: React.FC<BottomActionBarProps> = ({
  price,
  mrp,
  caption,
  ctaLabel,
  onCtaClick,
  disabled = false,
  withBottomNavOffset = false,
  className = '',
}) => (
  <div
    className={`fixed left-0 right-0 z-35 flex justify-center pointer-events-none ${
      withBottomNavOffset
        ? 'bottom-[calc(88px+env(safe-area-inset-bottom,0px))]'
        : 'bottom-0'
    }`}
  >
    <div
      className={`pointer-events-auto w-full max-w-[480px] bg-white/95 backdrop-blur-md border-t border-[#DCE8EA] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] shadow-[var(--shadow-e2)] flex items-center justify-between gap-4 ${className}`}
    >
      {typeof price === 'number' && (
        <div className="flex flex-col min-w-0">
          <PriceBlock price={price} mrp={mrp} size="md" />
          {caption && (
            <span className="text-[11.5px] font-medium text-[#5B7480] leading-snug">
              {caption}
            </span>
          )}
        </div>
      )}
      <Button
        variant="primary"
        onClick={onCtaClick}
        disabled={disabled}
        fullWidth={typeof price !== 'number'}
        className={typeof price === 'number' ? 'px-6 shrink-0' : ''}
      >
        {ctaLabel}
      </Button>
    </div>
  </div>
);

/* =========================================================================
 * 19. SEARCH BAR
 * ========================================================================= */
export interface SearchBarProps {
  value?: string;
  onChange?: (val: string) => void;
  onClick?: () => void;
  onCameraClick?: () => void;
  onVoiceClick?: () => void;
  placeholder?: string;
  readOnly?: boolean;
  className?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value = '',
  onChange,
  onClick,
  onCameraClick,
  onVoiceClick,
  placeholder = 'Search tests, packages, concerns...',
  readOnly = false,
  className = '',
}) => (
  <div
    onClick={readOnly ? onClick : undefined}
    role={readOnly ? 'button' : undefined}
    tabIndex={readOnly ? 0 : undefined}
    className={`w-full min-h-[46px] rounded-[14px] bg-white border border-[#DCE8EA] px-3.5 flex items-center gap-2 shadow-[var(--shadow-e1)] ${
      readOnly ? 'cursor-pointer' : ''
    } ${className}`}
  >
    <Search className="w-4 h-4 text-[#0F5C6B] shrink-0" />
    {readOnly ? (
      <span className="flex-1 text-[13.5px] font-medium text-[#5B7480] leading-snug">
        {placeholder}
      </span>
    ) : (
      <input
        type="text"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        className="flex-1 min-w-0 text-[13.5px] leading-none text-[#0B2B33] placeholder:text-[#5B7480] bg-transparent focus:outline-none"
      />
    )}
    {onCameraClick && (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onCameraClick();
        }}
        aria-label="Scan prescription"
        className="w-9 h-9 rounded-xl bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0 cursor-pointer"
      >
        <Camera className="w-4 h-4" />
      </button>
    )}
    {onVoiceClick && (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onVoiceClick();
        }}
        aria-label="Voice search"
        className="w-9 h-9 rounded-xl bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0 cursor-pointer"
      >
        <Mic className="w-4 h-4" />
      </button>
    )}
  </div>
);

/* =========================================================================
 * 20. HEADER (4 variants: home, landing, plain, large)
 * ========================================================================= */
export interface HeaderProps {
  variant?: 'home' | 'landing' | 'plain' | 'large';
  title: string;
  subtitle?: string;
  onBack?: () => void;
  locationLabel?: string;
  onLocationClick?: () => void;
  walletAmount?: number;
  onWalletClick?: () => void;
  cartCount?: number;
  onCartClick?: () => void;
  hasUnreadNotifications?: boolean;
  onNotificationsClick?: () => void;
  onShareClick?: () => void;
  searchPlaceholder?: string;
  onSearchClick?: () => void;
  onCameraClick?: () => void;
  rightAction?: React.ReactNode;
  showLabDotGrid?: boolean;
  className?: string;
}

export const Header: React.FC<HeaderProps> = ({
  variant = 'plain',
  title,
  subtitle,
  onBack,
  locationLabel,
  onLocationClick,
  walletAmount,
  onWalletClick,
  cartCount = 0,
  onCartClick,
  hasUnreadNotifications = false,
  onNotificationsClick,
  onShareClick,
  searchPlaceholder,
  onSearchClick,
  onCameraClick,
  rightAction,
  showLabDotGrid = false,
  className = '',
}) => {
  const shouldReduceMotion = useReducedMotion();
  if (variant === 'plain') {
    return (
      <header
        className={`sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-[#DCE8EA] px-4 py-3 flex items-center justify-between gap-2 ${className}`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              className="w-11 h-11 rounded-full bg-[#F3F9F9] hover:bg-[#EAF7F4] text-[#0B2B33] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="text-[18px] font-bold text-[#0B2B33] font-heading leading-snug break-normal [overflow-wrap:break-word]">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[12px] font-medium text-[#5B7480] leading-snug break-normal [overflow-wrap:break-word]">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {onShareClick && (
            <button
              type="button"
              onClick={onShareClick}
              aria-label="Share"
              className="w-11 h-11 rounded-full hover:bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center cursor-pointer"
            >
              <Share2 className="w-5 h-5" />
            </button>
          )}
          {onCartClick && (
            <button
              type="button"
              onClick={onCartClick}
              aria-label="Cart"
              className="relative w-11 h-11 rounded-full hover:bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={shouldReduceMotion ? false : { scale: 1.28 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.2 }}
                  className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E8503A] text-white text-[10px] font-bold flex items-center justify-center tabular-nums"
                >
                  {cartCount}
                </motion.span>
              )}
            </button>
          )}
          {rightAction}
        </div>
      </header>
    );
  }

  if (variant === 'large') {
    return (
      <header
        className={`relative overflow-hidden w-full px-4 pt-4 pb-5 text-white ${className}`}
        style={{ background: 'var(--gradient-header)' }}
      >
        <StreamLines />
        {showLabDotGrid && <DotGridOverlay />}
        <div className="relative z-10 flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label="Back"
                className="w-11 h-11 -ml-1.5 mb-1 rounded-full bg-white/12 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5 text-white" />
              </button>
            )}
            <h1 className="text-[22px] font-bold leading-[28px] font-heading">{title}</h1>
            {subtitle && (
              <p className="text-[13px] text-white/85 mt-1 leading-[19px]">{subtitle}</p>
            )}
          </div>
          {rightAction && <div className="shrink-0">{rightAction}</div>}
        </div>
      </header>
    );
  }

  // 'home' or 'landing' gradient header
  return (
    <header
      className={`sticky top-0 z-30 relative overflow-hidden w-full px-4 pt-3 pb-3.5 text-white shadow-[var(--shadow-e2)] ${className}`}
      style={{ background: 'var(--gradient-header)' }}
    >
      <StreamLines />
      {showLabDotGrid && <DotGridOverlay />}
      <div className="relative z-10 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {variant === 'landing' && onBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label="Back"
                className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5 text-white" />
              </button>
            )}
            <div className="min-w-0 flex-1">
              <h1 className="text-[17px] font-bold font-heading leading-tight break-normal [overflow-wrap:break-word]">
                {title}
              </h1>
              {locationLabel && onLocationClick && (
                <button
                  type="button"
                  onClick={onLocationClick}
                  className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#D6F3EA] cursor-pointer text-left"
                >
                  <MapPin className="w-3 h-3 text-[#7EE0C3] shrink-0" />
                  <span className="leading-snug">{locationLabel}</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {typeof walletAmount === 'number' && onWalletClick && (
              <button
                type="button"
                onClick={onWalletClick}
                aria-label="Wallet"
                className="min-h-[40px] px-2.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 flex items-center gap-1.5 text-[12px] font-bold tabular-nums cursor-pointer"
              >
                <Wallet className="w-3.5 h-3.5 text-[#7EE0C3]" />
                <span>{formatPrice(walletAmount)}</span>
              </button>
            )}
            {onNotificationsClick && (
              <button
                type="button"
                onClick={onNotificationsClick}
                aria-label="Notifications"
                className="relative w-11 h-11 rounded-full bg-white/12 hover:bg-white/22 flex items-center justify-center cursor-pointer"
              >
                <Bell className="w-5 h-5 text-white" />
                {hasUnreadNotifications && (
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#E8503A] ring-2 ring-[#072F3A]" />
                )}
              </button>
            )}
            {onCartClick && (
              <button
                type="button"
                onClick={onCartClick}
                aria-label="Cart"
                className="relative w-11 h-11 rounded-full bg-white/12 hover:bg-white/22 flex items-center justify-center cursor-pointer"
              >
                <ShoppingBag className="w-5 h-5 text-white" />
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={shouldReduceMotion ? false : { scale: 1.28 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E8503A] text-white text-[10px] font-bold flex items-center justify-center tabular-nums"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </button>
            )}
          </div>
        </div>

        {onSearchClick && (
          <SearchBar
            readOnly
            placeholder={searchPlaceholder}
            onClick={onSearchClick}
            onCameraClick={onCameraClick}
          />
        )}
      </div>
    </header>
  );
};

/* =========================================================================
 * 21. FREE COLLECTION NOTICE (Same line, same size, same colour + Terms apply)
 * ========================================================================= */
export interface FreeCollectionNoticeProps {
  language?: string;
  onTermsClick?: () => void;
  tone?: 'dark' | 'light' | 'inherit';
  className?: string;
  termsClassName?: string;
}

export const FreeCollectionNotice: React.FC<FreeCollectionNoticeProps> = ({
  language = 'en',
  onTermsClick,
  tone = 'inherit',
  className = '',
  termsClassName = '',
}) => {
  const threshold =
    srotasServices.admin.getSettings().freeCollectionThreshold ??
    SROTAS_CONFIG.decisions.freeCollection.minOrderAmount;
  const isHi = language === 'hi';
  const textToneClass =
    tone === 'light'
      ? 'text-white'
      : tone === 'dark'
      ? 'text-[#0B2B33]'
      : '';
  const linkToneClass =
    tone === 'light'
      ? 'text-white/90 hover:text-white'
      : tone === 'dark'
      ? 'text-[#0F5C6B] hover:text-[#0B3C49]'
      : 'opacity-85 hover:opacity-100';

  const handleTerms = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onTermsClick) {
      onTermsClick();
    } else if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('srotas:open-terms'));
    }
  };

  return (
    <span className={`inline leading-snug ${textToneClass} ${className}`}>
      <span>
        {isHi
          ? `Rs ${threshold}+ पर मुफ्त होम कलेक्शन*` // needs translator review
          : `Free home collection on Rs ${threshold}+*`}
      </span>
      {onTermsClick && (
        <>
          {' '}
          <button
            type="button"
            onClick={handleTerms}
            className={`inline text-[11px] font-semibold underline underline-offset-2 cursor-pointer ${linkToneClass} ${termsClassName}`}
          >
            {isHi ? 'नियम लागू' : 'Terms apply'}
          </button>
        </>
      )}
    </span>
  );
};
