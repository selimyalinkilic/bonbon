import { html, LitElement, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';

import icons from '@bonbon-ui/icons/icons.json' with { type: 'json' };

import { closestLang } from '../../internal/i18n.js';

import { setupIconDemo } from './icon-demo.js';

setupIconDemo();

interface Entry {
  name: string;
  tags: readonly string[];
  categories: readonly string[];
  of?: string;
}

const entries: Entry[] = [...icons.icons, ...(icons.aliases as unknown as Entry[])].sort((a, b) =>
  a.name.localeCompare(b.name),
);

const copy = {
  tr: {
    search: 'Simge ara (ad veya etiket)',
    size: 'Boyut',
    animation: 'Animasyon',
    color: 'Renk',
    none: 'yok',
    ink: 'metin',
    copied: 'Kopyalandı',
    count: (n: number) => `${n} simge`,
    empty: 'Eşleşen simge yok',
    snippet: 'Kullanım',
  },
  en: {
    search: 'Search icons (name or tag)',
    size: 'Size',
    animation: 'Animation',
    color: 'Color',
    none: 'none',
    ink: 'text',
    copied: 'Copied',
    count: (n: number) => `${n} icons`,
    empty: 'No matching icon',
    snippet: 'Usage',
  },
} as const;

const fold = (s: string): string =>
  s.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i');

const camel = (name: string): string =>
  'icon' +
  name
    .split('-')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');

/** Story-only element: searchable grid of every icon. */
class IconGallery extends LitElement {
  static override properties = {
    query: { state: true },
    size: { state: true },
    animation: { state: true },
    color: { state: true },
    picked: { state: true },
    copied: { state: true },
  };
  declare query: string;
  declare size: string;
  declare animation: string;
  declare color: string;
  declare picked: string;
  declare copied: boolean;
  constructor() {
    super();
    this.query = '';
    this.size = 'lg';
    this.animation = 'none';
    this.color = 'ink';
    this.picked = '';
    this.copied = false;
  }
  protected override createRenderRoot() {
    return this;
  }
  get #t() {
    return closestLang(this) === 'en' ? copy.en : copy.tr;
  }
  #matches(): Entry[] {
    const terms = fold(this.query).split(/\s+/).filter(Boolean);
    if (!terms.length) return entries;
    return entries.filter((e) => {
      const hay = fold([e.name, ...e.tags, ...e.categories].join(' '));
      return terms.every((t) => hay.includes(t));
    });
  }
  async #copy(text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* clipboard may be unavailable (insecure context); the snippet is shown anyway */
    }
    this.copied = true;
    setTimeout(() => (this.copied = false), 1200);
  }
  override render() {
    const t = this.#t;
    const list = this.#matches();
    const picked = entries.find((e) => e.name === this.picked);
    const color = this.color === 'ink' ? 'var(--bb-ink)' : 'var(--bb-on-pastel)';
    return html`<style>
        .bb-gallery {
          padding: var(--bb-space-4, 1rem);
          color: var(--bb-ink);
          font: var(--bb-text-body);
        }
        .bb-gallery__bar {
          display: flex;
          flex-wrap: wrap;
          gap: var(--bb-space-3, 0.75rem);
          align-items: end;
          margin-block-end: var(--bb-space-4, 1rem);
        }
        .bb-gallery label {
          display: grid;
          gap: 0.25rem;
          font: var(--bb-text-label);
        }
        .bb-gallery input,
        .bb-gallery select {
          padding: 0.5rem 0.75rem;
          border: 2px solid var(--bb-line);
          border-radius: var(--bb-radius-sm);
          background: var(--bb-surface);
          color: var(--bb-ink);
          font: inherit;
        }
        .bb-gallery__grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(6.5rem, 1fr));
          gap: var(--bb-space-3, 0.75rem);
          padding: 0;
          margin: 0;
          list-style: none;
        }
        .bb-gallery__item {
          display: grid;
          justify-items: center;
          gap: 0.5rem;
          inline-size: 100%;
          padding: 0.75rem 0.5rem;
          border: 2px solid var(--bb-line);
          border-radius: var(--bb-radius-md);
          background: var(--bb-surface);
          color: var(--bb-ink);
          font: var(--bb-text-label);
          cursor: pointer;
        }
        .bb-gallery__item[aria-pressed='true'] {
          background: var(--bb-lilac);
          color: var(--bb-on-pastel);
        }
        .bb-gallery__swatch {
          display: grid;
          place-items: center;
          inline-size: 3.5rem;
          block-size: 3.5rem;
          border-radius: var(--bb-radius-sm);
        }
        .bb-gallery pre {
          padding: 0.75rem;
          border: 2px solid var(--bb-line);
          border-radius: var(--bb-radius-sm);
          background: var(--bb-surface);
          font: var(--bb-text-code);
          white-space: pre-wrap;
        }
      </style>
      <div class="bb-gallery" data-testid="gallery">
        <div class="bb-gallery__bar">
          <label
            >${t.search}
            <input
              type="search"
              data-testid="gallery-search"
              .value=${this.query}
              @input=${(e: Event) => (this.query = (e.target as HTMLInputElement).value)}
            />
          </label>
          <label
            >${t.size}
            <select
              data-testid="gallery-size"
              @change=${(e: Event) => (this.size = (e.target as HTMLSelectElement).value)}
            >
              ${['sm', 'md', 'lg', 'xl'].map((s) => html`<option value=${s} ?selected=${s === this.size}>${s}</option>`)}
            </select>
          </label>
          <label
            >${t.animation}
            <select
              data-testid="gallery-animation"
              @change=${(e: Event) => (this.animation = (e.target as HTMLSelectElement).value)}
            >
              ${['none', 'draw', 'flip', 'shake', 'spin', 'pop'].map(
                (a) => html`<option value=${a}>${a === 'none' ? t.none : a}</option>`,
              )}
            </select>
          </label>
          <label
            >${t.color}
            <select
              data-testid="gallery-color"
              @change=${(e: Event) => (this.color = (e.target as HTMLSelectElement).value)}
            >
              <option value="ink">${t.ink}</option>
              ${['lilac', 'mint', 'peach', 'sky', 'butter', 'pink'].map((c) => html`<option value=${c}>${c}</option>`)}
            </select>
          </label>
          <span data-testid="gallery-count" aria-live="polite">${t.count(list.length)}</span>
        </div>
        ${
          list.length
            ? html`<ul class="bb-gallery__grid">
                ${repeat(
                  list,
                  (e) => e.name,
                  (e) =>
                    html`<li>
                      <button
                        type="button"
                        class="bb-gallery__item"
                        data-testid="gallery-item-${e.name}"
                        aria-pressed=${this.picked === e.name ? 'true' : 'false'}
                        @click=${() => {
                          this.picked = e.name;
                          void this.#copy(`<bb-icon name="${e.name}"></bb-icon>`);
                        }}
                      >
                        <span
                          class="bb-gallery__swatch"
                          style=${this.color === 'ink' ? '' : `background: var(--bb-${this.color})`}
                        >
                          <bb-icon
                            name=${e.name}
                            size=${this.size}
                            animation=${this.animation}
                            trigger=${this.animation === 'none' ? 'none' : 'hover'}
                            style="color: ${color}"
                          ></bb-icon>
                        </span>
                        ${e.name}
                      </button>
                    </li>`,
                )}
              </ul>`
            : html`<p data-testid="gallery-empty">${t.empty}</p>`
        }
        ${
          picked
            ? html`<h3>${t.snippet}${this.copied ? html` <small>${t.copied}</small>` : nothing}</h3>
                <pre data-testid="gallery-snippet">
&lt;bb-icon name="${picked.name}"&gt;&lt;/bb-icon&gt;

import { ${camel(picked.name)} } from '@bonbon-ui/icons';
registerIcons({ ${camel(picked.name)} });</pre>`
            : nothing
        }
      </div>`;
  }
}
if (!customElements.get('bb-icon-gallery')) customElements.define('bb-icon-gallery', IconGallery);

export default {
  title: 'Icons/Gallery',
  tags: ['!autodocs'],
};

export const Gallery = {
  render: () => html`<bb-icon-gallery></bb-icon-gallery>`,
};
