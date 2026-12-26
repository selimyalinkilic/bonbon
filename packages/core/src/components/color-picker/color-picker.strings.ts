import { strings as input } from '../input/input.strings.js';

export const strings = {
  en: {
    ...input.en,
    open: 'Choose a color',
    dialog: 'Choose a color',
    area: 'Saturation and brightness',
    areaValue: 'saturation {s}%, brightness {v}%',
    hue: 'Hue',
    swatches: 'Ready colors',
    pick: 'Pick a color from the screen',
    wrong: 'This is no color code, for example: #cdb4ff',
  },
} as const;
