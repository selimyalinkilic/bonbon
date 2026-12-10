import { type Child, type SafeHtml, html, join, raw, safeUrl, toMarkup } from './html.js';
import { baseCss, embeddedCss } from './style.js';
import { ACCENTS, type Accent, type Locale, light, radius } from './tokens.js';

const TABLE = 'role="presentation" cellpadding="0" cellspacing="0" border="0"';
const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Figtree:wght@400;700&family=Gabarito:wght@700&family=JetBrains+Mono:wght@700&display=swap';

const px = (n: number) => `${n}px`;

/** A one-cell table: the building block every other component stacks. */
function cell(
  inner: Child,
  opts: {
    cls?: string;
    tdCls?: string;
    style?: string;
    tdStyle?: string;
    bg?: string;
    align?: 'left' | 'center' | 'right';
    width?: string;
  } = {},
): SafeHtml {
  const attr = (name: string, value: string | undefined) => (value ? ` ${name}="${value}"` : '');
  const tableAttrs = `${TABLE} width="${opts.width ?? '100%'}"${attr('class', opts.cls)}${attr('style', opts.style)}`;
  const tdAttrs = `${attr('bgcolor', opts.bg)}${attr('align', opts.align)}${attr('class', opts.tdCls)}${attr('style', opts.tdStyle)}`;
  return html`<table ${raw(tableAttrs)}><tr><td${raw(tdAttrs)}>${inner}</td></tr></table>`;
}

export interface EmailDocumentProps {
  lang: Locale;
  title: string;
  /** Inbox preview text. */
  preheader?: string;
  /** Accessible name of the message wrapper. */
  label?: string;
  body: Child;
  /** Web font stylesheet for clients that load it (Apple Mail, iOS); `false` disables. */
  fontsUrl?: string | false;
}

export function preheader(text: string): SafeHtml {
  const pad = raw('&#847;&zwnj;&nbsp;'.repeat(40));
  return html`<div
    style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;"
  >
    ${text}${pad}
  </div>`;
}

export function emailDocument(props: EmailDocumentProps): SafeHtml {
  const fonts = props.fontsUrl === false ? '' : (props.fontsUrl ?? FONTS_URL);
  const root = raw(
    `<html lang="${props.lang}" dir="ltr" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">`,
  );
  return html`<!DOCTYPE html>
${root}
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting" content="">
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${props.title}</title>
${raw('<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><style>table,td,th{border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt;}</style><![endif]-->')}
${fonts ? raw(`<!--[if !mso]><!--><link rel="stylesheet" href="${fonts}"><!--<![endif]-->`) : ''}
<style>${raw(baseCss)}</style>
<style data-embed>${raw(embeddedCss())}</style>
</head>
<body class="bb-body bb-bg">
${props.preheader ? preheader(props.preheader) : ''}
<div role="article" aria-roledescription="email" aria-label="${props.label ?? props.title}" lang="${props.lang}">
<table ${raw(TABLE)} width="100%" class="bb-bg" bgcolor="${light.bg}"><tr><td align="center" class="bb-pad" style="padding:24px 8px;">
${props.body}
</td></tr></table>
</div>
</body>
</html>`;
}

/** 600px centered column, fluid on mobile, with an Outlook ghost table. */
export function container(children: Child): SafeHtml {
  return html`${raw(`<!--[if mso]><table ${TABLE} align="center" width="600"><tr><td><![endif]-->`)}
    <table
      ${raw(TABLE)}
      class="bb-container"
      align="center"
      width="600"
      style="width:100%;max-width:600px;"
    >
      <tr>
        <td>${children}</td>
      </tr>
    </table>
    ${raw('<!--[if mso]></td></tr></table><![endif]-->')}`;
}

export function section(
  children: Child,
  opts: { bg?: 'bg' | 'surface'; padding?: number } = {},
): SafeHtml {
  const cls = opts.bg === 'surface' ? 'bb-surface' : 'bb-bg';
  const bg = opts.bg === 'surface' ? light.surface : light.bg;
  const pad = opts.padding ?? 24;
  return cell(children, { tdCls: `${cls} bb-pad`, bg, tdStyle: `padding:${px(pad)};` });
}

export function spacer(height = 16): SafeHtml {
  return html`<table ${raw(TABLE)} width="100%">
    <tr>
      <td
        height="${height}"
        style="height:${px(height)};line-height:${px(height)};font-size:1px;mso-line-height-rule:exactly;"
      >
        &nbsp;
      </td>
    </tr>
  </table>`;
}

export function divider(): SafeHtml {
  return html`<table ${raw(TABLE)} width="100%">
    <tr>
      <td class="bb-rule bb-line" height="2" style="height:2px;">&nbsp;</td>
    </tr>
  </table>`;
}

export interface HeaderProps {
  wordmark: string;
  logoUrl?: string;
  /** Alt text of the logo (decorative when the wordmark sits next to it). */
  logoAlt?: string;
  accent?: Accent;
}

export function header(props: HeaderProps): SafeHtml {
  const accent = props.accent ?? 'lilac';
  const logo = props.logoUrl
    ? html`<img
        src="${safeUrl(props.logoUrl)}"
        alt="${props.logoAlt ?? ''}"
        width="32"
        height="32"
        style="display:inline-block;vertical-align:middle;border:0;margin-right:8px;"
      /> `
    : '';
  return cell(html`${logo}<span class="bb-wordmark bb-onpastel">${props.wordmark}</span>`, {
    tdCls: 'bb-pad bb-line bb-onpastel',
    bg: light[accent],
    tdStyle: `background-color:${light[accent]};padding:16px 24px;border-bottom-style:solid;border-bottom-width:2px;`,
  });
}

export function heading(text: string, level: 1 | 2 = 1): SafeHtml {
  return level === 1
    ? html`<h1 class="bb-h1 bb-ink">${text}</h1>`
    : html`<h2 class="bb-h2 bb-ink">${text}</h2>`;
}

export function text(
  children: Child,
  opts: { tone?: 'ink' | 'ink2'; small?: boolean; align?: 'left' | 'center' } = {},
): SafeHtml {
  const cls = `${opts.small ? 'bb-small' : 'bb-p'} ${opts.tone === 'ink2' ? 'bb-ink2' : 'bb-ink'}`;
  const style = opts.align ? ` style="text-align:${opts.align};"` : '';
  return html`<p ${raw(`class="${cls}"${style}`)}>${children}</p>`;
}

export function link(label: string, href: string): SafeHtml {
  return html`<a href="${safeUrl(href)}" class="bb-link bb-ink" style="color:${light.ink};"
    >${label}</a
  >`;
}

export interface ButtonProps {
  label: string;
  href: string;
  accent?: Accent;
  /** VML width in px; estimated from the label when omitted. */
  width?: number;
  align?: 'left' | 'center';
}

const BUTTON_HEIGHT = 48;

export function button(props: ButtonProps): SafeHtml {
  const fill = light[props.accent ?? 'lilac'];
  const href = safeUrl(props.href);
  const width = props.width ?? Math.max(160, props.label.length * 10 + 56);
  const arc = Math.round((radius.md / BUTTON_HEIGHT) * 100);
  const vml = `<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${href}" style="height:${BUTTON_HEIGHT}px;v-text-anchor:middle;width:${width}px;" arcsize="${arc}%" strokecolor="${light.line}" strokeweight="2px" fillcolor="${fill}"><w:anchorlock/><center style="color:${light['on-pastel']};font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:bold;">${escapeVml(props.label)}</center></v:roundrect><![endif]-->`;
  const anchor = html`<a
    href="${href}"
    class="bb-btn bb-btn-block bb-line bb-onpastel"
    style="background-color:${fill};color:${light['on-pastel']};padding:12px 24px;"
    >${props.label}</a
  >`;
  return html`<table ${raw(TABLE)}${raw(props.align === 'center' ? ' align="center"' : '')}>
    <tr>
      <td style="mso-padding-alt:0;">
        ${raw(vml)}${raw('<!--[if !mso]><!-->')}${anchor}${raw('<!--<![endif]-->')}
      </td>
    </tr>
  </table>`;
}

function escapeVml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function buttonGroup(buttons: readonly SafeHtml[]): SafeHtml {
  const cells = buttons.map(
    (b, i) =>
      html`<td
        class="bb-stack${i < buttons.length - 1 ? ' bb-stack-gap' : ''}"
        valign="top"
        style="${i < buttons.length - 1 ? 'padding-right:12px;' : ''}"
      >
        ${b}
      </td>`,
  );
  return html`<table ${raw(TABLE)}>
    <tr>
      ${cells}
    </tr>
  </table>`;
}

export function card(children: Child, opts: { accent?: Accent } = {}): SafeHtml {
  const fill = opts.accent ? light[opts.accent] : light.surface;
  const cls = opts.accent ? 'bb-card bb-line' : 'bb-card bb-line bb-surface';
  // The pastel fill does not change in dark mode, so the text on it must not follow `.bb-ink`
  // (which dark mode turns light). `.bb-onpastel` keeps the dark ink; a descendant selector
  // would do it in CSS, but Gmail mobile and Outlook do not support those (caniemail).
  const inner = opts.accent
    ? raw(toMarkup(children).replace(/(?<![\w-])bb-ink2?(?![\w-])/g, 'bb-onpastel'))
    : children;
  return html`<table ${raw(TABLE)} width="100%">
    <tr>
      <td style="padding:0 ${4}px ${4}px 0;">
        <table
          ${raw(TABLE)}
          width="100%"
          class="${cls}"
          bgcolor="${fill}"
          style="background-color:${fill};"
        >
          <tr>
            <td class="${opts.accent ? 'bb-onpastel' : ''}" style="padding:20px;">${inner}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>`;
}

export function badge(label: string, accent: Accent = 'butter'): SafeHtml {
  return html`<table ${raw(TABLE)}>
    <tr>
      <td
        class="bb-badge bb-line bb-onpastel"
        bgcolor="${light[accent]}"
        style="background-color:${light[accent]};padding:3px 12px;"
      >
        ${label}
      </td>
    </tr>
  </table>`;
}

export function summaryRow(
  label: string,
  value: string,
  opts: { strong?: boolean } = {},
): SafeHtml {
  const weight = opts.strong ? 'font-weight:700;' : '';
  return html`<tr>
    <td class="bb-p bb-ink2" style="padding:6px 0;${weight}">${label}</td>
    <td align="right" class="bb-mono bb-ink" style="padding:6px 0;${weight}white-space:nowrap;">
      ${value}
    </td>
  </tr>`;
}

export interface ReceiptProps {
  rows: readonly { label: string; value: string }[];
  total: { label: string; value: string };
}

export function receipt(props: ReceiptProps): SafeHtml {
  return html`<table ${raw(TABLE)} width="100%">
    ${props.rows.map((r) => summaryRow(r.label, r.value))}
    <tr>
      <td colspan="2" class="bb-rule bb-line" height="2" style="height:2px;">&nbsp;</td>
    </tr>
    ${summaryRow(props.total.label, props.total.value, { strong: true })}
  </table>`;
}

export function keyValue(items: readonly { label: string; value: string }[]): SafeHtml {
  const rows = items.map(
    (it) =>
      html`<tr>
        <td class="bb-small bb-ink2" width="40%" valign="top" style="padding:4px 12px 4px 0;">
          ${it.label}
        </td>
        <td class="bb-small bb-ink" valign="top" style="padding:4px 0;font-weight:700;">
          ${it.value}
        </td>
      </tr>`,
  );
  return html`<table ${raw(TABLE)} width="100%">
    ${rows}
  </table>`;
}

export function codeBlock(code: string): SafeHtml {
  return card(html`<div class="bb-code bb-ink" style="text-align:center;">${code}</div>`);
}

export interface DigestItem {
  title: string;
  meta: string;
  text: string;
  href: string;
  linkLabel: string;
}

export function digestList(
  items: readonly DigestItem[],
  opts: { numbered?: boolean } = {},
): SafeHtml {
  const rows = items.map((item, i) => {
    const fill = light[ACCENTS[i % ACCENTS.length] as Accent];
    const marker = opts.numbered ? String(i + 1) : '&nbsp;';
    return html`<tr>
      <td width="40" valign="top" style="padding:2px 12px 16px 0;">
        <table ${raw(TABLE)}>
          <tr>
            <td
              align="center"
              width="28"
              height="28"
              bgcolor="${fill}"
              class="bb-label bb-line bb-onpastel"
              style="width:28px;height:28px;background-color:${fill};border:2px solid ${light.line};border-radius:${radius.pill}px;"
            >
              ${raw(marker)}
            </td>
          </tr>
        </table>
      </td>
      <td valign="top" style="padding:0 0 16px 0;">
        ${heading(item.title, 2)}${text(item.meta, { tone: 'ink2', small: true })}${text(item.text)}${text(link(item.linkLabel, item.href), { small: true })}
      </td>
    </tr>`;
  });
  return html`<table ${raw(TABLE)} width="100%">
    ${rows}
  </table>`;
}

export interface FooterProps {
  address: string;
  unsubscribeLabel: string;
  unsubscribeUrl: string;
  smallPrint: string;
}

export function footer(props: FooterProps): SafeHtml {
  return section(
    html`${text(props.smallPrint, { tone: 'ink2', small: true })}${spacer(8)}${text(props.address, { tone: 'ink2', small: true })}${spacer(8)}${text(link(props.unsubscribeLabel, props.unsubscribeUrl), { small: true })}`,
  );
}

export function socialRow(links: readonly { label: string; href: string }[]): SafeHtml {
  return text(
    join(
      links.map((l) => link(l.label, l.href)),
      raw(' &middot; '),
    ),
    { small: true },
  );
}
