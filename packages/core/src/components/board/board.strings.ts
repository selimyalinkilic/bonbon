export const strings = {
  en: {
    label: 'Board',
    empty: 'No cards',
    over: 'over the limit',
    handle: 'Move {name}',
    help: 'Space to pick up, arrows to move, Space to drop, Escape to cancel. Or click here, then the new place.',
    grabbed: '{name} picked up, {column}, place {n} of {total}',
    moved: '{column}, place {n} of {total}',
    dropped: '{name} dropped, {column}, place {n} of {total}',
    cancelled: 'Cancelled, {name} is back in its place',
  },
} as const;
