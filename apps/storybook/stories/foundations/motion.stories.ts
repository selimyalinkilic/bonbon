import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

import { t } from '../../.storybook/copy.js';
import { sampleEasing } from './easing.js';
import { withTokens } from './tokens-source.js';

type Character = 'mechanical' | 'soft' | 'calm';

const meta: Meta<{ character: Character }> = {
  title: 'Foundations/Motion',
  tags: ['!autodocs'],
  args: { character: 'mechanical' },
  argTypes: {
    character: { control: 'inline-radio', options: ['mechanical', 'soft', 'calm'] },
  },
};

export default meta;
type Story = StoryObj<{ character: Character }>;

const DURATION: Record<Character, string> = {
  mechanical: 'var(--bb-dur-base)',
  soft: 'var(--bb-dur-soft)',
  calm: 'var(--bb-dur-calm)',
};
const EASING: Record<Character, string> = {
  mechanical: 'var(--bb-ease-mechanical)',
  soft: 'var(--bb-ease-soft)',
  calm: 'var(--bb-ease-calm)',
};

function curve(value: string): string {
  const points = sampleEasing(value);
  const path = points
    .map(([x, y]) => `${(x * 100).toFixed(1)},${(100 - y * 80).toFixed(1)}`)
    .join(' ');
  return path;
}

const motionStyles = html`
  <style>
    .bb-ball-track {
      position: relative;
      block-size: 2.5rem;
      border: 2px solid var(--bb-line);
      border-radius: var(--bb-radius-pill);
      background: var(--bb-surface);
    }
    .bb-ball {
      position: absolute;
      inset-block: 0.25rem;
      inset-inline-start: 0.25rem;
      inline-size: 1.5rem;
      border: 2px solid var(--bb-line);
      border-radius: var(--bb-radius-pill);
      background: var(--bb-lilac);
    }
    .bb-ball.is-running {
      animation: bb-ball-run var(--bb-demo-dur) var(--bb-demo-ease) both;
    }
    @keyframes bb-ball-run {
      to {
        inset-inline-start: calc(100% - 1.75rem);
      }
    }
    .bb-prim {
      padding: 0.75rem 1.25rem;
      border: 2px solid var(--bb-line);
      border-radius: var(--bb-radius-md);
      background: var(--bb-lilac);
      color: var(--bb-on-pastel);
      font: var(--bb-text-label);
      cursor: pointer;
      box-shadow: var(--bb-shadow-rest);
      transition:
        transform var(--bb-demo-dur) var(--bb-demo-ease),
        box-shadow var(--bb-demo-dur) var(--bb-demo-ease);
    }
    .bb-prim--lift:hover,
    .bb-prim--lift:focus-visible {
      transform: translate(-1px, -1px);
      box-shadow: var(--bb-shadow-hover);
    }
    .bb-prim--press:active {
      transform: translate(4px, 4px);
      box-shadow: var(--bb-shadow-pressed);
    }
    .bb-prim--pop.is-popping {
      animation: bb-pop var(--bb-demo-dur) var(--bb-demo-ease);
    }
    @keyframes bb-pop {
      from {
        transform: scale(0.85);
      }
      to {
        transform: scale(1);
      }
    }
  </style>
`;

export const Playground: Story = {
  render: (args) =>
    withTokens((tokens) => {
      const demo = `--bb-demo-dur: ${DURATION[args.character]}; --bb-demo-ease: ${EASING[args.character]}`;
      const replay = (event: Event) => {
        const scope = (event.currentTarget as HTMLElement).closest('[data-motion-demo]');
        const ball = scope?.querySelector('.bb-ball');
        if (!ball) return;
        ball.classList.remove('is-running');
        void (ball as HTMLElement).offsetWidth;
        ball.classList.add('is-running');
      };
      const pop = (event: Event) => {
        const el = event.currentTarget as HTMLElement;
        el.classList.remove('is-popping');
        void el.offsetWidth;
        el.classList.add('is-popping');
      };
      return html`
        ${motionStyles}
        <div class="bb-f" data-motion-demo style=${demo}>
          <h2>${t('foundations.motion.title')}</h2>
          <p>${t('foundations.motion.character')}: <code>${args.character}</code></p>
          <div class="bb-grid" style="margin-block-end: 1.5rem">
            ${tokens.easing.map(
              (token) => html`
                <div class="bb-card" data-testid="curve-${token.name}">
                  <code>--bb-${token.name}</code>
                  <svg
                    viewBox="0 0 100 100"
                    role="img"
                    aria-label=${token.name}
                    style="inline-size: 100%; block-size: 6rem; overflow: visible"
                  >
                    <polyline
                      points=${curve(String(token.value))}
                      fill="none"
                      stroke="var(--bb-line)"
                      stroke-width="2"
                      vector-effect="non-scaling-stroke"
                    />
                  </svg>
                </div>
              `,
            )}
          </div>
          <div class="bb-ball-track" style="margin-block-end: 0.75rem">
            <span class="bb-ball"></span>
          </div>
          <button type="button" class="bb-prim" @click=${replay}>${t('shell.replay')}</button>
          <div style="display: flex; gap: 1rem; flex-wrap: wrap; margin-block-start: 1.5rem">
            <button type="button" class="bb-prim bb-prim--press">
              ${t('foundations.motion.press')}
            </button>
            <button type="button" class="bb-prim bb-prim--lift">
              ${t('foundations.motion.lift')}
            </button>
            <button type="button" class="bb-prim bb-prim--pop" @click=${pop}>
              ${t('foundations.motion.pop')}
            </button>
          </div>
        </div>
      `;
    }),
};
