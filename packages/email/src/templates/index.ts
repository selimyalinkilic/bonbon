import { notification } from './notification.js';
import { passwordReset } from './password-reset.js';
import { receiptTemplate } from './receipt.js';
import { verifyEmail } from './verify-email.js';
import { weeklyDigest } from './weekly-digest.js';
import { welcome } from './welcome.js';

export { notification, passwordReset, receiptTemplate, verifyEmail, weeklyDigest, welcome };

/** Every template that the build renders (each × tr/en). */
export const templates = [
  welcome,
  verifyEmail,
  passwordReset,
  receiptTemplate,
  weeklyDigest,
  notification,
] as const;
