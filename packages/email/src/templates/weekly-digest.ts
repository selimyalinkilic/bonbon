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
  sample: () => ({
    week: '2026-12-07',
    items: [
      {
        title: 'A new theme palette',
        meta: '3 min read',
        text: 'How pastel colors behave in the dark theme.',
        href: 'https://blog.bonbon.test/palette',
      },
      {
        title: 'Accessibility notes',
        meta: '5 min read',
        text: 'A short roundup on focus rings and contrast.',
        href: 'https://blog.bonbon.test/a11y',
      },
      {
        title: 'Release announcement',
        meta: '2 min read',
        text: 'This week\u2019s component updates.',
        href: 'https://blog.bonbon.test/release',
      },
    ],
    unsubscribeUrl: 'https://blog.bonbon.test/unsubscribe',
  }),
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
