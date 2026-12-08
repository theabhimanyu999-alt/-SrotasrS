import React from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import type { DoctorSortOption } from '../../data/doctorsDiscovery';
import { DoctorPageShell } from '../../components/doctors';

export const DoctorsSortPage: React.FC = () => {
  const { language, strings, doctorSortOption, setDoctorSortOption, popNav } = useApp();
  const docCopy = strings.doctorsSection || ({} as any);

  const options: Array<{ id: DoctorSortOption; title: string; subtitle: string }> = [
    {
      id: 'fit',
      title: docCopy.sortFit || 'Recommended',
      subtitle:
        docCopy.sortFitSub || 'Speciality match, earliest slot and nearest clinic',
    },
    {
      id: 'earliest',
      title: docCopy.sortEarliest || 'Earliest available',
      subtitle: docCopy.sortEarliestSub || 'Doctors with earliest clinic timings',
    },
    {
      id: 'nearest',
      title: docCopy.sortNearest || 'Nearest',
      subtitle:
        docCopy.sortNearestSub || 'Closest to your locality and Metro station',
    },
    {
      id: 'fee_asc',
      title: docCopy.sortFeeLow || 'Fee: low to high',
      subtitle: docCopy.sortFeeLowSub || 'Lowest consultation fee first',
    },
    {
      id: 'fee_desc',
      title: docCopy.sortFeeHigh || 'Fee: high to low',
      subtitle: docCopy.sortFeeHighSub || 'Highest consultation fee first',
    },
    {
      id: 'experience',
      title: docCopy.sortExpHigh || 'Most experienced',
      subtitle: docCopy.sortExpHighSub || 'Most years in clinical practice first',
    },
  ];

  const handleSelect = (id: DoctorSortOption) => {
    setDoctorSortOption(id);
    popNav();
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] pb-24">
      <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-3 flex items-center gap-3">
        <button
          type="button"
          onClick={popNav}
          aria-label="Back"
          className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/10 flex items-center justify-center text-[#0B2B33] shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="doc-title text-[#0B2B33]">
          {docCopy.sortPageTitle || 'Sort by'}
        </h1>
      </header>

      <DoctorPageShell skeletonMode="list" language={language}>
        <div className="px-4 py-5 flex flex-col gap-3" role="radiogroup">
          {options.map((opt) => {
            const selected = doctorSortOption === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => handleSelect(opt.id)}
                className={`w-full min-h-[68px] p-4 rounded-[20px] flex items-center justify-between gap-3 text-left cursor-pointer transition-colors ${
                  selected
                    ? 'bg-[#EAF7F4] border border-[#0F5C6B]'
                    : 'bg-white doc-card-surface'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="doc-card-title text-[#0B2B33]">{opt.title}</div>
                  <div className="doc-small text-[#5B7480] mt-0.5">{opt.subtitle}</div>
                </div>
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    selected
                      ? 'bg-[#0F5C6B] text-[#FFFFFF]'
                      : 'border border-[#0B2B33]/20 bg-white'
                  }`}
                >
                  {selected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                </span>
              </button>
            );
          })}
        </div>
      </DoctorPageShell>
    </div>
  );
};

export default DoctorsSortPage;
