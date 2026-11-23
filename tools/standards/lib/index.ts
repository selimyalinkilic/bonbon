/** Helper library of the standards gates (PLAN addendum 18.3). Each helper returns `{ pass, failures }`. */
export { reflow, type ReflowOptions } from './reflow.ts';
export { textSpacing, TEXT_SPACING_CSS } from './text-spacing.ts';
export { targetSize, type TargetSizeOptions } from './target-size.ts';
export {
  focusAppearance,
  focusNotObscured,
  type FocusAppearanceOptions,
  type FocusNotObscuredOptions,
} from './focus.ts';
export { leakSnapshot, compareLeak, checkLeak, type LeakSnapshot } from './leak.ts';
export { cspViolations } from './csp.ts';
export { keyboardMap, type A11yContract, type KeyRow, type KeyboardMapResult } from './keyboard.ts';
export { result, type Result } from './result.ts';
