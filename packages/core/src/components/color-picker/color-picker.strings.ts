import { strings as input } from '../input/input.strings.js';

export const strings = {
  tr: {
    ...input.tr,
    open: 'Renk seç',
    dialog: 'Renk seç',
    area: 'Doygunluk ve parlaklık',
    areaValue: 'doygunluk %{s}, parlaklık %{v}',
    hue: 'Renk tonu',
    swatches: 'Hazır renkler',
    pick: 'Ekrandan renk al',
    wrong: 'Bu bir renk kodu değil, örnek: #cdb4ff',
  },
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
