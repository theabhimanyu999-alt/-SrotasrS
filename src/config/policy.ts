/**
 * Collection Policy Configuration for Srotas
 * Milestone J1: Cart, Bill Details and the Collection Rule
 */

export const MIN_ORDER_FOR_FREE_HOME_COLLECTION = 999;
export const HOME_COLLECTION_FEE = 149;
export const LAB_VISIT_COLLECTION_FEE = 0;

export type CollectionMode = 'home' | 'lab';

export interface CollectionChargeParams {
  mode: CollectionMode;
  orderValue: number;
  homeAvailable?: boolean;
}

export interface CollectionChargeResult {
  fee: number;
  isFree: boolean;
  gap: number;
  progress: number;
  // Backward compatibility alias for any existing reference
  shortfall?: number;
  label?: string;
}

/**
 * Calculates collection charge based on mode, order value, and whether home collection is available.
 * Order value = sum of item prices after coupons and before taxes.
 * The charge applies once per booking (one visit), never per person.
 */
export function getCollectionCharge({
  mode,
  orderValue,
  homeAvailable = true,
}: CollectionChargeParams): CollectionChargeResult {
  // If home collection is not available for an item in the cart or mode is lab visit
  if (!homeAvailable || mode === 'lab') {
    return {
      fee: LAB_VISIT_COLLECTION_FEE,
      isFree: true,
      gap: 0,
      progress: Math.min(1, Math.max(0, orderValue / MIN_ORDER_FOR_FREE_HOME_COLLECTION)),
      shortfall: 0,
      label: 'No fee',
    };
  }

  // Home collection mode
  if (orderValue >= MIN_ORDER_FOR_FREE_HOME_COLLECTION) {
    return {
      fee: 0,
      isFree: true,
      gap: 0,
      progress: 1,
      shortfall: 0,
      label: 'FREE',
    };
  }

  const gap = Math.max(0, MIN_ORDER_FOR_FREE_HOME_COLLECTION - orderValue);
  const progress = Math.min(1, Math.max(0, orderValue / MIN_ORDER_FOR_FREE_HOME_COLLECTION));

  return {
    fee: HOME_COLLECTION_FEE,
    isFree: false,
    gap,
    progress,
    shortfall: gap,
    label: `Rs ${HOME_COLLECTION_FEE}`,
  };
}

export const COLLECTION_POLICY_TEXT =
  'Home sample collection is free on orders of Rs 999 or more (order value after discounts, before taxes). For orders below Rs 999 a charge of Rs 149, shown as Home collection, is added to your bill. A lab visit has no collection charge. The charge applies once per visit, not per person. If you cancel before a collector is assigned, the collection charge is refunded in full.';

export default {
  MIN_ORDER_FOR_FREE_HOME_COLLECTION,
  HOME_COLLECTION_FEE,
  LAB_VISIT_COLLECTION_FEE,
  getCollectionCharge,
  COLLECTION_POLICY_TEXT,
};
