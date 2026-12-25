import 'bonbon-ui';
import { toast } from 'bonbon-ui/toast';

const sizes = { small: 3.4, medium: 4, large: 4.6 };
const extras = { oat: 0.6, shot: 0.9, caramel: 0.5 };
const names = { whole: 'whole milk', oat: 'oat milk', none: 'no milk', shot: 'extra shot' };
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const form = document.querySelector('#coffee');
const show = (name, text) => (form.querySelector(`[data-${name}]`).textContent = text);
const order = [];

// Bonbon controls take part in the form, so FormData is all it takes to read them.
function read() {
  const data = new FormData(form);
  const size = data.get('size');
  const picks = [data.get('milk'), ...data.getAll('extra')];
  const price = picks.reduce((sum, pick) => sum + (extras[pick] ?? 0), sizes[size]);
  return { text: [size, ...picks.map((pick) => names[pick] ?? pick)].join(', '), price };
}

function update() {
  const { text, price } = read();
  show('summary', text);
  show('price', money.format(price));
}

form.addEventListener('change', async (event) => {
  // The form receives the new value once the control has rendered.
  await event.target.updateComplete;
  update();
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  order.push(read().price);
  const total = money.format(order.reduce((sum, price) => sum + price, 0));
  show('count', `${order.length} in your order, ${total}`);
  toast({ message: 'Flat white added to your order.', variant: 'success' });
});

await customElements.whenDefined('bb-checkbox');
update();
