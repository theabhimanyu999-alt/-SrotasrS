import React from 'react';
import { X, FileText, ShoppingBag, Package, Truck, Home } from 'lucide-react';
import { useApp } from '../state/AppContext';

export interface FlowContextChipProps {
  className?: string;
}

export const FlowContextChip: React.FC<FlowContextChipProps> = ({ className = '' }) => {
  const { flowContext, clearFlowContext, strings, language } = useApp();

  if (!flowContext) return null;

  const fc = (strings as any).flowContext || {};
  const labelText =
    flowContext.type === 'report'
      ? (fc.sharingReport || (language === 'hi' ? 'साझा किया जा रहा: {label}' : 'Sharing: {label}')).replace(
          '{label}',
          flowContext.label
        )
      : (fc.forAction || (language === 'hi' ? 'इसके लिए: {label}' : 'For: {label}')).replace(
          '{label}',
          flowContext.label
        );

  const renderIcon = () => {
    if (flowContext.type === 'cart') {
      return <ShoppingBag className="w-3.5 h-3.5 text-[#0C6478] shrink-0" />;
    }
    if (flowContext.type === 'order') {
      return <Truck className="w-3.5 h-3.5 text-[#0C6478] shrink-0" />;
    }
    if (flowContext.type === 'package') {
      return <Package className="w-3.5 h-3.5 text-[#0C6478] shrink-0" />;
    }
    if (flowContext.type === 'homeCollection') {
      return <Home className="w-3.5 h-3.5 text-[#0C6478] shrink-0" />;
    }
    return <FileText className="w-3.5 h-3.5 text-[#0C6478] shrink-0" />;
  };

  return (
    <div className={`px-5 pt-2 pb-1 ${className}`}>
      <div className="w-full rounded-full bg-[#EAF6F6] border border-[#0C6478]/20 px-3.5 py-1.5 flex items-center justify-between gap-2 shadow-2xs">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {renderIcon()}
          <span className="text-[12px] font-bold text-[#0C6478] leading-snug break-normal [overflow-wrap:break-word]">
            {labelText}
          </span>
        </div>
        <button
          type="button"
          onClick={clearFlowContext}
          aria-label={fc.clearContext || (language === 'hi' ? 'फ़्लो संदर्भ हटाएँ' : 'Clear flow context')}
          className="w-6 h-6 rounded-full bg-white/80 hover:bg-white text-[#0C6478] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default FlowContextChip;
