export const LEGAL_DOCUMENTS_VERSION = '1.0.0-2026-12-02';
export const LEGAL_DOCUMENTS_LAST_UPDATED = '2 décembre 2026';

export const legalConfig = {
  operatorName: process.env.NEXT_PUBLIC_LEGAL_OPERATOR_NAME?.trim() || '',
  legalForm: process.env.NEXT_PUBLIC_LEGAL_OPERATOR_FORM?.trim() || '',
  registrationNumber: process.env.NEXT_PUBLIC_LEGAL_REGISTRATION_NUMBER?.trim() || '',
  taxNumber: process.env.NEXT_PUBLIC_LEGAL_TAX_NUMBER?.trim() || '',
  address: process.env.NEXT_PUBLIC_LEGAL_ADDRESS?.trim() || '',
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || '',
  privacyEmail: process.env.NEXT_PUBLIC_PRIVACY_EMAIL?.trim() || process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || '',
  telephone: process.env.NEXT_PUBLIC_LEGAL_PHONE?.trim() || '',
  hostingProvider: process.env.NEXT_PUBLIC_HOSTING_PROVIDER?.trim() || '',
  hostingCountry: process.env.NEXT_PUBLIC_HOSTING_COUNTRY?.trim() || '',
  legalReviewCompleted: process.env.NEXT_PUBLIC_LEGAL_REVIEW_COMPLETED?.trim().toLowerCase() === 'true',
};

export const isLegalProfileComplete = Boolean(
  legalConfig.operatorName &&
  legalConfig.legalForm &&
  legalConfig.registrationNumber &&
  legalConfig.address &&
  legalConfig.privacyEmail &&
  legalConfig.supportEmail &&
  legalConfig.hostingProvider &&
  legalConfig.hostingCountry &&
  legalConfig.legalReviewCompleted,
);
