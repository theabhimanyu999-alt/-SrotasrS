import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Copy,
  Check,
  CheckCircle2,
  AlertCircle,
  Filter,
  Eye,
  ImageIcon,
} from 'lucide-react';
import { ASSET_MANIFEST, GROUP_LABELS, AssetGroup, GROUP_GRADIENTS } from '../../assets/manifest';
import { getAllAssetStatuses, AssetStatusInfo } from '../../assets/assetLoader';

interface AssetCheckScreenProps {
  onBack: () => void;
}

export const AssetCheckScreen: React.FC<AssetCheckScreenProps> = ({ onBack }) => {
  const [showOnlyMissing, setShowOnlyMissing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Load all asset statuses
  const allStatuses: AssetStatusInfo[] = useMemo(() => getAllAssetStatuses(), []);

  // Summary counts
  const totalCount = allStatuses.length;
  const foundCount = allStatuses.filter((a) => a.found).length;
  const missingCount = allStatuses.filter((a) => !a.found).length;

  // Filtered statuses
  const displayStatuses = useMemo(() => {
    if (!showOnlyMissing) return allStatuses;
    return allStatuses.filter((a) => !a.found);
  }, [allStatuses, showOnlyMissing]);

  // Grouped statuses by 12 groups
  const groupsOrder: AssetGroup[] = [
    'brand',
    'onboarding',
    'hero',
    'category',
    'trust',
    'step',
    'states',
    'package',
    'scene',
    'avatar',
    'specialty',
    'pattern',
  ];

  const grouped = useMemo(() => {
    const map = new Map<AssetGroup, AssetStatusInfo[]>();
    for (const g of groupsOrder) {
      map.set(g, []);
    }
    for (const item of displayStatuses) {
      const list = map.get(item.group) || [];
      list.push(item);
      map.set(item.group, list);
    }
    return map;
  }, [displayStatuses]);

  // Copy missing files list to clipboard
  const handleCopyMissingList = async () => {
    const missingFiles = allStatuses
      .filter((a) => !a.found)
      .map((a) => a.expectedFileName)
      .join('\n');

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(missingFiles);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = missingFiles;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="min-h-screen bg-[#F4FAFA] pb-24 text-[#213A58]">
      {/* Top Header */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#0C6478]/10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center hover:bg-[#0C6478] hover:text-white transition-colors"
            aria-label="Back to Profile"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-sm font-extrabold text-[#213A58] font-heading flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-[#0C6478]" />
              Asset Check Registry
            </h1>
            <p className="text-[10px] text-[#5B7186]">Srotas Image System Inspector</p>
          </div>
        </div>

        <button
          onClick={handleCopyMissingList}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-xs ${
            copied
              ? 'bg-[#1E9E6A] text-white'
              : 'bg-[#0C6478] text-white hover:bg-[#0C6478]/90'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Missing List</span>
            </>
          )}
        </button>
      </div>

      <div className="p-4 flex flex-col gap-4">
        {/* Metric Summary Card */}
        <div className="bg-white rounded-2xl p-4 border border-[#0C6478]/10 shadow-xs flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5B7186] uppercase tracking-wider">
              Asset System Overview
            </span>
            <span className="text-[11px] tabular-nums font-bold bg-[#EAF6F6] text-[#0C6478] px-2 py-0.5 rounded-full">
              63 Manifest Keys
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex flex-col items-center">
              <span className="text-[10px] text-[#5B7186] font-semibold">Total Assets</span>
              <span className="text-lg font-extrabold text-[#213A58]">{totalCount}</span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#1E9E6A]/5 border border-[#1E9E6A]/20 flex flex-col items-center">
              <span className="text-[10px] text-[#1E9E6A] font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Found
              </span>
              <span className="text-lg font-extrabold text-[#1E9E6A]">{foundCount}</span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#D9534F]/5 border border-[#D9534F]/20 flex flex-col items-center">
              <span className="text-[10px] text-[#D9534F] font-bold flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> Missing
              </span>
              <span className="text-lg font-extrabold text-[#D9534F]">{missingCount}</span>
            </div>
          </div>

          {/* Controls: Show only missing toggle */}
          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
            <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-medium text-[#213A58]">
              <input
                type="checkbox"
                checked={showOnlyMissing}
                onChange={(e) => setShowOnlyMissing(e.target.checked)}
                className="w-4 h-4 rounded text-[#0C6478] focus:ring-[#0C6478]"
              />
              <span className="flex items-center gap-1.5 font-bold">
                <Filter className="w-3.5 h-3.5 text-[#0C6478]" />
                Show only missing assets
              </span>
            </label>

            <span className="text-[11px] text-[#5B7186]">
              Showing {displayStatuses.length} of {totalCount}
            </span>
          </div>
        </div>

        {/* Grouped Asset Lists */}
        {groupsOrder.map((group) => {
          const items = grouped.get(group) || [];
          if (items.length === 0 && showOnlyMissing) return null;

          return (
            <div
              key={group}
              className="bg-white rounded-2xl p-4 border border-[#0C6478]/10 shadow-xs flex flex-col gap-3"
            >
              <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <h2 className="text-xs font-extrabold text-[#213A58] uppercase tracking-wide font-heading">
                    {GROUP_LABELS[group]}
                  </h2>
                  <span className="text-[10px] text-[#5B7186] tabular-nums">
                    ({items.length})
                  </span>
                </div>
                <div
                  className="w-4 h-4 rounded-full border border-gray-200 shadow-2xs"
                  style={{ background: GROUP_GRADIENTS[group] }}
                  title="Group fallback gradient"
                />
              </div>

              {items.length === 0 ? (
                <div className="text-[11px] text-[#1E9E6A] font-semibold py-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  All assets in this group are present!
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {items.map((item) => {
                    const manifest = ASSET_MANIFEST[item.key];
                    return (
                      <div
                        key={item.key}
                        className="p-2.5 rounded-xl border border-gray-100 hover:border-[#0C6478]/20 flex items-center justify-between gap-3 bg-[#F4FAFA]/30 transition-colors"
                      >
                        {/* 64x64 preview tile */}
                        <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-gray-200 shadow-2xs relative flex items-center justify-center bg-gray-100">
                          {item.found && item.url ? (
                            <img
                              src={item.url}
                              alt={item.key}
                              className="w-full h-full object-cover"
                              style={{ objectPosition: manifest.objectPosition }}
                            />
                          ) : (
                            <div
                              className="w-full h-full flex flex-col items-center justify-center relative"
                              style={{ background: manifest.fallbackGradient }}
                            >
                              <div className="absolute inset-0 bg-white/10 mix-blend-overlay" />
                              <span className="text-[9px] text-white/80 font-bold uppercase drop-shadow-xs z-10 tabular-nums">
                                {manifest.ratio}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Information: Key & Filename */}
                        <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-[#213A58] truncate">
                              {item.key}
                            </span>
                          </div>
                          <span className="text-[10px] text-[#5B7186] truncate">
                            File: {item.fileName}
                          </span>
                          <div className="flex items-center gap-2 text-[10px] text-[#8EA3B0] tabular-nums">
                            <span>Ratio: {manifest.ratio}</span>
                            <span>•</span>
                            <span>Alt: {manifest.altKey}</span>
                          </div>
                        </div>

                        {/* Status Dot & Tag */}
                        <div className="flex flex-col items-end shrink-0 gap-1">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`w-2.5 h-2.5 rounded-full ${
                                item.found ? 'bg-[#1E9E6A]' : 'bg-[#D9534F]'
                              }`}
                            />
                            <span
                              className={`text-[10px] font-bold uppercase ${
                                item.found ? 'text-[#1E9E6A]' : 'text-[#D9534F]'
                              }`}
                            >
                              {item.found ? 'Found' : 'Missing'}
                            </span>
                          </div>
                          <span className="text-[9px] text-[#8EA3B0]">
                            .{item.found ? item.fileName.split('.').pop() : 'webp'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AssetCheckScreen;
