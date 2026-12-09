import { type DigestItem, digestList, heading, spacer, text } from '../components.js';
import { html } from '../html.js';
import { defineTemplate } from '../template.js';
import { frame } from './shell.js';
import { t } from './strings.js';

export interface WeeklyDigestProps {
  week: string;
  items: readonly Omit<DigestItem, 'linkLabel'>[];
  unsubscribeUrl: string;
}

export const weeklyDigest = defineTemplate<WeeklyDigestProps>({
  name: 'weekly-digest',
  sample: (locale) => {
    const tr = locale === 'tr';
    return {
      week: '2026-12-07',
      items: [
        {
          title: tr ? 'Yeni tema paleti' : 'A new theme palette',
          meta: tr ? '3 dk okuma' : '3 min read',
          text: tr
            ? 'Pastel renklerin koyu temadaki davranışı.'
            : 'How pastel colors behave in the dark theme.',
          href: 'https://blog.bonbon.test/palette',
        },
        {
          title: tr ? 'Erişilebilirlik notları' : 'Accessibility notes',
          meta: tr ? '5 dk okuma' : '5 min read',
          text: tr
            ? 'Odak halkası ve kontrast üzerine kısa bir derleme.'
            : 'A short roundup on focus rings and contrast.',
          href: 'https://blog.bonbon.test/a11y',
        },
        {
          title: tr ? 'Sürüm duyurusu' : 'Release announcement',
          meta: tr ? '2 dk okuma' : '2 min read',
          text: tr ? 'Bu haftaki bileşen güncellemeleri.' : 'This week\u2019s component updates.',
          href: 'https://blog.bonbon.test/release',
        },
      ],
      unsubscribeUrl: 'https://blog.bonbon.test/unsubscribe',
    };
  },
  render: (p, { locale }) => {
    const s = t(locale).weeklyDigest;
    return frame({
      locale,
      title: s.subject,
      preheader: s.preheader,
      accent: 'butter',
      unsubscribeUrl: p.unsubscribeUrl,
      content: html`${heading(s.heading)}${spacer(8)}${text(s.intro(p.week), { tone: 'ink2' })}${spacer(24)}${digestList(
        p.items.map((i) => ({ ...i, linkLabel: s.read })),
        { numbered: true },
      )}`,
    });
  },
});
