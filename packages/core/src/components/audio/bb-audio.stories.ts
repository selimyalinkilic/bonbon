import { html } from 'lit';

import './index.js';

/** Two seconds of a tone as a WAV file, so the stories need no file of their own. */
function tone(): string {
  const rate = 8000;
  const size = rate * 2;
  const file = new DataView(new ArrayBuffer(44 + size));
  const text = (at: number, value: string) =>
    [...value].forEach((char, i) => file.setUint8(at + i, char.charCodeAt(0)));
  text(0, 'RIFF');
  file.setUint32(4, 36 + size, true);
  text(8, 'WAVEfmt ');
  file.setUint32(16, 16, true);
  file.setUint16(20, 1, true);
  file.setUint16(22, 1, true);
  file.setUint32(24, rate, true);
  file.setUint32(28, rate, true);
  file.setUint16(32, 1, true);
  file.setUint16(34, 8, true);
  text(36, 'data');
  file.setUint32(40, size, true);
  for (let i = 0; i < size; i += 1) {
    const loud = Math.abs(Math.sin((i / size) * Math.PI * 5));
    file.setUint8(44 + i, 128 + Math.round(90 * loud * Math.sin((i / rate) * 440 * Math.PI * 2)));
  }
  let binary = '';
  new Uint8Array(file.buffer).forEach((byte) => (binary += String.fromCharCode(byte)));
  return `data:audio/wav;base64,${btoa(binary)}`;
}

const src = tone();
const peaks = '0.1,0.3,0.6,0.9,0.7,0.4,0.2,0.5,0.8,1,0.8,0.5,0.6,0.3,0.1,0.2,0.6,0.9,0.7,0.5';
const row = 'display:grid;grid-template-columns:minmax(0, 40rem);gap:var(--bb-space-5)';
const file = html`<audio controls preload="metadata" src=${src}></audio>`;

const player = html`<bb-audio heading="Two seconds" description="A tone" peaks=${peaks} speed
  >${file}</bb-audio
>`;

export default {
  title: 'Components/Audio',
  component: 'bb-audio',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-audio data-testid="it" heading="Two seconds" description="A tone">${file}</bb-audio>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-audio heading="Everything" waveform skip="1" speed download>${file}</bb-audio>
      <bb-audio label="Voice note" peaks=${peaks} no-volume>${file}</bb-audio>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      ${['mint', 'peach', 'sky'].map((accent) => html`<div data-accent=${accent}>${player}</div>`)}
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      ${player}<bb-audio heading="Gone"
        ><audio controls src="data:audio/wav,none"></audio
      ></bb-audio>
    </div>`,
};

export const Sizes = {
  render: () => html`<div style="max-inline-size:18rem">${player}</div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      ${['mechanical', 'soft', 'calm', 'reduced'].map(
        (motion) => html`<div data-motion=${motion}>${player}</div>`,
      )}
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div
      style="display:grid;grid-template-columns:repeat(auto-fit, minmax(min(100%, 20rem), 1fr))"
    >
      ${['light', 'dark'].map(
        (theme) =>
          html`<div
            data-theme=${theme}
            style="min-inline-size:0;padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
          >
            ${player}
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { heading: 'Two seconds', skip: 1, speed: true, download: false, noVolume: false },
  argTypes: { skip: { control: 'number' } },
  render: (args: Record<string, unknown>) =>
    html`<bb-audio
      heading=${args['heading'] as string}
      skip=${args['skip'] as number}
      ?speed=${args['speed'] as boolean}
      ?download=${args['download'] as boolean}
      ?no-volume=${args['noVolume'] as boolean}
      waveform
      >${file}</bb-audio
    >`,
};
