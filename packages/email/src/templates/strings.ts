import type { Locale } from '../tokens.js';

interface Common {
  wordmark: string;
  address: string;
  unsubscribe: string;
  smallPrint: string;
  openInBrowser: string;
}

/** Copy for every template. Labels are verbs, no emoji. */
export const strings = {
  en: {
    common: {
      wordmark: 'Bonbon',
      address: 'Sample Street 1, Sample City',
      unsubscribe: 'Unsubscribe',
      smallPrint: 'You are receiving this message because of an action on your account.',
      openInBrowser: 'Open in browser',
    },
    welcome: {
      subject: 'Welcome to Bonbon',
      preheader: 'Your account is ready. Get started in a few steps.',
      heading: (name: string) => `Welcome, ${name}`,
      body: 'Your account is ready. Open your dashboard, create your first project and pick your colors.',
      tips: ['Pick your theme', 'Add your first component', 'Invite your team'],
      tipsTitle: 'First steps',
      cta: 'Open dashboard',
    },
    verifyEmail: {
      subject: 'Verify your email address',
      preheader: 'Your verification code is inside.',
      heading: 'Verify your address',
      body: 'Enter the code below in the app to finish verifying.',
      expires: (m: number) => `The code is valid for ${m} minutes.`,
      ignore: 'If you did not ask for this, you can ignore this message.',
    },
    passwordReset: {
      subject: 'Reset your password',
      preheader: 'The link to renew your password is inside.',
      heading: 'Reset your password',
      body: 'Use the button below to set a new password.',
      cta: 'Reset password',
      expires: (m: number) => `The link is valid for ${m} minutes.`,
      ignore: 'If you did not ask for this, do nothing and your password stays the same.',
    },
    receipt: {
      subject: 'Your order summary',
      preheader: 'The summary of your order is inside.',
      shop: 'Sample Stationery',
      heading: 'Order received',
      body: 'Thanks for your payment. The summary is below.',
      order: 'Order no',
      date: 'Date',
      shipping: 'Shipping',
      total: 'Total',
      cta: 'View order',
    },
    weeklyDigest: {
      subject: 'Weekly digest',
      preheader: 'This week’s highlights.',
      heading: 'Weekly digest',
      intro: (week: string) => `Highlights of the week of ${week}.`,
      read: 'Read the post',
    },
    notification: {
      subject: 'New notification',
      preheader: 'There is something new on your account.',
      cta: 'Open details',
    },
  },
} as const satisfies Record<Locale, Record<string, unknown> & { common: Common }>;

export function t(locale: Locale) {
  return strings[locale];
}
