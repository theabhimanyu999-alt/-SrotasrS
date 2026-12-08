import React, { useMemo, useState } from 'react';
import { ArrowLeft, ChevronRight, Search, X } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import {
  DEFAULT_DOCTOR_FILTERS,
  getAllUniqueConcerns,
  getSpecialityMeta,
  SPECIALITY_TAXONOMY,
} from '../../data/doctorsDiscovery';
import { DoctorPageShell, SpecialityTile } from '../../components/doctors';

export interface DoctorSpecialitiesPageProps {
  initialSegment?: 'specialities' | 'concerns';
}

export const DoctorSpecialitiesPage: React.FC<DoctorSpecialitiesPageProps> = ({
  initialSegment = 'specialities',
}) => {
  const {
    language,
    strings,
    popNav,
    pushNav,
    updateDoctorFilterState,
    setDoctorSortOption,
  } = useApp();

  const docCopy = strings.doctorsSection || ({} as any);
  const [segment, setSegment] = useState<'specialities' | 'concerns'>(initialSegment);
  const [query, setQuery] = useState('');

  const filteredSpecialities = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SPECIALITY_TAXONOMY;
    return SPECIALITY_TAXONOMY.filter(
      (spec) =>
        spec.name.toLowerCase().includes(q) ||
        spec.clinicalName.toLowerCase().includes(q) ||
        spec.nameHi.toLowerCase().includes(q) ||
        spec.reasonsLine.toLowerCase().includes(q) ||
        spec.aliases.some((a) => a.toLowerCase().includes(q))
    );
  }, [query]);

  // Deduplicated concerns A to Z grouped by first letter
  const concernGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const allItems = getAllUniqueConcerns()
      .map((c) => {
        const label = language === 'hi' ? c.labelHi : c.label;
        const specMeta = getSpecialityMeta(c.specialty);
        const specDisplay = language === 'hi' ? specMeta.nameHi : specMeta.name;
        return {
          id: c.id,
          label,
          specialty: c.specialty,
          specialtyDisplay: specDisplay,
          searchable: `${c.label} ${c.labelHi} ${c.specialty} ${specDisplay}`.toLowerCase(),
        };
      })
      .filter((item) => !q || item.searchable.includes(q))
      .sort((a, b) => a.label.localeCompare(b.label));

    const groups: Array<{ letter: string; items: typeof allItems }> = [];
    for (const item of allItems) {
      const firstChar = item.label.trim().charAt(0).toUpperCase() || '#';
      const existing = groups.find((g) => g.letter === firstChar);
      if (existing) {
        existing.items.push(item);
      } else {
        groups.push({ letter: firstChar, items: [item] });
      }
    }
    return groups;
  }, [language, query]);

  const openListForSpecialty = (specialty: string, concern?: string) => {
    updateDoctorFilterState({ ...DEFAULT_DOCTOR_FILTERS, specialty });
    setDoctorSortOption('fit');
    pushNav({ type: 'doctorsList', initialSpecialty: specialty, initialConcern: concern });
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] pb-24">
      <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-3 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={popNav}
            aria-label="Back"
            className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/10 flex items-center justify-center text-[#0B2B33] shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="doc-title text-[#0B2B33]">
            {docCopy.allSpecialitiesTitle || 'Specialities'}
          </h1>
        </div>

        {/* Single search field above both segments */}
        <div className="h-12 px-3.5 rounded-full bg-white border border-[#0B2B33]/12 flex items-center gap-2.5">
          <Search className="w-4 h-4 text-[#0F5C6B] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              language === 'hi'
                ? 'विशेषज्ञता या समस्या खोजें'
                : 'Search speciality or concern'
            }
            className="flex-1 min-w-0 bg-transparent text-[14px] text-[#0B2B33] placeholder:text-[#788F99] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#5B7480] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* 2-segment switcher: Specialities | Concerns (NO Areas tab) */}
        <div className="p-1 rounded-full bg-[#EAF7F4] grid grid-cols-2 gap-1">
          {(
            [
              { id: 'specialities', label: docCopy.tabSpecialities || 'Specialities' },
              { id: 'concerns', label: docCopy.tabConcerns || 'Concerns' },
            ] as const
          ).map((tab) => {
            const active = segment === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSegment(tab.id)}
                className={`min-h-[40px] px-3 rounded-full text-[13px] font-semibold cursor-pointer transition-colors ${
                  active ? 'bg-white text-[#0F5C6B] shadow-xs' : 'text-[#5B7480]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <DoctorPageShell skeletonMode="specialities" language={language}>
        <div className="px-4 py-4">
          {segment === 'specialities' && (
            <>
              {filteredSpecialities.length > 0 ? (
                <div className="grid grid-cols-3 gap-2.5">
                  {filteredSpecialities.map((spec) => (
                    <SpecialityTile
                      key={spec.id}
                      slotName={spec.slotName}
                      label={language === 'hi' ? spec.nameHi : spec.name}
                      onClick={() => openListForSpecialty(spec.name)}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-[20px] p-6 bg-white doc-card-surface text-center">
                  <p className="doc-body text-[#5B7480]">
                    {language === 'hi'
                      ? 'कोई मिलती हुई विशेषज्ञता नहीं मिली।'
                      : 'No matching specialities found.'}
                  </p>
                </div>
              )}
            </>
          )}

          {segment === 'concerns' && (
            <div className="flex flex-col gap-4">
              {concernGroups.length > 0 ? (
                concernGroups.map((group) => (
                  <section key={group.letter} className="flex flex-col gap-2">
                    <div className="sticky top-[178px] z-10 py-1 px-1 bg-[#F3F9F9]/95 backdrop-blur-xs text-[12px] font-bold uppercase tracking-wider text-[#0F5C6B]">
                      {group.letter}
                    </div>
                    <div className="flex flex-col gap-2">
                      {group.items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            openListForSpecialty(item.specialty, item.label)
                          }
                          className="w-full min-h-[58px] px-4 py-3 rounded-[20px] bg-white doc-card-surface flex items-center justify-between gap-3 text-left cursor-pointer active:scale-[0.99]"
                        >
                          <div className="min-w-0">
                            <div className="doc-card-title text-[#0B2B33]">
                              {item.label}
                            </div>
                            <div className="doc-small text-[#5B7480] mt-0.5">
                              {item.specialtyDisplay}
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#0F5C6B] shrink-0" />
                        </button>
                      ))}
                    </div>
                  </section>
                ))
              ) : (
                <div className="rounded-[20px] p-6 bg-white doc-card-surface text-center">
                  <p className="doc-body text-[#5B7480]">
                    {language === 'hi'
                      ? 'कोई मिलती हुई समस्या नहीं मिली।'
                      : 'No matching concerns found.'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </DoctorPageShell>
    </div>
  );
};

export default DoctorSpecialitiesPage;
