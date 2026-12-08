import React, { useId } from 'react';

export interface LogoProps {
  variant?: 'mark' | 'lockup' | 'icon';
  size?: number;
  dark?: boolean;
  className?: string;
}

const S_CURVE_PATH =
  'M46 18C46 8 18 8 18 22C18 36 46 28 46 42C46 56 18 56 18 46';

export const Logo: React.FC<LogoProps> = ({
  variant = 'mark',
  size = 32,
  dark = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const markGradId = `srotas-mark-${uid}`;
  const iconBgGradId = `srotas-icon-bg-${uid}`;
  const iconStrokeGradId = `srotas-icon-stroke-${uid}`;

  if (variant === 'icon') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Srotas"
        role="img"
        className={`shrink-0 ${className}`}
      >
        <defs>
          <linearGradient
            id={iconBgGradId}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="64"
            y2="64"
          >
            <stop offset="0%" stopColor="#0C6478" />
            <stop offset="100%" stopColor="#213A58" />
          </linearGradient>
          <linearGradient
            id={iconStrokeGradId}
            gradientUnits="userSpaceOnUse"
            x1="14"
            y1="56"
            x2="50"
            y2="8"
          >
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#9FE9E2" />
          </linearGradient>
        </defs>
        <rect
          x="0"
          y="0"
          width="64"
          height="64"
          rx="14.08"
          ry="14.08"
          fill={`url(#${iconBgGradId})`}
        />
        <g transform="translate(32, 32) scale(0.62) translate(-32, -32)">
          <path
            d={S_CURVE_PATH}
            fill="none"
            stroke={`url(#${iconStrokeGradId})`}
            strokeWidth={7}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="46" cy="18" r="5.2" fill="#F2B84B" />
        </g>
      </svg>
    );
  }

  const markSvg = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden={variant === 'lockup' ? 'true' : undefined}
      aria-label={variant === 'mark' ? 'Srotas' : undefined}
      role={variant === 'mark' ? 'img' : undefined}
      className={variant === 'mark' ? `shrink-0 ${className}` : 'shrink-0'}
    >
      <defs>
        <linearGradient
          id={markGradId}
          gradientUnits="userSpaceOnUse"
          x1="14"
          y1="56"
          x2="50"
          y2="8"
        >
          <stop offset="0%" stopColor="#0C6478" />
          <stop offset="100%" stopColor="#09D1C7" />
        </linearGradient>
      </defs>
      <path
        d={S_CURVE_PATH}
        fill="none"
        stroke={`url(#${markGradId})`}
        strokeWidth={7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="46" cy="18" r="5.2" fill="#F2B84B" />
    </svg>
  );

  if (variant === 'mark') {
    return markSvg;
  }

  // Lockup: mark + "srotas" wordmark in Plus Jakarta Sans weight 700, -0.03em tracking
  const fontSize = Math.round(size * 0.9);
  const gap = Math.max(6, Math.round(size * 0.25));

  return (
    <span
      className={`inline-flex items-center select-none ${className}`}
      style={{ gap }}
      aria-label="Srotas"
    >
      {markSvg}
      <span
        style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontWeight: 700,
          letterSpacing: '-0.03em',
          fontSize: `${fontSize}px`,
          lineHeight: 0.92,
          color: dark ? '#FFFFFF' : '#213A58',
        }}
      >
        srotas
      </span>
    </span>
  );
};

export default Logo;
