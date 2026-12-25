import { html } from 'lit';
// Storybook types are not a dependency of core; stories are plain objects.

import { animateLayout, celebrate, staggerIndex, themeReveal } from './js/index.js';

const meta = { title: 'Motion/JS helpers', tags: ['!autodocs'] };
export default meta;

export const AnimateLayout = {
  render: () => html`
    <div>
      <button
        data-testid="shuffle"
        @click=${(e: Event) => {
          const list = (e.currentTarget as HTMLElement).nextElementSibling as HTMLElement;
          void animateLayout(list, () => list.append(list.firstElementChild!));
        }}
      >
        Shuffle
      </button>
      <ul
        data-testid="list"
        style="display:grid;gap:8px;padding:0;list-style:none;max-inline-size:200px"
      >
        ${['Apple', 'Pear', 'Kiraz', 'Erik'].map(
          (n) =>
            html`<li style="border:2px solid var(--bb-ink);padding:8px;border-radius:12px">
              ${n}
            </li>`,
        )}
      </ul>
    </div>
  `,
};

export const Celebrate = {
  render: () => html`
    <button
      data-testid="celebrate"
      @click=${(e: Event) => void celebrate(e.currentTarget as Element)}
    >
      Celebrate
    </button>
  `,
};

export const ThemeReveal = {
  render: () => html`
    <button
      data-testid="reveal"
      @click=${(e: MouseEvent) =>
        void themeReveal(e.clientX, e.clientY, () => {
          const root = document.documentElement;
          root.setAttribute(
            'data-theme',
            root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark',
          );
        })}
    >
      Change the theme
    </button>
  `,
};

export const StaggerIndex = {
  render: () => html`
    <div data-testid="stagger" style="display:flex;gap:8px">
      ${[1, 2, 3, 4].map((n) => html`<span class="bb-card">${n}</span>`)}
    </div>
  `,
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector('[data-testid="stagger"]');
    if (el) staggerIndex(el);
  },
};
