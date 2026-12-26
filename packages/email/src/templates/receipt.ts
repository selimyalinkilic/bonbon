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
  sample: () => ({
    orderNo: 'ORD-1042',
    date: '2026-12-01',
    items: [
      { label: 'Notebook, A5 (2 pcs)', value: '120.00 EUR' },
      { label: 'Pen set', value: '85.50 EUR' },
      { label: 'Paper clip box', value: '24.50 EUR' },
    ],
    shipping: '30.00 EUR',
    total: '260.00 EUR',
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
      content: html`${badge(s.shop, 'butter')}${spacer(12)}${heading(s.heading)}${spacer(12)}${text(s.body)}${spacer(16)}${keyValue(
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
