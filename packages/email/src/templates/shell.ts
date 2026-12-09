import { container, divider, emailDocument, footer, header, spacer } from '../components.js';
import { type Child, type SafeHtml, html } from '../html.js';
import { type Accent, type Locale, light } from '../tokens.js';
import { t } from './strings.js';

/** Shared frame: header band, padded content column, footer. */
export function frame(opts: {
  locale: Locale;
  title: string;
  preheader: string;
  accent?: Accent;
  content: Child;
  unsubscribeUrl: string;
}): SafeHtml {
  const c = t(opts.locale).common;
  const body = container(
    html`${header({ wordmark: c.wordmark, accent: opts.accent ?? 'lilac' })}
      <table
        role="presentation"
        cellpadding="0"
        cellspacing="0"
        border="0"
        width="100%"
        class="bb-surface"
        bgcolor="${light.surface}"
      >
        <tr>
          <td class="bb-surface bb-pad" style="padding:32px 24px;">${opts.content}</td>
        </tr>
      </table>
      ${divider()}
      ${footer({
        address: c.address,
        unsubscribeLabel: c.unsubscribe,
        unsubscribeUrl: opts.unsubscribeUrl,
        smallPrint: c.smallPrint,
      })}${spacer(8)}`,
  );
  return emailDocument({
    lang: opts.locale,
    title: opts.title,
    preheader: opts.preheader,
    label: opts.title,
    body,
  });
}
