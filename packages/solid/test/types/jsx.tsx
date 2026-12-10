/** JSX usage under Solid 2's own JSX namespace (jsxImportSource "@solidjs/web"). */
import '../../src/index.js';

export const ok = (
  <bb-switch
    prop:checked
    onChange={(event) => event.type}
    ref={(element) => element.addEventListener('bb-change', () => undefined)}
  >
    On
  </bb-switch>
);

// @ts-expect-error checked is a boolean property
export const wrongProp = <bb-switch prop:checked="yes" />;
// @ts-expect-error variant is a closed union
export const wrongVariant = <bb-button variant="rainbow" />;
// @ts-expect-error not an element of the library
export const unknownTag = <bb-nothing />;
