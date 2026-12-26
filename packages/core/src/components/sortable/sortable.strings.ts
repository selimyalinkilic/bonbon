export const strings = {
  tr: {
    label: 'Sıralanabilir liste',
    handle: 'Taşı: {name}',
    help: 'Boşlukla al, oklarla taşı, boşlukla bırak, Escape ile vazgeç.',
    grabbed: '{name} alındı, sıra {n} / {total}',
    moved: 'Sıra {n} / {total}',
    dropped: '{name} bırakıldı, sıra {n} / {total}',
    cancelled: 'Vazgeçildi, {name} yerinde',
  },
  en: {
    label: 'Sortable list',
    handle: 'Move {name}',
    help: 'Space to pick up, arrows to move, Space to drop, Escape to cancel.',
    grabbed: '{name} picked up, place {n} of {total}',
    moved: 'Place {n} of {total}',
    dropped: '{name} dropped, place {n} of {total}',
    cancelled: 'Cancelled, {name} is back in its place',
  },
} as const;
