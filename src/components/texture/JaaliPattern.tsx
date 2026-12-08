import React from 'react';
import { getAssetUrl } from '../../assets/assetLoader';
import { useApp } from '../../state/AppContext';

export interface JaaliPatternProps {
  opacity?: number;
  color?: string;
  fadeEdges?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Creates an SVG data URI for a seamless 64px classic Indian jaali lattice
 * (repeating eight-point star and diamond grid with 1px lines).
 */
function createJaaliSvgUri(color: string): string {
  const encodedColor = encodeURIComponent(color);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'>
    <g fill='none' stroke='${encodedColor}' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'>
      <!-- Outer/Connecting Diamonds & Stars -->
      <path d='M32 0 L64 32 L32 64 L0 32 Z'/>
      <path d='M0 0 L64 64'/>
      <path d='M64 0 L0 64'/>
      <!-- Corner Diamond Edges -->
      <path d='M16 0 L0 16'/>
      <path d='M48 0 L64 16'/>
      <path d='M0 48 L16 64'/>
      <path d='M64 48 L48 64'/>
      <!-- Inner Octagram Star Geometry -->
      <path d='M32 16 L48 32 L32 48 L16 32 Z'/>
      <path d='M24 24 L40 24 L40 40 L24 40 Z'/>
      <path d='M0 32 L16 32 M48 32 L64 32'/>
      <path d='M32 0 L32 16 M32 48 L32 64'/>
    </g>
  </svg>`;

  return `data:image/svg+xml;utf8,${svg.replace(/\n\s*/g, '')}`;
}

/**
 * JaaliPattern: A seamless SVG pattern of thin 1px interlocking lattice lines
 * (a classic Indian jaali geometry: repeating eight-point star and diamond grid),
 * single color (navy at 6 percent opacity in light mode, white at 6 percent in dark),
 * tile size 64px.
 * If the asset pattern-jaali exists, uses it instead.
 */
export const JaaliPattern: React.FC<JaaliPatternProps> = ({
  opacity,
  color,
  fadeEdges = false,
  className = '',
  style = {},
}) => {
  let appTheme: 'light' | 'dark' = 'light';
  try {
    const app = useApp();
    if (app && app.theme) {
      appTheme = app.theme === 'dark' ? 'dark' : 'light';
    }
  } catch {
    // If used outside AppProvider
  }

  const isDark = appTheme === 'dark';
  const resolvedColor = color || (isDark ? '#FFFFFF' : '#213A58');
  const resolvedOpacity = opacity !== undefined ? opacity : 0.06;

  const customAssetUrl = getAssetUrl('pattern-jaali');
  const bgImage = customAssetUrl ? `url("${customAssetUrl}")` : `url("${createJaaliSvgUri(resolvedColor)}")`;

  const maskStyle: React.CSSProperties = fadeEdges
    ? {
        WebkitMaskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 80%)',
        maskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 80%)',
      }
    : {};

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 pointer-events-none select-none ${className}`}
      style={{
        backgroundImage: bgImage,
        backgroundRepeat: 'repeat',
        backgroundSize: '64px 64px',
        opacity: resolvedOpacity,
        ...maskStyle,
        ...style,
      }}
    />
  );
};

export default JaaliPattern;
