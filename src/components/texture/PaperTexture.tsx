import React from 'react';
import { getAssetUrl } from '../../assets/assetLoader';
import { useApp } from '../../state/AppContext';

export interface PaperTextureProps {
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  isDark?: boolean;
}

// Subtle paper fibre noise SVG
const PAPER_NOISE_SVG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='paperFibre'><feTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23paperFibre)' opacity='1'/></svg>";

/**
 * PaperTexture: A background wrapper giving a warm cream paper fibre feel:
 * base #FBF8F3, plus subtle noise at 3 percent. In dark mode #1E2740 with noise at 2 percent.
 * If the asset texture-paper exists, tiles it instead.
 */
export const PaperTexture: React.FC<PaperTextureProps> = ({
  children,
  className = '',
  style = {},
  isDark,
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

  const effectiveDark = isDark !== undefined ? isDark : appTheme === 'dark';
  const customAssetUrl = getAssetUrl('texture-paper');

  const baseBg = effectiveDark ? '#1E2740' : '#FBF8F3';
  const noiseOpacity = effectiveDark ? 0.02 : 0.03;

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        backgroundColor: baseBg,
        ...style,
      }}
    >
      {/* Noise or Tiled Paper Texture Layer */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none"
        style={{
          backgroundImage: customAssetUrl
            ? `url("${customAssetUrl}")`
            : `url("${PAPER_NOISE_SVG}")`,
          backgroundRepeat: 'repeat',
          opacity: customAssetUrl ? 1 : noiseOpacity,
          mixBlendMode: effectiveDark ? 'screen' : 'multiply',
          zIndex: 0,
        }}
      />

      {/* Content wrapper with relative positioning so text sits crisply above texture */}
      <div className="relative z-1">
        {children}
      </div>
    </div>
  );
};

export default PaperTexture;
