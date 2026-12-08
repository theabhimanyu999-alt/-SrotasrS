import { brand } from './brand';

/**
 * Social channels configuration for Srotas
 * Placeholders are centralized here so real handles can replace them in one place.
 */

export interface SocialLink {
  id: string;
  name: string;
  handle: string;
  url: string;
}

export const socialConfig: { links: SocialLink[] } = {
  links: [
    { id: 'instagram', name: 'Instagram', handle: brand.socialHandle, url: '#' },
    { id: 'facebook', name: 'Facebook', handle: brand.socialHandle, url: '#' },
    { id: 'youtube', name: 'YouTube', handle: brand.socialHandle, url: '#' },
    { id: 'linkedin', name: 'LinkedIn', handle: brand.socialHandle, url: '#' },
    { id: 'x', name: 'X', handle: brand.socialHandle, url: '#' },
    { id: 'whatsapp', name: 'WhatsApp', handle: '+91 00000 00000', url: '#' },
  ],
};

export default socialConfig;
