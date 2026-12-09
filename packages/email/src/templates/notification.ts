import { badge, button, heading, spacer, text } from '../components.js';
import { html } from '../html.js';
import { defineTemplate } from '../template.js';
import { frame } from './shell.js';
import { t } from './strings.js';

export interface NotificationProps {
  badgeLabel: string;
  title: string;
  body: string;
  ctaUrl: string;
  unsubscribeUrl: string;
}

export const notification = defineTemplate<NotificationProps>({
  name: 'notification',
  sample: (locale) => ({
    badgeLabel: locale === 'tr' ? 'Yeni' : 'New',
    title: locale === 'tr' ? 'Projene yeni bir yorum geldi' : 'Your project has a new comment',
    body:
      locale === 'tr'
        ? 'Deniz, ilk taslağın hakkında bir yorum bıraktı.'
        : 'Deniz left a comment on your first draft.',
    ctaUrl: 'https://app.bonbon.test/notifications/1',
    unsubscribeUrl: 'https://app.bonbon.test/unsubscribe',
  }),
  render: (p, { locale }) => {
    const s = t(locale).notification;
    return frame({
      locale,
      title: p.title || s.subject,
      preheader: s.preheader,
      accent: 'pink',
      unsubscribeUrl: p.unsubscribeUrl,
      content: html`${badge(p.badgeLabel, 'pink')}${spacer(12)}${heading(p.title)}${spacer(12)}${text(p.body)}${spacer(24)}${button({ label: s.cta, href: p.ctaUrl, accent: 'pink' })}`,
    });
  },
});
