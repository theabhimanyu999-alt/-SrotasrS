import React, { useState } from 'react';
import { AssetKey, ASSET_MANIFEST } from '../assets/manifest';
import { getAssetUrl } from '../assets/assetLoader';
import { useApp } from '../state/AppContext';

export interface AssetImageProps {
  name: AssetKey;
  size?: number | string;
  className?: string;
  priority?: boolean;
  rounded?: boolean | string;
  alt?: string;
}

const RATIO_CLASS_MAP: Record<string, string> = {
  '1:1': 'aspect-square',
  '4:5': 'aspect-[4/5]',
  '2:1': 'aspect-[2/1]',
  '16:9': 'aspect-[16/9]',
  '4:3': 'aspect-[4/3]',
  '9:19': 'aspect-[9/19]',
  '6:1': 'aspect-[6/1]',
};

export const AssetImage: React.FC<AssetImageProps> = ({
  name,
  size,
  className = '',
  priority = false,
  rounded = false,
  alt,
}) => {
  const { strings } = useApp();
  const [loaded, setLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const manifest = ASSET_MANIFEST[name] || ASSET_MANIFEST['brand-logo-mark'];
  const url = getAssetUrl(name);

  // Derived rounded class
  const roundedClass =
    typeof rounded === 'string'
      ? rounded
      : rounded === true
      ? 'rounded-2xl'
      : '';

  // Ratio class
  const ratioClass = RATIO_CLASS_MAP[manifest.ratio] || 'aspect-square';

  // Localized alt text
  const assetAltTexts = (strings as Record<string, unknown>).assets as Record<string, string> | undefined;
  const altText = alt || assetAltTexts?.[manifest.altKey] || manifest.key.replace(/-/g, ' ');

  // Compute inline style for explicit sizing
  const sizeStyle: React.CSSProperties = {};
  if (typeof size === 'number') {
    sizeStyle.width = `${size}px`;
    sizeStyle.height = 'auto';
  } else if (typeof size === 'string') {
    sizeStyle.width = size;
  }

  // Fallback gradient display (when image is missing or failed to load)
  // Per specification: Fallback gradient matching the category WITHOUT displaying any text or missing file name.
  if (!url || hasError) {
    return (
      <div
        className={`relative overflow-hidden shrink-0 ${ratioClass} ${roundedClass} ${className}`}
        style={{
          ...sizeStyle,
          background: manifest.fallbackGradient,
        }}
        role="img"
        aria-label={altText}
      >
        {/* Soft subtle radial overlay for depth, strictly zero text */}
        <div className="absolute inset-0 bg-white/10 opacity-30 mix-blend-overlay pointer-events-none" />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden shrink-0 ${ratioClass} ${roundedClass} ${className}`}
      style={sizeStyle}
    >
      {/* Soft shimmer skeleton while loading */}
      {!loaded && (
        <div
          className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 animate-pulse"
          style={{ background: manifest.fallbackGradient, opacity: 0.25 }}
        />
      )}

      {/* Actual Image with 200ms fade-in */}
      <img
        src={url}
        alt={altText}
        width={manifest.width}
        height={manifest.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={() => setLoaded(true)}
        onError={() => setHasError(true)}
        style={{
          objectPosition: manifest.objectPosition,
          aspectRatio: manifest.ratio.replace(':', '/'),
        }}
        className={`w-full h-full object-cover transition-opacity duration-200 ease-out ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};

export default AssetImage;
