const sheet = new globalThis.CSSStyleSheet();
sheet.replaceSync(':host { display: block; }');
// A private sheet that is never adopted by the document leaks nothing.
export const unused = sheet;
