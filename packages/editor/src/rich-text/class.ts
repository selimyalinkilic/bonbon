import { BonbonElement } from 'bonbon-ui/internal';
import { css, html, nothing, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { Mark, Node } from 'prosemirror-model';

import { read, type Content } from '../schema.js';
import { textStyles } from '../text.styles.js';

type Piece = TemplateResult | string | typeof nothing;

const children = (node: Node): Piece[] => node.children.map(show);

const MARKS: Record<string, (inner: Piece, mark: Mark) => Piece> = {
  link: (inner, mark) =>
    html`<a href=${mark.attrs['href'] as string} rel="noopener nofollow">${inner}</a>`,
  strong: (inner) => html`<strong>${inner}</strong>`,
  em: (inner) => html`<em>${inner}</em>`,
  underline: (inner) => html`<u>${inner}</u>`,
  strike: (inner) => html`<s>${inner}</s>`,
  code: (inner) => html`<code>${inner}</code>`,
};

const NODES: Record<string, (node: Node) => Piece> = {
  paragraph: (node) => html`<p>${children(node)}</p>`,
  heading: (node) =>
    node.attrs['level'] === 3 ? html`<h3>${children(node)}</h3>` : html`<h2>${children(node)}</h2>`,
  blockquote: (node) => html`<blockquote>${children(node)}</blockquote>`,
  code_block: (node) => html`<pre tabindex="0"><code>${node.textContent}</code></pre>`,
  horizontal_rule: () => html`<hr />`,
  bullet_list: (node) =>
    html`<ul>
      ${children(node)}
    </ul>`,
  ordered_list: (node) =>
    html`<ol>
      ${children(node)}
    </ol>`,
  list_item: (node) => html`<li>${children(node)}</li>`,
  hard_break: () => html`<br />`,
};

/** Every element is written out above, so nothing in the content can become markup. */
function show(node: Node): Piece {
  if (node.isText)
    return node.marks.reduceRight<Piece>(
      (inner, mark) => MARKS[mark.type.name]?.(inner, mark) ?? inner,
      node.text ?? '',
    );
  return NODES[node.type.name]?.(node) ?? nothing;
}

/**
 * Shows a text of `bb-editor`, also on the server.
 *
 * @tag bb-rich-text
 * @summary Viewer for the JSON of bb-editor that never writes foreign HTML.
 * @state idle | invalid
 * @testid-part base
 * @motion none
 * @since 0.1.0
 * @csspart base - The text
 */
export class BbRichText extends BonbonElement {
  static override styles = [
    BonbonElement.styles,
    textStyles,
    css`
      :host {
        display: block;
      }
    `,
  ];
  static override properties = { value: { type: String } };

  /** The content, as JSON or as its text. One that is not allowed is not shown at all. */
  declare value: string | Content;

  #doc: Node | undefined;

  constructor() {
    super();
    this.value = '';
  }

  protected override willUpdate(): void {
    this.#doc = this.value ? read(this.value) : undefined;
    this.setState(this.value && !this.#doc ? 'invalid' : 'idle');
  }

  override render() {
    return html`<div part="base" class="text" data-testid=${ifDefined(this.testIdFor('base'))}>
      ${this.#doc ? children(this.#doc) : nothing}
    </div>`;
  }
}
