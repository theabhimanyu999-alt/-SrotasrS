import React, { useRef, useState, useLayoutEffect } from 'react';

export interface FitLabelProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  as?: 'span' | 'div' | 'p' | 'h1' | 'h2' | 'h3' | 'h4';
  className?: string;
  minFontSize?: number; // Minimum font size in px (defaults to 11px per K0 Rule 1)
  maxLines?: number; // Max lines before clipping cleanly at word boundary (default 2)
}

/**
 * FitLabel Component (K0 Rule 1)
 * Shrinks font down to a minimum of 11px until the label fits on one line;
 * if it still does not fit, wraps cleanly at spaces to at most 2 lines.
 * Enforces min-width: 0, no word-break: break-all, and no ellipsis.
 */
export const FitLabel: React.FC<FitLabelProps> = ({
  children,
  as: Component = 'span',
  className = '',
  minFontSize = 11,
  maxLines = 2,
  style = {},
  ...rest
}) => {
  const containerRef = useRef<HTMLElement>(null);
  const [fontSize, setFontSize] = useState<number | undefined>(undefined);
  const [isMultiLine, setIsMultiLine] = useState(false);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Measure with single-line first
    el.style.fontSize = '';
    el.style.whiteSpace = 'nowrap';
    const computed = window.getComputedStyle(el);
    const initialSize = parseFloat(computed.fontSize) || 14;
    let currentSize = initialSize;

    if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth) {
      while (currentSize > minFontSize && el.scrollWidth > el.clientWidth) {
        currentSize -= 0.5;
        el.style.fontSize = `${currentSize}px`;
      }

      // If at minFontSize it still does not fit single line, wrap at spaces up to maxLines
      if (el.scrollWidth > el.clientWidth) {
        setIsMultiLine(true);
        el.style.whiteSpace = 'normal';
      } else {
        setIsMultiLine(false);
      }
    } else {
      setIsMultiLine(false);
    }

    setFontSize(currentSize);
  }, [children, minFontSize, maxLines]);

  return (
    <Component
      ref={containerRef as any}
      className={`min-w-0 ${className}`}
      style={{
        ...style,
        fontSize: fontSize ? `${fontSize}px` : undefined,
        wordBreak: 'normal',
        overflowWrap: 'normal',
        whiteSpace: isMultiLine ? 'normal' : 'nowrap',
        overflow: 'hidden',
        lineHeight: isMultiLine ? 1.25 : undefined,
        display: isMultiLine ? '-webkit-box' : undefined,
        WebkitLineClamp: isMultiLine ? maxLines : undefined,
        WebkitBoxOrient: isMultiLine ? 'vertical' : undefined,
      }}
      {...rest}
    >
      {children}
    </Component>
  );
};

export default FitLabel;
