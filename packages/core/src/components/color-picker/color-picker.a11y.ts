/** Accessibility contract of bb-color-picker; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Text field with a dialog that holds sliders and ready colors',
  keys: [
    { key: 'Tab', expect: 'moves through the area, the hue and the ready colors' },
    { key: 'ArrowRight', expect: 'more saturation in the area, next hue on the slider' },
    { key: 'ArrowLeft', expect: 'less saturation in the area, previous hue on the slider' },
    { key: 'ArrowUp', expect: 'brighter in the area' },
    { key: 'ArrowDown', expect: 'darker in the area' },
    { key: 'Enter', expect: 'opens it from its button, chooses a ready color' },
    { key: 'Escape', expect: 'closes it, focus returns to the button' },
  ],
  roles: ['textbox', 'button', 'dialog', 'slider'],
  aria: ['the area says "saturation 40%, brightness 80%"', 'a ready color is named by its code'],
} as const;
