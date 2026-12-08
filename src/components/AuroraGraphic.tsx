import React, { useState } from 'react';
import {
  Heart,
  Droplet,
  Activity,
  Sun,
  Users,
  Baby,
  Thermometer,
  Stethoscope,
  ShieldCheck,
  Package,
  Clock,
  Navigation,
  FileText,
  AlertCircle,
  ShoppingBag,
  Search,
  CheckCircle2,
  Building2,
  Sparkles,
} from 'lucide-react';

export interface AuroraGraphicProps {
  name: string;
  className?: string;
  width?: number | string;
  height?: number | string;
  aspect?: string;
  label?: string;
  alt?: string;
  overlay?: boolean;
}

/**
 * Aurora Graphic Component
 * Strict compliance with Bible Section 8 and Part 1.d:
 * - Attempts to load pre-made PNG assets from /assets/[name].png
 * - Fixed width & height, lazy loading, rounded corners
 * - Soft gradient overlay when text sits on it
 * - Part 1.d: Missing images show a clean aurora-gradient tile with soft shimmer and NO text. Never show file names.
 */
export const AuroraGraphic: React.FC<AuroraGraphicProps> = ({
  name,
  className = '',
  width,
  height,
  aspect = 'aspect-square',
  label,
  alt,
  overlay = false,
}) => {
  const [imageError, setImageError] = useState(false);

  // Derive contextual visual motif for the placeholder based on Section 8 naming rules
  const renderMotif = () => {
    // 1. Doctor Avatars (doc-*)
    if (name.startsWith('doc-')) {
      return (
        <div className="w-10 h-10 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center shadow-xs border border-white/60">
          <Stethoscope className="w-5 h-5 text-[#0C6478]" />
        </div>
      );
    }

    // 2. Phlebotomist Collector (collector)
    if (name === 'collector') {
      return (
        <div className="w-10 h-10 rounded-full bg-white/85 backdrop-blur-md flex items-center justify-center shadow-xs border border-white/60">
          <ShieldCheck className="w-6 h-6 text-[#15919B]" />
        </div>
      );
    }

    // 3. Hero illustrations (hero-*)
    if (name.startsWith('hero-')) {
      if (name === 'hero-free-collection') {
        return (
          <div className="flex items-center gap-2 text-[#0C6478]">
            <Building2 className="w-6 h-6" />
            <Navigation className="w-6 h-6 text-[#15919B]" />
          </div>
        );
      }
      if (name === 'hero-understand-reports') {
        return <FileText className="w-8 h-8 text-[#0C6478]" />;
      }
      if (name === 'hero-clinic-visit') {
        return <Stethoscope className="w-8 h-8 text-[#0C6478]" />;
      }
      if (name === 'hero-dengue-season') {
        return <Thermometer className="w-8 h-8 text-[#E8A317]" />;
      }
    }

    // 4. Concern Tiles (cat-*)
    if (name === 'cat-heart') return <Heart className="w-6 h-6 text-[#FF8FA3]" />;
    if (name === 'cat-diabetes') return <Droplet className="w-6 h-6 text-[#B9A4FF]" />;
    if (name === 'cat-thyroid' || name === 'cat-liver' || name === 'cat-kidney') {
      return <Activity className="w-6 h-6 text-[#09D1C7]" />;
    }
    if (name === 'cat-vitamins') return <Sun className="w-6 h-6 text-[#46DFB1]" />;
    if (name === 'cat-women') return <Users className="w-6 h-6 text-[#FB7185]" />;
    if (name === 'cat-men') return <Users className="w-6 h-6 text-[#213A58]" />;
    if (name === 'cat-kids') return <Baby className="w-6 h-6 text-[#FBBF24]" />;
    if (name === 'cat-seniors') return <Users className="w-6 h-6 text-[#84CC16]" />;
    if (name === 'cat-fever') return <Thermometer className="w-6 h-6 text-[#F97316]" />;

    // 5. Packages (pkg-*)
    if (name.startsWith('pkg-')) {
      return <Package className="w-7 h-7 text-[#0C6478]" />;
    }

    // 6. Scenes (scene-*)
    if (name === 'scene-fasting-clock') return <Clock className="w-7 h-7 text-[#0C6478]" />;
    if (name === 'scene-sample-transit') return <Navigation className="w-7 h-7 text-[#15919B]" />;
    if (name === 'scene-lab-processing') return <Activity className="w-7 h-7 text-[#0C6478]" />;
    if (name === 'scene-report-ready') return <FileText className="w-7 h-7 text-[#1E9E6A]" />;
    if (name === 'scene-centre-pickup') return <Building2 className="w-7 h-7 text-[#0C6478]" />;

    // 7. Empty & Success States
    if (name === 'empty-cart') return <ShoppingBag className="w-7 h-7 text-[#5B7186]" />;
    if (name === 'empty-search') return <Search className="w-7 h-7 text-[#5B7186]" />;
    if (name === 'empty-orders' || name === 'empty-reports') return <FileText className="w-7 h-7 text-[#5B7186]" />;
    if (name === 'success-booked') return <CheckCircle2 className="w-8 h-8 text-[#1E9E6A]" />;
    if (name === 'error-offline') return <AlertCircle className="w-7 h-7 text-[#D9534F]" />;

    return <Sparkles className="w-6 h-6 text-[#0C6478]" />;
  };

  const styleDims: React.CSSProperties = {};
  if (width) styleDims.width = typeof width === 'number' ? `${width}px` : width;
  if (height) styleDims.height = typeof height === 'number' ? `${height}px` : height;

  return (
    <div
      style={styleDims}
      className={`relative overflow-hidden rounded-[24px] select-none ${aspect} ${className}`}
    >
      {/* 1. Try Loading Pre-made PNG */}
      {!imageError ? (
        <img
          src={`/assets/${name}.png`}
          alt={alt || label || ''}
          loading="lazy"
          className="w-full h-full object-cover object-center"
          onError={() => setImageError(true)}
        />
      ) : (
        /* 2. Soft 3D Aurora Shimmer Placeholder - Strictly Part 1.d: NO TEXT, NO FILE NAMES */
        <div
          className="w-full h-full flex items-center justify-center p-2 relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, rgba(128,238,152,0.32) 0%, rgba(70,223,177,0.38) 40%, rgba(9,209,199,0.32) 75%, rgba(21,145,155,0.38) 100%)',
            border: '1px solid rgba(70, 223, 177, 0.45)',
          }}
        >
          {/* Soft 3D Aurora Radial Glows */}
          <div className="absolute -top-1/3 -right-1/3 w-full h-full bg-[#80EE98]/35 rounded-full blur-xl pointer-events-none" />
          <div className="absolute -bottom-1/3 -left-1/3 w-full h-full bg-[#09D1C7]/30 rounded-full blur-xl pointer-events-none" />

          {/* Shimmer sweep animation overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_2.5s_infinite] pointer-events-none" />

          {/* Contextual Graphic Motif without any text */}
          <div className="relative z-10 drop-shadow-sm flex items-center justify-center">
            {renderMotif()}
          </div>
        </div>
      )}

      {/* 3. Soft gradient overlay when text sits on it (Bible Section 8) */}
      {overlay && (
        <div className="absolute inset-0 bg-gradient-to-t from-[#213A58]/85 via-[#0C6478]/30 to-transparent pointer-events-none" />
      )}
    </div>
  );
};

export default AuroraGraphic;
