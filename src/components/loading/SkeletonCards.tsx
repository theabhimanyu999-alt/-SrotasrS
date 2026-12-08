import React from 'react';
import { Shimmer, SkeletonBlock } from './Shimmer';

/**
 * PackageCardSkeleton - Matches PackageCardItem geometry exactly
 */
export const PackageCardSkeleton: React.FC = () => {
  return (
    <Shimmer className="bg-white rounded-[24px] border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col overflow-hidden select-none">
      {/* 16:7 Artwork Area */}
      <div className="relative w-full aspect-[16/7] bg-[#0C6478]/8 overflow-hidden">
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
          <SkeletonBlock className="h-5 w-20 rounded-full" />
          <SkeletonBlock className="h-5 w-16 rounded-full" />
        </div>
      </div>

      <div className="p-4 flex flex-col gap-3">
        {/* Title & subtitle */}
        <div className="flex flex-col gap-1.5">
          <SkeletonBlock className="h-5 w-3/4 rounded-md" />
          <SkeletonBlock className="h-3.5 w-1/2 rounded-md" />
        </div>

        {/* Coverage line */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <SkeletonBlock className="h-5 w-24 rounded-md" />
          <div className="flex items-center gap-1 ml-1">
            <SkeletonBlock className="w-6 h-6 rounded-full" />
            <SkeletonBlock className="w-6 h-6 rounded-full" />
            <SkeletonBlock className="w-6 h-6 rounded-full" />
            <SkeletonBlock className="w-6 h-6 rounded-full" />
          </div>
        </div>

        {/* 4 Icon Facts */}
        <div className="flex flex-wrap items-center gap-1.5">
          <SkeletonBlock className="h-6 w-24 rounded-lg" />
          <SkeletonBlock className="h-6 w-28 rounded-lg" />
          <SkeletonBlock className="h-6 w-20 rounded-lg" />
          <SkeletonBlock className="h-6 w-26 rounded-lg" />
        </div>

        {/* Price & Action Row */}
        <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <SkeletonBlock className="h-6 w-20 rounded-md" />
            <SkeletonBlock className="h-3 w-36 rounded-md" />
          </div>
          <div className="flex items-center gap-2">
            <SkeletonBlock className="h-6 w-12 rounded-md" />
            <SkeletonBlock className="h-11 w-20 rounded-full" />
          </div>
        </div>
      </div>
    </Shimmer>
  );
};

/**
 * TestCardSkeleton - Matches TestCardItem geometry exactly
 */
export const TestCardSkeleton: React.FC = () => {
  return (
    <Shimmer className="bg-white rounded-[24px] p-4 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-3 select-none">
      {/* Top Header: 56x56 Visual Tile + Info & Badges */}
      <div className="flex items-start gap-3.5">
        <SkeletonBlock className="w-14 h-14 rounded-2xl shrink-0" />
        <div className="flex-1 flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <SkeletonBlock className="h-4 w-16 rounded-full" />
            <SkeletonBlock className="h-4 w-12 rounded-full" />
          </div>
          <SkeletonBlock className="h-5 w-4/5 rounded-md" />
          <SkeletonBlock className="h-3 w-1/2 rounded-md" />
        </div>
      </div>

      {/* Inclusions Line */}
      <div className="flex items-center gap-2">
        <SkeletonBlock className="h-4 w-28 rounded-md" />
        <SkeletonBlock className="h-3.5 w-32 rounded-md" />
      </div>

      {/* 4 Icon Facts */}
      <div className="flex flex-wrap items-center gap-1.5">
        <SkeletonBlock className="h-6 w-20 rounded-lg" />
        <SkeletonBlock className="h-6 w-28 rounded-lg" />
        <SkeletonBlock className="h-6 w-20 rounded-lg" />
        <SkeletonBlock className="h-6 w-24 rounded-lg" />
      </div>

      {/* Price & Action Row */}
      <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <SkeletonBlock className="h-6 w-20 rounded-md" />
          <SkeletonBlock className="h-3 w-36 rounded-md" />
        </div>
        <div className="flex items-center gap-2">
          <SkeletonBlock className="h-6 w-12 rounded-md" />
          <SkeletonBlock className="h-11 w-20 rounded-full" />
        </div>
      </div>
    </Shimmer>
  );
};

/**
 * DoctorCardSkeleton - Matches DoctorCardItem geometry exactly
 */
export const DoctorCardSkeleton: React.FC = () => {
  return (
    <Shimmer className="bg-white rounded-[24px] p-4 border border-[#0C6478]/12 shadow-[0_4px_20px_-2px_rgba(12,100,120,0.06)] flex flex-col gap-3.5 select-none">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 flex-1">
          <SkeletonBlock className="w-14 h-14 rounded-full shrink-0" />
          <div className="flex-1 flex flex-col gap-1.5">
            <SkeletonBlock className="h-5 w-3/4 rounded-md" />
            <SkeletonBlock className="h-4 w-1/2 rounded-md" />
            <SkeletonBlock className="h-3 w-2/3 rounded-md" />
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <SkeletonBlock className="h-6 w-14 rounded-md" />
          <SkeletonBlock className="h-3 w-16 rounded-md" />
        </div>
      </div>

      {/* Clinic Box */}
      <div className="bg-[#EAF6F6]/60 p-3 rounded-2xl border border-[#0C6478]/10 flex flex-col gap-2">
        <SkeletonBlock className="h-4 w-2/3 rounded-md" />
        <SkeletonBlock className="h-3.5 w-4/5 rounded-md" />
        <div className="flex items-center justify-between pt-1 border-t border-[#0C6478]/10">
          <SkeletonBlock className="h-3.5 w-24 rounded-md" />
          <SkeletonBlock className="h-3.5 w-20 rounded-md" />
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        <SkeletonBlock className="h-4 w-32 rounded-md" />
        <SkeletonBlock className="h-11 w-36 rounded-full" />
      </div>
    </Shimmer>
  );
};

/**
 * ReportRowSkeleton - Matches Report parameters on RecordsScreen
 */
export const ReportRowSkeleton: React.FC = () => {
  return (
    <Shimmer className="bg-white rounded-[20px] p-4 border border-[#0C6478]/12 shadow-2xs flex flex-col gap-3 select-none">
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <SkeletonBlock className="h-5 w-32 rounded-md" />
          <SkeletonBlock className="h-3 w-24 rounded-md" />
        </div>
        <div className="flex flex-col items-end gap-1">
          <SkeletonBlock className="h-6 w-16 rounded-md" />
          <SkeletonBlock className="h-4 w-20 rounded-full" />
        </div>
      </div>

      {/* Range Bar */}
      <SkeletonBlock className="h-3 w-full rounded-full" />

      <div className="flex items-center justify-between">
        <SkeletonBlock className="h-3 w-28 rounded-md" />
        <SkeletonBlock className="h-3 w-20 rounded-md" />
      </div>
    </Shimmer>
  );
};

/**
 * DetailPageSkeleton - Matches TestDetailScreen and PackageDetailScreen
 */
export const DetailPageSkeleton: React.FC = () => {
  return (
    <Shimmer className="flex flex-col gap-4 pb-28 font-sans select-none">
      {/* 160px Gradient Banner */}
      <div className="h-40 w-full bg-[#0C6478]/10 flex items-center justify-center relative">
        <SkeletonBlock className="w-24 h-24 rounded-3xl" />
      </div>

      <div className="px-5 flex flex-col gap-4">
        {/* Title Card */}
        <div className="bg-white rounded-[24px] p-5 border border-[#0C6478]/12 shadow-sm flex flex-col gap-2.5">
          <div className="flex items-center gap-2">
            <SkeletonBlock className="h-5 w-24 rounded-full" />
            <SkeletonBlock className="h-5 w-16 rounded-full" />
          </div>
          <SkeletonBlock className="h-7 w-4/5 rounded-md" />
          <SkeletonBlock className="h-4 w-1/2 rounded-md" />
        </div>

        {/* 2x2 Grid Facts */}
        <div className="grid grid-cols-2 gap-2.5">
          <SkeletonBlock className="h-20 rounded-2xl" />
          <SkeletonBlock className="h-20 rounded-2xl" />
          <SkeletonBlock className="h-20 rounded-2xl" />
          <SkeletonBlock className="h-20 rounded-2xl" />
        </div>

        {/* Price Card */}
        <div className="bg-white rounded-[24px] p-4 border border-[#0C6478]/12 shadow-sm flex items-center justify-between">
          <div className="flex flex-col gap-1.5">
            <SkeletonBlock className="h-7 w-28 rounded-md" />
            <SkeletonBlock className="h-3.5 w-40 rounded-md" />
          </div>
          <SkeletonBlock className="h-11 w-28 rounded-full" />
        </div>

        {/* Sections */}
        <div className="bg-white rounded-[24px] p-5 border border-[#0C6478]/12 shadow-sm flex flex-col gap-2.5">
          <SkeletonBlock className="h-5 w-36 rounded-md" />
          <SkeletonBlock className="h-3.5 w-full rounded-md" />
          <SkeletonBlock className="h-3.5 w-5/6 rounded-md" />
        </div>
      </div>
    </Shimmer>
  );
};
