import React from 'react';
import { getAssetUrl } from '../../assets/assetLoader';

export interface GrainLayerProps {
  opacity?: number;
  className?: string;
  style?: React.CSSProperties;
}

// Inline SVG feTurbulence noise (baseFrequency 0.8, 2 octaves) encoded for data URI
const NOISE_SVG_DATA_URI =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='grainNoise'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23grainNoise)'/></svg>";

/**
 * GrainLayer: An absolutely positioned overlay using an inline SVG feTurbulence noise
 * (baseFrequency 0.8, 2 octaves) as a data URI, mix-blend-mode overlay, pointer-events none.
 * If the asset key texture-grain exists (use getAssetUrl), uses that image tiled instead.
 */
export const GrainLayer: React.FC<GrainLayerProps> = ({
  opacity = 0.05,
  className = '',
  style = {},
}) => {
  const customAssetUrl = getAssetUrl('texture-grain');
  const bgImage = customAssetUrl ? `url("${customAssetUrl}")` : `url("${NOISE_SVG_DATA_URI}")`;

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 pointer-events-none select-none ${className}`}
      style={{
        backgroundImage: bgImage,
        backgroundRepeat: 'repeat',
        mixBlendMode: 'overlay',
        opacity,
        zIndex: 1,
        ...style,
      }}
    />
  );
};

export default GrainLayer;
