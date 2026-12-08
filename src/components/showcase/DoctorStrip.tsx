import React from 'react';
import { ChevronRight, Stethoscope } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import dataService, { DoctorItem } from '../../data/dataService';
import { getDoctorAsset } from '../../utils/graphicsHelper';
import { useCardTap, stopCardPropagation } from '../../utils/cardTapHelper';
import AssetImage from '../AssetImage';
import { AssetKey } from '../../assets/manifest';
import { formatDemoLabel } from '../../config/demo';

export interface DoctorStripProps {
  className?: string;
  onSeeAll?: () => void;
  titleOverride?: string;
  subtitleOverride?: string;
}

const DoctorStripCard: React.FC<{
  doc: DoctorItem;
  onSelect: (doc: DoctorItem) => void;
  language: string;
}> = ({ doc, onSelect, language }) => {
  const cardTap = useCardTap(() => onSelect(doc));
  const assetName = getDoctorAsset(doc) as AssetKey;

  return (
    <div
      {...cardTap}
      role="link"
      tabIndex={0}
      aria-label={language === 'hi' ? `${formatDemoLabel(doc.name)} की प्रोफ़ाइल खोलें` : `Open profile for ${formatDemoLabel(doc.name)}`}
      className="snap-start shrink-0 w-[260px] bg-white rounded-[24px] p-4 border border-[#0C6478]/12 shadow-[0_2px_12px_rgba(12,100,120,0.05)] flex flex-col justify-between hover:border-[#0C6478]/30 transition-all duration-150 cursor-pointer active:scale-[0.985] select-none"
    >
      <div>
        <div className="flex items-center gap-3 mb-2.5">
          <div className="w-13 h-13 rounded-2xl overflow-hidden shrink-0 border border-[#0C6478]/15 bg-[#EAF6F6]">
            <AssetImage
              name={assetName}
              size={52}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-[14px] font-extrabold text-[#213A58] font-heading truncate">
              {formatDemoLabel(doc.name)}
            </h4>
            <p className="text-[12px] font-bold text-[#0C6478] truncate">
              {dataService.getSpecialtyName(doc.specialty, language)}
            </p>
            <p className="text-[11px] text-[#5B7186] mt-0.5 truncate">
              {doc.clinic}
            </p>
          </div>
        </div>

        <div className="text-[11px] text-[#5B7186] bg-[#F4FAFA] px-2.5 py-1 rounded-xl border border-[#0C6478]/10 flex items-center justify-between">
          <span>{language === 'hi' ? `मेट्रो: ${doc.metro}` : `Metro: ${doc.metro}`}</span>
          <span>{doc.experience_years} {language === 'hi' ? 'वर्ष अनुभव' : 'yrs exp'}</span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 mt-2 border-t border-gray-100/80">
        <div>
          <span className="text-[10px] text-[#5B7186] block leading-none">
            {language === 'hi' ? 'परामर्श शुल्क' : 'Consultation fee'}
          </span>
          <span className="text-[16px] font-black text-[#213A58] tabular-nums font-heading">
            ₹{doc.fee}
          </span>
        </div>

        <div {...stopCardPropagation}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(doc);
            }}
            className="px-3 py-1.5 rounded-full bg-[#EAF6F6] text-[#0C6478] hover:bg-[#0C6478] hover:text-white text-[12px] font-bold transition-all"
          >
            {language === 'hi' ? 'प्रोफ़ाइल' : 'View profile'}
          </button>
        </div>
      </div>
    </div>
  );
};

export const DoctorStrip: React.FC<DoctorStripProps> = ({
  className = '',
  onSeeAll,
  titleOverride,
  subtitleOverride,
}) => {
  const { strings, language, pushNav } = useApp();
  const doctors = dataService.getDoctors();
  const showcaseStrings = strings.showcase || {};

  const handleOpenDoctor = (doc: DoctorItem) => {
    pushNav({ type: 'doctorProfile', id: doc.id });
  };

  return (
    <div className={`flex flex-col gap-3.5 ${className}`}>
      <div className="flex items-center justify-between px-0.5">
        <div>
          <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
            {titleOverride || showcaseStrings.doctorsTitle || 'Consult specialists in clinic'}
          </h3>
          <span className="text-[12px] text-[#5B7186] block">
            {subtitleOverride ||
              showcaseStrings.doctorsSubtitle ||
              'Experienced registered doctors across Delhi partner centres'}
          </span>
        </div>

        {onSeeAll && (
          <button
            type="button"
            onClick={onSeeAll}
            className="text-[13px] font-bold text-[#0C6478] flex items-center gap-0.5 shrink-0"
          >
            <span>{language === 'hi' ? 'सभी देखें' : 'See all'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Horizontal carousel of doctors */}
      <div className="flex gap-3.5 overflow-x-auto pb-1 no-scrollbar snap-x">
        {doctors.map((doc: DoctorItem) => (
          <DoctorStripCard
            key={doc.id}
            doc={doc}
            onSelect={handleOpenDoctor}
            language={language}
          />
        ))}
      </div>
    </div>
  );
};

export default DoctorStrip;
