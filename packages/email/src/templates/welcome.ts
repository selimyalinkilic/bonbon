import { button, card, heading, spacer, text } from '../components.js';
import { html } from '../html.js';
import { defineTemplate } from '../template.js';
import { frame } from './shell.js';
import { t } from './strings.js';

export interface WelcomeProps {
  name: string;
  ctaUrl: string;
  unsubscribeUrl: string;
}

export const welcome = defineTemplate<WelcomeProps>({
  name: 'welcome',
  sample: () => ({
    name: 'Deniz',
    ctaUrl: 'https://app.bonbon.test/dashboard',
    unsubscribeUrl: 'https://app.bonbon.test/unsubscribe',
  }),
  render: (p, { locale }) => {
    const s = t(locale).welcome;
    return frame({
      locale,
      title: s.subject,
      preheader: s.preheader,
      unsubscribeUrl: p.unsubscribeUrl,
      content: html`${heading(s.heading(p.name))}${spacer(12)}${text(s.body)}${spacer(24)}${card(
        html`${heading(s.tipsTitle, 2)}${spacer(8)}${s.tips.map((tip, i) => text(`${i + 1}. ${tip}`))}`,
        { accent: 'mint' },
      )}${spacer(24)}${button({ label: s.cta, href: p.ctaUrl, accent: 'lilac' })}`,
    });
  },
});
