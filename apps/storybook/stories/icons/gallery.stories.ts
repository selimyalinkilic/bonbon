import { html, LitElement, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import '../../../../packages/core/src/components/segmented/index.js';
import '../../../../packages/core/src/components/input/index.js';
import '../../../../packages/core/src/components/button/index.js';
import { setupIconDemo } from '../../../../packages/core/src/components/icon/icon-demo.js';

import { getLocale } from '../../.storybook/copy.js';

setupIconDemo();

interface IconEntry {
  name: string;
  tags: readonly string[];
  categories: readonly string[];
  of?: string;
}

interface IconData {
  icons: IconEntry[];
  aliases?: IconEntry[];
}

// Guarded imports: they resolve to nothing until packages/icons has build output.
const dataModules = import.meta.glob<IconData>('../../../../packages/icons/dist/icons.json', {
  eager: true,
  import: 'default',
});
const tagModules = import.meta.glob<Record<string, string[] | string>>(
  '../../../../packages/icons/meta/tags.json',
  { eager: true, import: 'default' },
);

const extraTags: Record<string, readonly string[]> = {};
for (const mod of Object.values(tagModules)) {
  for (const [key, value] of Object.entries(mod)) {
    if (Array.isArray(value)) extraTags[key] = value;
  }
}

const data = Object.values(dataModules)[0];
const entries: IconEntry[] = [...(data?.icons ?? []), ...(data?.aliases ?? [])]
  .map((entry) => ({
    ...entry,
    tags: [...new Set([...(entry.tags ?? []), ...(extraTags[entry.name] ?? [])])],
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

const copy = {
  tr: {
    title: 'Simge galerisi',
    count: (n: number) => `${n} simge`,
    search: 'Simge ara',
    searchHint: 'Ad veya etiket (Türkçe ya da İngilizce)',
    size: 'Boyut',
    fill: 'Dolgu',
    ink: 'Metin',
    empty: 'Eşleşen simge yok.',
    missing: 'Simge verisi henüz yok. Simge paketi derlenince galeri dolar.',
    demo: 'currentColor demosu',
    demoText: 'Simge, çevresindeki metnin rengini alır:',
    demoPastel: 'Pastel dolgularda koyu mürekkep rengi kullanılır:',
    grid: 'Simgeler',
    detail: 'Seçili simge',
    tags: 'Etiketler',
    categories: 'Kategori',
    copyTag: 'Etiketi kopyala',
    copyImport: 'İçe aktarma kodunu kopyala',
    copied: 'Kopyalandı',
    tagLabel: 'Etiket kodu',
    importLabel: 'İçe aktarma kodu',
    pick: 'Ayrıntı için bir simge seç. Seçmek etiketi panoya kopyalar.',
    sizeLabel: 'Simge boyutu',
    fillLabel: 'Simge dolgusu',
    alias: (target: string) => `${target} simgesinin takma adı`,
  },
  en: {
    title: 'Icon gallery',
    count: (n: number) => `${n} icons`,
    search: 'Search icons',
    searchHint: 'Name or tag (Turkish or English)',
    size: 'Size',
    fill: 'Fill',
    ink: 'Text',
    empty: 'No matching icon.',
    missing: 'Icon data is not available yet. The gallery fills once the icons package is built.',
    demo: 'currentColor demo',
    demoText: 'The icon takes the color of the surrounding text:',
    demoPastel: 'Pastel fills use the dark ink color:',
    grid: 'Icons',
    detail: 'Selected icon',
    tags: 'Tags',
    categories: 'Category',
    copyTag: 'Copy the tag',
    copyImport: 'Copy the import code',
    copied: 'Copied',
    tagLabel: 'Tag code',
    importLabel: 'Import code',
    pick: 'Pick an icon for details. Picking copies its tag to the clipboard.',
    sizeLabel: 'Icon size',
    fillLabel: 'Icon fill',
    alias: (target: string) => `alias of the ${target} icon`,
  },
};

const SIZES = ['sm', 'md', 'lg', 'xl'] as const;
const FILLS = ['ink', 'lilac', 'mint', 'peach', 'sky', 'butter', 'pink'] as const;
const ACCENTS = FILLS.filter((f) => f !== 'ink');

/** Lowercase, drop accents, fold the Turkish dotless i, so that "başarılı" matches "basarili". */
const fold = (s: string): string =>
  s.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i');

const exportName = (name: string): string =>
  'icon' +
  name
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');

const tagSnippet = (name: string): string => `<bb-icon name="${name}"></bb-icon>`;

const importSnippet = (entry: IconEntry): string => {
  const source = entry.of ?? entry.name;
  const id = exportName(source);
  return [
    `import { ${id} } from '@bonbon-ui/icons/icons/${source}.js';`,
    `import { registerIcons } from 'bonbon-ui/internal';`,
    '',
    `registerIcons({ ${id} });`,
  ].join('\n');
};

const styles = `
  .bb-ig { display: grid; gap: var(--bb-space-5); padding: var(--bb-space-5); color: var(--bb-ink); font: var(--bb-text-body); }
  .bb-ig h2, .bb-ig h3 { margin: 0; font: var(--bb-text-title); }
  .bb-ig h3 { font: var(--bb-text-label); }
  .bb-ig__bar { display: flex; flex-wrap: wrap; gap: var(--bb-space-4); align-items: end; }
  .bb-ig__field { display: grid; gap: var(--bb-space-2); font: var(--bb-text-label); }
  .bb-ig__count { color: var(--bb-ink-2); }
  .bb-ig__demo { display: grid; gap: var(--bb-space-3); padding: var(--bb-space-4); border: 2px solid var(--bb-line); border-radius: var(--bb-radius-md); background: var(--bb-surface); }
  .bb-ig__demo p { margin: 0; display: flex; flex-wrap: wrap; gap: var(--bb-space-3); align-items: center; }
  .bb-ig__chips { display: flex; flex-wrap: wrap; gap: var(--bb-space-3); }
  .bb-ig__chip { display: inline-flex; align-items: center; justify-content: center; min-inline-size: 3rem; min-block-size: 3rem; border: 2px solid var(--bb-line); border-radius: var(--bb-radius-sm); color: var(--bb-on-pastel); }
  .bb-ig__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(7rem, 1fr)); gap: var(--bb-space-3); margin: 0; padding: 0; list-style: none; }
  .bb-ig__tile { display: grid; justify-items: center; align-content: center; gap: var(--bb-space-2); inline-size: 100%; min-block-size: 6rem; padding: var(--bb-space-3); border: 2px solid var(--bb-line); border-radius: var(--bb-radius-md); background: var(--bb-surface); color: var(--bb-ink); font: var(--bb-text-label); cursor: pointer; overflow-wrap: anywhere; }
  .bb-ig__tile[aria-pressed='true'] { background: var(--bb-lilac); color: var(--bb-on-pastel); }
  .bb-ig__glyph { display: inline-flex; align-items: center; justify-content: center; min-inline-size: 2.5rem; min-block-size: 2.5rem; padding: var(--bb-space-2); border-radius: var(--bb-radius-sm); }
  .bb-ig__detail { display: grid; gap: var(--bb-space-3); padding: var(--bb-space-4); border: 2px solid var(--bb-line); border-radius: var(--bb-radius-md); background: var(--bb-surface); }
  .bb-ig__detail p { margin: 0; }
  .bb-ig pre { margin: 0; padding: var(--bb-space-3); border: 2px solid var(--bb-line); border-radius: var(--bb-radius-sm); background: var(--bb-bg); color: var(--bb-ink); font: var(--bb-text-code); white-space: pre-wrap; overflow-wrap: anywhere; }
  .bb-ig__row { display: flex; flex-wrap: wrap; gap: var(--bb-space-3); align-items: center; }
`;

/** Story-only element (light DOM): searchable grid of every icon with detail and copy actions. */
class BbIconsExplorer extends LitElement {
  static override properties = {
    query: { state: true },
    size: { state: true },
    fill: { state: true },
    picked: { state: true },
    copied: { state: true },
  };
  declare query: string;
  declare size: (typeof SIZES)[number];
  declare fill: (typeof FILLS)[number];
  declare picked: string;
  declare copied: string;

  constructor() {
    super();
    this.query = '';
    this.size = 'lg';
    this.fill = 'ink';
    this.picked = '';
    this.copied = '';
  }

  protected override createRenderRoot(): HTMLElement {
    return this;
  }

  #matches(): IconEntry[] {
    const terms = fold(this.query).split(/\s+/).filter(Boolean);
    if (!terms.length) return entries;
    return entries.filter((entry) => {
      const hay = fold([entry.name, entry.of ?? '', ...entry.tags, ...entry.categories].join(' '));
      return terms.every((term) => hay.includes(term));
    });
  }

  async #copy(text: string, what: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // The clipboard can be blocked (insecure context); the snippet stays visible anyway.
    }
    this.copied = what;
    setTimeout(() => {
      if (this.copied === what) this.copied = '';
    }, 1500);
  }

  #pick(entry: IconEntry): void {
    this.picked = entry.name;
    void this.#copy(tagSnippet(entry.name), 'tag');
  }

  #tile(entry: IconEntry): TemplateResult {
    const ink = this.fill === 'ink';
    return html`<li>
      <button
        type="button"
        class="bb-ig__tile"
        data-testid="icons-item-${entry.name}"
        aria-pressed=${this.picked === entry.name ? 'true' : 'false'}
        @click=${() => this.#pick(entry)}
      >
        <span
          class="bb-ig__glyph"
          style=${
            ink
              ? 'color: currentColor'
              : `background: var(--bb-${this.fill}); color: var(--bb-on-pastel)`
          }
        >
          <bb-icon name=${entry.name} size=${this.size}></bb-icon>
        </span>
        <span>${entry.name}</span>
      </button>
    </li>`;
  }

  #detail(c: (typeof copy)['tr'] | (typeof copy)['en']): TemplateResult {
    const entry = entries.find((e) => e.name === this.picked);
    if (!entry) return html`<p data-testid="icons-pick" style="margin:0">${c.pick}</p>`;
    return html`
      <div class="bb-ig__detail" data-testid="icons-detail">
        <h3>${c.detail}: ${entry.name}</h3>
        ${entry.of ? html`<p>${c.alias(entry.of)}</p>` : nothing}
        <p>${c.tags}: ${entry.tags.join(', ') || '-'}</p>
        <p>${c.categories}: ${entry.categories.join(', ') || '-'}</p>
        <p>${c.tagLabel}</p>
        <pre data-testid="icons-snippet-tag">${tagSnippet(entry.name)}</pre>
        <p>${c.importLabel}</p>
        <pre data-testid="icons-snippet-import">${importSnippet(entry)}</pre>
        <div class="bb-ig__row">
          <bb-button
            data-testid="icons-copy-tag"
            variant="ghost"
            @click=${() => void this.#copy(tagSnippet(entry.name), 'tag')}
            >${c.copyTag}</bb-button
          >
          <bb-button
            data-testid="icons-copy-import"
            variant="ghost"
            @click=${() => void this.#copy(importSnippet(entry), 'import')}
            >${c.copyImport}</bb-button
          >
          <span data-testid="icons-copied" role="status">${this.copied ? c.copied : ''}</span>
        </div>
      </div>
    `;
  }

  override render(): TemplateResult {
    const c = getLocale() === 'en' ? copy.en : copy.tr;
    const list = this.#matches();
    return html`
      <style>
        ${styles}
      </style>
      <div class="bb-ig" data-testid="icons-gallery">
        <h2>${c.title}</h2>
        <div class="bb-ig__bar">
          <bb-input
            data-testid="icons-search"
            type="search"
            label=${c.search}
            description=${c.searchHint}
            clearable
            @input=${(e: Event) => {
              this.query = (e.currentTarget as HTMLElement & { value: string }).value;
            }}
          ></bb-input>
          <div class="bb-ig__field">
            <span>${c.size}</span>
            <bb-segmented
              data-testid="icons-size"
              value=${this.size}
              aria-label=${c.sizeLabel}
              @change=${(e: Event) => {
                this.size = (e.currentTarget as HTMLElement & { value: string })
                  .value as typeof this.size;
              }}
            >
              ${SIZES.map((s) => html`<bb-segment value=${s}>${s}</bb-segment>`)}
            </bb-segmented>
          </div>
          <div class="bb-ig__field">
            <span>${c.fill}</span>
            <bb-segmented
              data-testid="icons-fill"
              value=${this.fill}
              aria-label=${c.fillLabel}
              @change=${(e: Event) => {
                this.fill = (e.currentTarget as HTMLElement & { value: string })
                  .value as typeof this.fill;
              }}
            >
              ${FILLS.map((f) => html`<bb-segment value=${f}>${f === 'ink' ? c.ink : f}</bb-segment>`)}
            </bb-segmented>
          </div>
          <span class="bb-ig__count" data-testid="icons-count" role="status"
            >${c.count(list.length)}</span
          >
        </div>

        <div class="bb-ig__demo" data-testid="icons-currentcolor">
          <h3>${c.demo}</h3>
          <p>
            ${c.demoText}
            <span style="color: var(--bb-ink)"
              ><bb-icon name=${entries[0]?.name ?? 'check'} size=${this.size}></bb-icon> ink</span
            >
            <span style="color: var(--bb-ink-2)"
              ><bb-icon name=${entries[0]?.name ?? 'check'} size=${this.size}></bb-icon> ink-2</span
            >
          </p>
          <p>${c.demoPastel}</p>
          <div class="bb-ig__chips">
            ${ACCENTS.map(
              (accent) =>
                html`<span class="bb-ig__chip" style="background: var(--bb-${accent})"
                  ><bb-icon name=${entries[0]?.name ?? 'check'} size=${this.size}></bb-icon
                ></span>`,
            )}
          </div>
        </div>

        ${
          !entries.length
            ? html`<p data-testid="icons-missing">${c.missing}</p>`
            : list.length
              ? html`<ul class="bb-ig__grid" aria-label=${c.grid}>
                  ${repeat(
                    list,
                    (e) => e.name,
                    (e) => this.#tile(e),
                  )}
                </ul>`
              : html`<p data-testid="icons-empty">${c.empty}</p>`
        }
        ${this.#detail(c)}
      </div>
    `;
  }
}
if (!customElements.get('bb-icons-explorer'))
  customElements.define('bb-icons-explorer', BbIconsExplorer);

const meta: Meta = {
  title: 'Icons/Gallery',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj;

const setText = (input: HTMLInputElement, text: string): void => {
  input.value = text;
  input.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, data: text }));
};

/** Every icon with search, size and fill controls, a currentColor demo and copy actions. */
export const Explorer: Story = {
  render: () => html`<bb-icons-explorer></bb-icons-explorer>`,
};

/** Search by name and by tag in both languages, pick an icon for its snippets. */
export const SearchAndPick: Story = {
  render: () => html`<bb-icons-explorer></bb-icons-explorer>`,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByTestId('icons-gallery');
    if (!entries.length) {
      expect(canvas.getByTestId('icons-missing')).toBeInTheDocument();
      return;
    }
    const first = entries[0];
    if (!first) return;
    const host = canvas.getByTestId('icons-search');
    const input = host.shadowRoot?.querySelector<HTMLInputElement>('input');
    if (!input) throw new Error('search input not found');

    setText(input, first.name);
    await waitFor(() => expect(canvas.getByTestId(`icons-item-${first.name}`)).toBeInTheDocument());

    setText(input, 'zzqx-yok');
    await waitFor(() => expect(canvas.getByTestId('icons-empty')).toBeInTheDocument());

    setText(input, first.name);
    await userEvent.click(await canvas.findByTestId(`icons-item-${first.name}`));
    const snippet = await canvas.findByTestId('icons-snippet-tag');
    expect(snippet.textContent).toBe(`<bb-icon name="${first.name}"></bb-icon>`);
    expect(canvas.getByTestId('icons-snippet-import').textContent).toContain('registerIcons');
  },
};
