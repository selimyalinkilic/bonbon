import { html, isServer, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';

import { strings } from './timeline.strings.js';
import { itemStyles, styles } from './timeline.styles.js';

/**
 * One event of a `bb-timeline`.
 *
 * @tag bb-timeline-item
 * @summary Event with a time, a heading and a text beside a marker on the line.
 * @state complete | active | inactive
 * @testid-part base marker line time heading text
 * @motion none
 * @since 0.1.0
 * @slot - The text
 * @slot heading - Heading, when it needs markup
 * @slot time - Time, for example a `<time>` element
 * @slot icon - Icon in the marker
 * @csspart base - The wrapper
 * @csspart marker - The dot on the line
 * @csspart line - The line to the next event
 * @csspart time - The time
 * @csspart heading - The heading
 * @csspart text - The text
 */
export class BbTimelineItem extends BonbonElement {
  static override styles = [BonbonElement.styles, itemStyles];
  static override strings = strings;
  static override properties = {
    heading: { type: String },
    time: { type: String },
    status: { type: String, reflect: true },
  };

  /** Heading; the slot of the same name takes markup. */
  declare heading: string;
  /** When it happened, as text. */
  declare time: string;
  /** Where it stands: `done`, `current`, or `upcoming` with an empty marker and a dashed line. */
  declare status: 'done' | 'current' | 'upcoming';

  constructor() {
    super();
    this.heading = '';
    this.time = '';
    this.status = 'done';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // Client only: the SSR markup carries no role on a custom element.
    if (!isServer && !this.hasAttribute('role')) this.setAttribute('role', 'listitem');
  }

  protected override willUpdate(): void {
    this.setState(
      this.status === 'current' ? 'active' : this.status === 'upcoming' ? 'inactive' : 'complete',
    );
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const said = this.status === 'current' || this.status === 'upcoming' ? this.status : '';
    return html`<div part="base" data-testid=${testid('base')}>
      <div class="rail" aria-hidden="true">
        <span part="marker" data-testid=${testid('marker')}><slot name="icon"></slot></span
        ><span part="line" data-testid=${testid('line')}></span>
      </div>
      <div class="content">
        <div part="time" data-testid=${testid('time')}><slot name="time">${this.time}</slot></div>
        <div part="heading" data-testid=${testid('heading')}>
          <slot name="heading">${this.heading}</slot
          >${said ? html`<span class="sr">, ${this.t(said)}</span>` : nothing}
        </div>
        <div part="text" data-testid=${testid('text')}><slot></slot></div>
      </div>
    </div>`;
  }
}

/**
 * What happened, in order, along a line.
 *
 * @tag bb-timeline
 * @summary List of events along a line, on one side or on both in turn.
 * @state idle
 * @testid-part base
 * @motion none
 * @since 0.1.0
 * @slot - The `bb-timeline-item` elements
 * @csspart base - The list
 */
export class BbTimeline extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    align: { type: String, reflect: true },
    label: { type: String },
  };

  /** Where the events stand: all after the line, or on both sides in turn when there is room. */
  declare align: 'start' | 'alternate';
  /** Accessible name of the list. */
  declare label: string;

  constructor() {
    super();
    this.align = 'start';
    this.label = '';
  }

  protected override willUpdate(): void {
    this.setState('idle');
  }

  override render() {
    return html`<div
      part="base"
      role=${ifDefined(this.served ? undefined : 'list')}
      aria-label=${ifDefined(this.served ? undefined : this.label || this.t('label'))}
      data-testid=${ifDefined(this.testIdFor('base'))}
    >
      <slot></slot>
    </div>`;
  }
}
