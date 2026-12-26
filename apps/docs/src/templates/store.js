// The goods of the shop: load them from your own server.
const goods = [
  {
    id: 'winter',
    kind: 'coffee',
    name: 'Winter roast',
    price: 18,
    text: 'Dark, with cocoa and orange. 500 g of whole beans.',
  },
  {
    id: 'cup',
    kind: 'cups',
    name: 'Lake cup',
    price: 24,
    text: 'Stoneware with a wave around it. Holds 300 ml.',
  },
  {
    id: 'kettle',
    kind: 'tools',
    name: 'Swan kettle',
    price: 48,
    text: 'A thin neck for a slow pour. One liter.',
  },
  {
    id: 'morning',
    kind: 'coffee',
    name: 'Morning roast',
    price: 16,
    text: 'Light, with honey and lemon. 500 g of whole beans.',
  },
  {
    id: 'grinder',
    kind: 'tools',
    name: 'Hand grinder',
    price: 56,
    text: 'Steel burrs and a walnut box. Forty turns for one cup.',
  },
  {
    id: 'mug',
    kind: 'cups',
    name: 'Travel mug',
    price: 29,
    text: 'Warm for six hours, and it does not leak.',
  },
  {
    id: 'decaf',
    kind: 'coffee',
    name: 'Evening decaf',
    price: 17,
    text: 'All of the taste, and you still sleep. 500 g.',
  },
  {
    id: 'filters',
    kind: 'tools',
    name: 'Paper filters',
    price: 6,
    text: 'A hundred of them, not bleached.',
  },
];
const basket = new Map();
const store = document.querySelector('.store');
const find = (selector) => store.querySelector(selector);
const filters = find('.store-filters');
const kinds = find('.store-kinds bb-segmented');
const drawer = find('.store-basket');
const detail = find('.store-detail');
const picture = (item) => `/demo/shop-${item.id}.svg`;
const copy = (id) => document.getElementById(id).content.firstElementChild.cloneNode(true);

// One part of the page is shown at a time.
const show = (name) => {
  for (const view of store.querySelectorAll('[data-view]'))
    view.hidden = view.dataset.view !== name;
  scrollTo(0, 0);
  const title = find(`[data-view="${name}"] h1`);
  title.tabIndex = -1;
  title.focus();
};

const drawGoods = () => {
  const [low, high] = filters.querySelector('[name="price"]').value.split('/').map(Number);
  const word = filters.querySelector('[name="search"]').value.trim().toLowerCase();
  const sort = filters.querySelector('[name="sort"]').value;
  const found = goods.filter(
    (item) =>
      (kinds.value === 'all' || kinds.value === item.kind) &&
      item.price >= low &&
      item.price <= high &&
      item.name.toLowerCase().includes(word),
  );
  if (sort === 'low') found.sort((a, b) => a.price - b.price);
  if (sort === 'high') found.sort((a, b) => b.price - a.price);

  find('.store-goods').replaceChildren(
    ...found.map((item) => {
      const card = copy('store-product');
      card.dataset.id = item.id;
      card.querySelector('img').src = picture(item);
      card.querySelector('h2').textContent = item.name;
      card.querySelector('strong').textContent = `$${item.price}`;
      card.querySelector('[data-add]').setAttribute('aria-label', `Add ${item.name}`);
      card.querySelector('[data-more]').setAttribute('aria-label', `Details of ${item.name}`);
      return card;
    }),
  );
  find('.store-found').textContent = found.length === 1 ? '1 thing' : `${found.length} things`;
  find('.store-none').hidden = found.length > 0;
};

const total = () => goods.reduce((sum, { id, price }) => sum + price * (basket.get(id) ?? 0), 0);
// Free shipping from $40.
const toPay = () => (total() >= 40 ? total() : total() + 5);

const drawSum = () => {
  const empty = basket.size === 0;
  find('.store-count').count = [...basket.values()].reduce((sum, amount) => sum + amount, 0);
  find('.store-pay').hidden = empty;
  drawer.querySelector('bb-list').hidden = empty;
  drawer.querySelector('bb-empty-state').hidden = !empty;
  if (empty) return;
  find('.store-pay strong').textContent = `$${toPay()}`;
  find('.checkout [type="submit"]').textContent = `Pay $${toPay()}`;
};

const drawBasket = () => {
  drawer.querySelector('bb-list').replaceChildren(
    ...goods
      .filter(({ id }) => basket.has(id))
      .map((item) => {
        const line = copy('store-line');
        line.dataset.id = item.id;
        line.description = `$${item.price}`;
        line.querySelector('span').textContent = item.name;
        const amount = line.querySelector('bb-number-field');
        amount.setAttribute('aria-label', `How many: ${item.name}`);
        amount.setAttribute('value', basket.get(item.id));
        return line;
      }),
  );
  drawSum();
};

const add = (id) => {
  basket.set(id, Math.min(9, (basket.get(id) ?? 0) + 1));
  drawBasket();
  drawer.show();
};

filters.addEventListener('input', drawGoods);
filters.addEventListener('bb-clear', drawGoods);
filters.addEventListener('submit', (event) => event.preventDefault());
kinds.addEventListener('change', drawGoods);
find('.store-none bb-button').addEventListener('click', () => {
  filters.reset();
  kinds.value = 'all';
  drawGoods();
});

find('.store-goods').addEventListener('click', (event) => {
  const id = event.target.closest('[data-id]')?.dataset.id;
  if (event.target.closest('[data-add]')) add(id);
  if (event.target.closest('[data-more]')) {
    const item = goods.find((one) => one.id === id);
    detail.dataset.id = id;
    detail.querySelector('h2').textContent = item.name;
    detail.querySelector('img').src = picture(item);
    detail.querySelector('p').textContent = item.text;
    detail.querySelector('bb-button').textContent = `Add for $${item.price}`;
    detail.show();
  }
});
detail.querySelector('bb-button').addEventListener('click', () => {
  detail.close();
  add(detail.dataset.id);
});

find('.store-open').addEventListener('click', () => drawer.show());
drawer.addEventListener('change', (event) => {
  const line = event.target.closest('[data-id]');
  const amount = event.target.value ?? 0;
  if (amount > 0) {
    basket.set(line.dataset.id, amount);
    drawSum();
  } else {
    basket.delete(line.dataset.id);
    drawBasket();
  }
});
find('.store-checkout').addEventListener('click', () => {
  // The closing drawer gives the focus back to its button; the checkout takes it after that.
  drawer.addEventListener('bb-after-close', () => show('checkout'), { once: true });
  drawer.close();
});
find('.checkout a').addEventListener('click', (event) => {
  event.preventDefault();
  show('shop');
  drawer.show();
});
find('.checkout form').addEventListener('submit', () => {
  basket.clear();
  drawBasket();
  show('done');
});
find('.store-again').addEventListener('click', () => {
  find('.checkout form').reset();
  find('.checkout bb-stepper').step = 2;
  show('shop');
});

await customElements.whenDefined('bb-range-slider');
drawGoods();
drawBasket();
