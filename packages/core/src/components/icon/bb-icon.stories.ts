import { html, LitElement, type TemplateResult } from 'lit';
import { keyed } from 'lit/directives/keyed.js';

import { setupIconDemo } from './icon-demo.js';

setupIconDemo();

const ANIMATIONS = [
  { animation: 'draw', name: 'check', trigger: 'always', hint: 'stroke draws on' },
  { animation: 'flip', name: 'chevron-down', trigger: 'hover', hint: 'rotates 180' },
  { animation: 'shake', name: 'bell', trigger: 'hover', hint: 'rings' },
  { animation: 'spin', name: 'loader', trigger: 'always', hint: 'loops' },
  { animation: 'pop', name: 'sparkle', trigger: 'always', hint: 'scales in' },
  { animation: 'press', name: 'plus', trigger: 'none', hint: 'nudges with the button' },
] as const;

const pastels = ['lilac', 'mint', 'peach', 'sky', 'butter', 'pink'];

const layout = html`<style>
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--bb-space-4, 1rem);
    padding: var(--bb-space-4, 1rem);
    color: var(--bb-ink);
  }
  .cell {
    display: grid;
    justify-items: center;
    gap: var(--bb-space-2, 0.5rem);
    font: var(--bb-text-label);
  }
  .tile {
    display: grid;
    place-items: center;
    inline-size: 3.5rem;
    block-size: 3.5rem;
    border: 2px solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
  }
  .demo-button {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    border: 2px solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-lilac);
    color: var(--bb-on-pastel);
    font: var(--bb-text-label);
    cursor: pointer;
  }
</style>`;

interface Args {
  name: string;
  size: string;
  label: string;
  animation: string;
  trigger: string;
  flipped: boolean;
}

export default {
  title: 'Components/Icon',
  component: 'bb-icon',
  args: {
    name: 'check',
    size: 'lg',
    label: '',
    animation: 'none',
    trigger: 'none',
    flipped: false,
  },
  argTypes: {
    name: { control: 'text' },
    size: { control: 'text' },
    label: { control: 'text' },
    animation: {
      control: 'select',
      options: ['none', 'draw', 'flip', 'shake', 'spin', 'pop', 'press'],
    },
    trigger: { control: 'select', options: ['none', 'hover', 'active', 'state', 'always'] },
    flipped: { control: 'boolean' },
  },
};

export const Default = {
  render: (a: Args) =>
    html`<div class="row">
      ${layout}
      <bb-icon
        data-testid="icon"
        name=${a.name}
        size=${a.size}
        label=${a.label}
        animation=${a.animation}
        trigger=${a.trigger}
        ?flipped=${a.flipped}
      ></bb-icon>
    </div>`,
};

export const Variants = {
  render: () =>
    html`<div class="row">
      ${layout}
      ${['check', 'plus', 'minus', 'close', 'search', 'bell', 'sparkle', 'sun', 'moon'].map(
        (name) =>
          html`<div class="cell">
            <div class="tile"><bb-icon name=${name} size="lg"></bb-icon></div>
            ${name}
          </div>`,
      )}
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div class="row">
      ${layout}
      ${pastels.map(
        (accent) =>
          html`<div
            class="tile"
            style="background: var(--bb-${accent}); color: var(--bb-on-pastel)"
          >
            <bb-icon name="heart" size="lg"></bb-icon>
          </div>`,
      )}
    </div>`,
};

export const States = {
  render: () =>
    html`<div class="row">
      ${layout}
      <div class="cell"><bb-icon name="info" size="lg"></bb-icon>decorative</div>
      <div class="cell"><bb-icon name="info" size="lg" label="Bilgi"></bb-icon>label</div>
      <div class="cell">
        <bb-icon name="no-such-icon" size="lg" data-testid="missing"></bb-icon>missing
      </div>
      <div class="cell"><bb-icon name="success" size="lg"></bb-icon>success (alias)</div>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div class="row">
      ${layout}
      ${['sm', 'md', 'lg', 'xl', '3rem'].map(
        (size) => html`<div class="cell"><bb-icon name="star" size=${size}></bb-icon>${size}</div>`,
      )}
    </div>`,
};

/** Replay re-creates the icons; `state` icons are toggled with `data-on` like a parent would. */
class IconMotion extends LitElement {
  static override properties = { run: { state: true }, on: { state: true } };
  declare run: number;
  declare on: boolean;
  only: string | undefined;
  constructor() {
    super();
    this.run = 0;
    this.on = false;
  }
  protected override createRenderRoot() {
    return this;
  }
  override render(): TemplateResult {
    const items = ANIMATIONS.filter((i) => !this.only || i.animation === this.only);
    return html`<div class="row">
      ${layout}
      ${items.map(
        (i) =>
          html`<div class="cell" data-testid="motion-${i.animation}">
            ${
              i.animation === 'press'
                ? html`<button class="demo-button" type="button">
                    <bb-icon name=${i.name} animation="press" size="lg"></bb-icon>Bas
                  </button>`
                : keyed(
                    this.run,
                    html`<div class="tile">
                      <bb-icon
                        name=${i.name}
                        size="xl"
                        animation=${i.animation}
                        trigger=${this.on ? 'state' : i.trigger}
                        ?data-on=${this.on}
                      ></bb-icon>
                    </div>`,
                  )
            }
            ${i.animation} (${i.trigger}): ${i.hint}
          </div>`,
      )}
      <button class="demo-button" type="button" @click=${() => this.run++} data-testid="replay">
        Yeniden oynat
      </button>
      <button
        class="demo-button"
        type="button"
        @click=${() => (this.on = !this.on)}
        data-testid="toggle-state"
      >
        data-on
      </button>
    </div>`;
  }
}
if (!customElements.get('bb-icon-motion-demo'))
  customElements.define('bb-icon-motion-demo', IconMotion);

const motion = (only?: string) => ({
  render: () => {
    const el = document.createElement('bb-icon-motion-demo') as IconMotion;
    el.only = only;
    return el;
  },
});

export const Motion = motion();
export const Draw = motion('draw');
export const Flip = motion('flip');
export const Shake = motion('shake');
export const Spin = motion('spin');
export const Pop = motion('pop');
export const Press = motion('press');

export const DarkMode = {
  render: () =>
    html`<div class="row">
      ${layout}
      ${['light', 'dark'].map(
        (theme) =>
          html`<div
            data-theme=${theme}
            class="tile"
            style="color: var(--bb-ink); background: var(--bb-bg)"
          >
            <bb-icon name="moon" size="lg"></bb-icon>
          </div>`,
      )}
    </div>`,
};

export const Playground = Default;
