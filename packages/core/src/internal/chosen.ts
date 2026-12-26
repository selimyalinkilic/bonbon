/** Copies of what an option shows before its text, for the closed field. */
export const startOf = (option: Element | undefined): Node[] =>
  [...(option?.children ?? [])]
    .filter((el) => el.getAttribute('slot') === 'start')
    .map((el) => {
      const copy = el.cloneNode(true) as Element;
      copy.removeAttribute('slot');
      copy.removeAttribute('id');
      return copy;
    });
