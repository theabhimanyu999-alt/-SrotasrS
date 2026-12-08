import { AssetKey, ASSET_MANIFEST, ALL_ASSET_KEYS, AssetGroup } from './manifest';

// Vite eager glob loader for all supported image formats
const imageModules = import.meta.glob<string>(
  '/src/assets/images/*.{webp,png,jpg,jpeg,svg}',
  { eager: true, query: '?url', import: 'default' }
);

const EXTENSION_PRIORITY = ['webp', 'png', 'jpg', 'jpeg', 'svg'] as const;

/**
 * Returns the resolved asset URL for a given asset key.
 * Searches in order: webp -> png -> jpg -> jpeg -> svg.
 * Returns null if not found.
 */
export function getAssetUrl(key: string): string | null {
  for (const ext of EXTENSION_PRIORITY) {
    const path = `/src/assets/images/${key}.${ext}`;
    const url = imageModules[path];
    if (url) {
      return typeof url === 'string' ? url : (url as unknown as { default: string }).default;
    }
  }
  return null;
}

export interface AssetStatusInfo {
  key: AssetKey;
  group: AssetGroup;
  found: boolean;
  url: string | null;
  fileName: string;
  expectedFileName: string;
}

/**
 * Returns full status information for an asset key.
 */
export function getAssetStatus(key: AssetKey): AssetStatusInfo {
  const manifest = ASSET_MANIFEST[key];
  const expectedFileName = `${key}.webp`;

  for (const ext of EXTENSION_PRIORITY) {
    const path = `/src/assets/images/${key}.${ext}`;
    const url = imageModules[path];
    if (url) {
      return {
        key,
        group: manifest.group,
        found: true,
        url: typeof url === 'string' ? url : (url as unknown as { default: string }).default,
        fileName: `${key}.${ext}`,
        expectedFileName,
      };
    }
  }

  return {
    key,
    group: manifest.group,
    found: false,
    url: null,
    fileName: expectedFileName,
    expectedFileName,
  };
}

/**
 * Returns status info for all 63 manifest assets.
 */
export function getAllAssetStatuses(): AssetStatusInfo[] {
  return ALL_ASSET_KEYS.map((key) => getAssetStatus(key));
}
