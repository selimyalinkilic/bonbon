import { badge, button, heading, keyValue, receipt, spacer, text } from '../components.js';
import { html } from '../html.js';
import { defineTemplate } from '../template.js';
import { frame } from './shell.js';
import { t } from './strings.js';

export interface ReceiptTemplateProps {
  orderNo: string;
  date: string;
  items: readonly { label: string; value: string }[];
  shipping: string;
  total: string;
  orderUrl: string;
  unsubscribeUrl: string;
}

export const receiptTemplate = defineTemplate<ReceiptTemplateProps>({
  name: 'receipt',
  sample: (locale) => ({
    orderNo: 'ORN-1042',
    date: '2026-12-01',
    items:
      locale === 'tr'
        ? [
            { label: 'Defter, A5 (2 adet)', value: '120,00 TL' },
            { label: 'Kalem seti', value: '85,50 TL' },
            { label: 'Ataç kutusu', value: '24,50 TL' },
          ]
        : [
            { label: 'Notebook, A5 (2 pcs)', value: '120.00 TRY' },
            { label: 'Pen set', value: '85.50 TRY' },
            { label: 'Paper clip box', value: '24.50 TRY' },
          ],
    shipping: locale === 'tr' ? '30,00 TL' : '30.00 TRY',
    total: locale === 'tr' ? '260,00 TL' : '260.00 TRY',
    orderUrl: 'https://shop.bonbon.test/orders/1042',
    unsubscribeUrl: 'https://shop.bonbon.test/unsubscribe',
  }),
  render: (p, { locale }) => {
    const s = t(locale).receipt;
    return frame({
      locale,
      title: s.subject,
      preheader: s.preheader,
      accent: 'mint',
      unsubscribeUrl: p.unsubscribeUrl,
      content: html`${badge('Örnek Kırtasiye', 'butter')}${spacer(12)}${heading(s.heading)}${spacer(12)}${text(s.body)}${spacer(16)}${keyValue(
        [
          { label: s.order, value: p.orderNo },
          { label: s.date, value: p.date },
        ],
      )}${spacer(16)}${receipt({
        rows: [...p.items, { label: s.shipping, value: p.shipping }],
        total: { label: s.total, value: p.total },
      })}${spacer(24)}${button({ label: s.cta, href: p.orderUrl, accent: 'mint' })}`,
    });
  },
});
