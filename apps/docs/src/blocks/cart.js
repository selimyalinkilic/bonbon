const cart = document.querySelector('.cart');
const money = (value) => (value === 0 ? 'Free' : `$${value}`);

const count = () => {
  let goods = 0;
  for (const line of cart.querySelectorAll('[data-price]')) {
    goods += Number(line.dataset.price) * (line.querySelector('bb-number-field').value ?? 0);
  }
  const shipping = goods === 0 || goods >= 40 ? 0 : 5;
  cart.querySelector('[data-goods]').textContent = `$${goods}`;
  cart.querySelector('[data-shipping]').textContent = money(shipping);
  cart.querySelector('[data-total]').textContent = `$${goods + shipping}`;
};

cart.addEventListener('change', count);
