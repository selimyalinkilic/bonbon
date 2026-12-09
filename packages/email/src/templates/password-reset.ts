import { button, heading, spacer, text } from '../components.js';
import { html } from '../html.js';
import { defineTemplate } from '../template.js';
import { frame } from './shell.js';
import { t } from './strings.js';

export interface PasswordResetProps {
  resetUrl: string;
  expiresMinutes: number;
  unsubscribeUrl: string;
}

export const passwordReset = defineTemplate<PasswordResetProps>({
  name: 'password-reset',
  sample: () => ({
    resetUrl: 'https://app.bonbon.test/reset?token=placeholder',
    expiresMinutes: 30,
    unsubscribeUrl: 'https://app.bonbon.test/unsubscribe',
  }),
  render: (p, { locale }) => {
    const s = t(locale).passwordReset;
    return frame({
      locale,
      title: s.subject,
      preheader: s.preheader,
      accent: 'peach',
      unsubscribeUrl: p.unsubscribeUrl,
      content: html`${heading(s.heading)}${spacer(12)}${text(s.body)}${spacer(24)}${button({ label: s.cta, href: p.resetUrl, accent: 'peach' })}${spacer(24)}${text(s.expires(p.expiresMinutes), { tone: 'ink2', small: true })}${spacer(4)}${text(s.ignore, { tone: 'ink2', small: true })}`,
    });
  },
});
