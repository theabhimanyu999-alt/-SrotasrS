import React from 'react';
import { Plus } from 'lucide-react';

export interface FamilyRowMember {
  key: string;
  name: string;
  relation?: string;
}

export interface FamilyRowProps {
  members: FamilyRowMember[];
  selectedKey?: string;
  addLabel: string;
  onSelectMember: (member: FamilyRowMember) => void;
  onAddMember: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const FamilyRow: React.FC<FamilyRowProps> = ({
  members,
  selectedKey,
  addLabel,
  onSelectMember,
  onAddMember,
}) => {
  return (
    <div className="flex items-start gap-3 overflow-x-auto no-scrollbar pb-1">
      {members.map((member) => {
        const firstName = member.name.trim().split(/\s+/)[0] || member.name;
        const isSelected = selectedKey ? selectedKey === member.key : false;
        return (
          <button
            key={member.key}
            type="button"
            onClick={() => onSelectMember(member)}
            className="min-w-[60px] min-h-[44px] flex flex-col items-center gap-1.5 shrink-0 cursor-pointer active:scale-[0.96] transition-transform"
          >
            <span
              className={`w-11 h-11 rounded-full bg-[#EAF7F4] flex items-center justify-center text-[14px] font-bold text-[#0F5C6B] ${
                isSelected ? 'ring-2 ring-[#0F5C6B] ring-offset-2 ring-offset-[#F3F9F9]' : ''
              }`}
            >
              {getInitials(member.name)}
            </span>
            <span
              className={`doc-small text-center break-normal [overflow-wrap:break-word] max-w-[74px] ${
                isSelected ? 'text-[#0F5C6B] font-semibold' : 'text-[#0B2B33]'
              }`}
            >
              {firstName}
            </span>
          </button>
        );
      })}

      <button
        type="button"
        onClick={onAddMember}
        className="min-w-[60px] min-h-[44px] flex flex-col items-center gap-1.5 shrink-0 cursor-pointer active:scale-[0.96] transition-transform"
      >
        <span className="w-11 h-11 rounded-full bg-white border border-dashed border-[#0F5C6B]/40 flex items-center justify-center text-[#0F5C6B]">
          <Plus className="w-5 h-5" />
        </span>
        <span className="doc-small text-[#0F5C6B] font-semibold">{addLabel}</span>
      </button>
    </div>
  );
};

export default FamilyRow;
