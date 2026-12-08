import dataService, { TestItem, PackageItem } from '../data/dataService';

/**
 * Determines whether a test or package is available for home sample collection.
 * Partner-needed items (imaging / genetics / clinic) return false.
 */
export function isHomeAvailable(
  item:
    | TestItem
    | PackageItem
    | {
        homeCollection?: boolean;
        home_collection?: boolean;
        partnerNeeded?: string | null;
        partnerItemIds?: string[];
        testIds?: string[];
        type?: string;
      }
    | null
    | undefined
): boolean {
  if (!item) return false;

  if ('partnerNeeded' in item && item.partnerNeeded) {
    return false;
  }

  if ('partnerItemIds' in item && Array.isArray(item.partnerItemIds) && item.partnerItemIds.length > 0) {
    return false;
  }

  if ('homeCollection' in item && typeof item.homeCollection === 'boolean') {
    return item.homeCollection === true;
  }

  if ('home_collection' in item && typeof item.home_collection === 'boolean') {
    return item.home_collection === true;
  }

  if ('testIds' in item && Array.isArray(item.testIds)) {
    if (item.testIds.length === 0) return true;
    return item.testIds.every((testId) => {
      const test = dataService.getTestById(testId);
      return test ? test.homeCollection === true && !test.partnerNeeded : true;
    });
  }

  return true;
}
