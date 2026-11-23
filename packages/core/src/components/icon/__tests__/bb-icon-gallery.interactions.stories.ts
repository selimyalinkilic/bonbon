import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

const meta: Meta = {
  title: 'Tests/Icon Gallery',
  tags: ['!dev', '!autodocs', 'test'],
  render: () => html`<bb-icon-gallery></bb-icon-gallery>`,
};

/** Defines <bb-icon-gallery> (the story module registers it); kept out of module scope. */
const defineGallery = (): Promise<unknown> => import('../icon-gallery.stories.js');

export default meta;
type Story = StoryObj;

const ALL_ICONS = 50; // 47 drawn icons plus 3 temporary aliases (geçici takma ad)

/** Search narrows the grid by name or tag, is accent and case insensitive, and clears back to all. */
export const SearchFiltersGrid: Story = {
  play: async ({ canvasElement }) => {
    await defineGallery();
    const canvas = within(canvasElement);
    const search = await canvas.findByTestId('gallery-search');
    await waitFor(() => expect(canvas.getAllByTestId(/^gallery-item-/)).toHaveLength(ALL_ICONS));

    // "tamam" is a tag of circle-check and of its temporary alias success.
    await userEvent.type(search, 'tamam');
    await waitFor(() => expect(canvas.getAllByTestId(/^gallery-item-/)).toHaveLength(2));
    expect(canvas.getByTestId('gallery-item-success')).toBeInTheDocument();
    expect(canvas.getByTestId('gallery-item-circle-check')).toBeInTheDocument();
    expect(canvas.queryByTestId('gallery-empty')).toBeNull();

    await userEvent.clear(search);
    await userEvent.type(search, 'BASARILI');
    await waitFor(() => expect(canvas.getAllByTestId(/^gallery-item-/)).toHaveLength(2));
    expect(canvas.getByTestId('gallery-item-success')).toBeInTheDocument();

    await userEvent.clear(search);
    await waitFor(() => expect(canvas.getAllByTestId(/^gallery-item-/)).toHaveLength(ALL_ICONS));
  },
};

/** A query that matches nothing shows the empty message and no items. */
export const SearchWithoutMatch: Story = {
  play: async ({ canvasElement }) => {
    await defineGallery();
    const canvas = within(canvasElement);
    const search = await canvas.findByTestId('gallery-search');
    await userEvent.type(search, 'zzqx-yok');
    await expect(await canvas.findByTestId('gallery-empty')).toBeInTheDocument();
    expect(canvas.queryAllByTestId(/^gallery-item-/)).toHaveLength(0);
  },
};

/** Every term must match: "check ok" needs an entry with both words, so only check matches. */
export const SearchRequiresAllTerms: Story = {
  play: async ({ canvasElement }) => {
    await defineGallery();
    const canvas = within(canvasElement);
    const search = await canvas.findByTestId('gallery-search');
    await userEvent.type(search, 'check ok');
    await waitFor(() => expect(canvas.getAllByTestId(/^gallery-item-/)).toHaveLength(1));
    expect(canvas.getByTestId('gallery-item-check')).toBeInTheDocument();
  },
};
