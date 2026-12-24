// While true, every Pro feature (and the Pro page) shows a "coming soon" popup
// instead of opening. Set to false once billing is wired up to restore access.
export const PRO_COMING_SOON = true;

export const FREE_SAVE_LIMIT = 3;

// Monthly: 250. Yearly: 200 x 12 = 2400 (an effective 200/month).
// TODO: pull from the billing SDK (store product info) once it is wired up.
export const PRO_PRICES = {
  year: 2400,
  month: 250,
};

// Public pages for the app (Doctor Guardian).
export const APP_URL = 'https://www.doctorguardian.com/land-calculator';
export const PRIVACY_POLICY_URL = 'https://www.doctorguardian.com/land-calculator/privacy-policy';
