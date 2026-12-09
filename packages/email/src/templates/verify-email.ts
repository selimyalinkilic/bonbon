import { codeBlock, heading, spacer, text } from '../components.js';
import { html } from '../html.js';
import { defineTemplate } from '../template.js';
import { frame } from './shell.js';
import { t } from './strings.js';

export interface VerifyEmailProps {
  code: string;
  expiresMinutes: number;
  unsubscribeUrl: string;
}

export const verifyEmail = defineTemplate<VerifyEmailProps>({
  name: 'verify-email',
  sample: () => ({
    code: '482 913',
    expiresMinutes: 15,
    unsubscribeUrl: 'https://app.bonbon.test/unsubscribe',
  }),
  render: (p, { locale }) => {
    const s = t(locale).verifyEmail;
    return frame({
      locale,
      title: s.subject,
      preheader: s.preheader,
      accent: 'sky',
      unsubscribeUrl: p.unsubscribeUrl,
      content: html`${heading(s.heading)}${spacer(12)}${text(s.body)}${spacer(20)}${codeBlock(p.code)}${spacer(20)}${text(s.expires(p.expiresMinutes), { tone: 'ink2', small: true })}${spacer(4)}${text(s.ignore, { tone: 'ink2', small: true })}`,
    });
  },
});
