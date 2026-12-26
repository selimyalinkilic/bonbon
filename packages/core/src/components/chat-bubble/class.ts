import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import '../loading-dots/index.js';

import { strings } from './chat-bubble.strings.js';
import { styles } from './chat-bubble.styles.js';

/**
 * One message of a conversation.
 *
 * @tag bb-chat-bubble
 * @summary Message with a tail, a name, a time and a picture; dots while somebody writes.
 * @state idle | loading
 * @testid-part base name bubble meta
 * @motion pop when it arrives with `arriving`; the dots hop while somebody writes
 * @since 0.1.0
 * @slot - The message
 * @slot avatar - Picture of the sender, such as a `bb-avatar`
 * @slot meta - Under the bubble, instead of `time` and `status`
 * @csspart base - The wrapper
 * @csspart name - The sender
 * @csspart bubble - The bubble
 * @csspart meta - Time and status
 */
export class BbChatBubble extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    side: { type: String, reflect: true },
    name: { type: String },
    time: { type: String },
    status: { type: String },
    typing: { type: Boolean, reflect: true },
    joined: { type: Boolean, reflect: true },
    arriving: { type: Boolean, reflect: true },
  };

  /** Side of the conversation: `start` for the others, `end` for the reader. */
  declare side: 'start' | 'end';
  /** Who wrote it. */
  declare name: string;
  /** When, as text. */
  declare time: string;
  /** What became of it, for example `Read`. */
  declare status: string;
  /** Dots instead of the message: somebody is writing. */
  declare typing: boolean;
  /** Another message of the same person follows: no tail, and room for the picture stays. */
  declare joined: boolean;
  /** Pops in; for a message that arrives while the page is open. */
  declare arriving: boolean;

  constructor() {
    super();
    this.side = 'start';
    this.name = '';
    this.time = '';
    this.status = '';
    this.typing = false;
    this.joined = false;
    this.arriving = false;
  }

  protected override willUpdate(): void {
    this.setState(this.typing ? 'loading' : 'idle');
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const meta = [this.time, this.status].filter(Boolean).join(' · ');
    return html`<div part="base" data-testid=${testid('base')}>
      <div class="avatar"><slot name="avatar"></slot></div>
      ${
        this.name
          ? html`<div part="name" data-testid=${testid('name')}>${this.name}</div>`
          : nothing
      }
      <div part="bubble" data-testid=${testid('bubble')}>
        ${
          this.typing
            ? html`<bb-loading-dots size="sm" label=${this.t('typing')}></bb-loading-dots>`
            : html`<slot></slot>`
        }
      </div>
      <div part="meta" data-testid=${testid('meta')}><slot name="meta">${meta}</slot></div>
    </div>`;
  }
}
