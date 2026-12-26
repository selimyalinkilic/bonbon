import '@bonbon-ui/lightbox';
import { toast } from 'bonbon-ui';

const product = document.querySelector('.product form');
const prices = { 250: 10, 500: 18, 1000: 32 };

product.addEventListener('change', () => {
  document.querySelector('.product-price').textContent =
    `$${prices[new FormData(product).get('size')]}`;
});
product.addEventListener('submit', (event) => {
  event.preventDefault();
  // Put it into your basket here.
  const { count } = Object.fromEntries(new FormData(product));
  toast({ message: `Winter roast is in the basket: ${count}`, variant: 'success' });
});
