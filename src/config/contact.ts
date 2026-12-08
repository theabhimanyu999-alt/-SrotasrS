import { brand } from './brand';

/**
 * Contact and support configuration for Srotas
 * Placeholders are centralized here so real values can replace them in one place.
 */

export interface ContactConfig {
  phone: string;
  phoneDisplay: string;
  email: string;
  address: string;
  hours: string;
  whatsapp: string;
  whatsappDisplay: string;
  grievanceOfficer: {
    name: string;
    email: string;
    address: string;
  };
}

export const contactConfig: ContactConfig = {
  phone: '+91 00000 00000',
  phoneDisplay: '+91 00000 00000',
  email: brand.supportEmail,
  address: 'Delhi (to be added)',
  hours: 'Mon to Sat, 7 AM to 8 PM',
  whatsapp: '+91 00000 00000',
  whatsappDisplay: '+91 00000 00000',
  grievanceOfficer: {
    name: '[to be added]',
    email: '[to be added]',
    address: 'Delhi (to be added)',
  },
};

export default contactConfig;
