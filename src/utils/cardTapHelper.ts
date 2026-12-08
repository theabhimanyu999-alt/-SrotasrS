import { useRef, useCallback } from 'react';

/**
 * Prompt D1 Card Tap Helper
 * Ensures tapping ANY part of a card opens the full page,
 * while preventing accidental triggers during scrolling/dragging (>8px movement).
 * Also supports keyboard accessibility (Enter / Space).
 */
export function useCardTap(onTap: () => void) {
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    // Only primary mouse button or touch/pen
    if (e.button !== 0) return;
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  const onPointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (!pointerStartRef.current) return;
      const dx = Math.abs(e.clientX - pointerStartRef.current.x);
      const dy = Math.abs(e.clientY - pointerStartRef.current.y);
      pointerStartRef.current = null;

      // 1.4 Accidental-tap prevention: >8px drag cancels tap
      if (dx <= 8 && dy <= 8) {
        onTap();
      }
    },
    [onTap]
  );

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onTap();
      }
    },
    [onTap]
  );

  return {
    onPointerDown,
    onPointerUp,
    onKeyDown,
    role: 'link' as const,
    tabIndex: 0,
  };
}

/**
 * Helper to stop event propagation on internal controls
 * (buttons, steppers, checkboxes, links)
 */
export const stopCardPropagation = {
  onClick: (e: React.MouseEvent) => e.stopPropagation(),
  onPointerDown: (e: React.PointerEvent) => e.stopPropagation(),
  onPointerUp: (e: React.PointerEvent) => e.stopPropagation(),
  onKeyDown: (e: React.KeyboardEvent) => e.stopPropagation(),
};
