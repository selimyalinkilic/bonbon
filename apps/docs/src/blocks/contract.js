const contract = document.querySelector('.contract');
const form = contract.querySelector('form');
const signed = contract.querySelector('figure');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  // Send new FormData(form) to your server. The signature in it is the address of an SVG picture.
  signed.querySelector('img').src = new FormData(form).get('signature');
  const when = new Date().toLocaleString('en', { dateStyle: 'long', timeStyle: 'short' });
  signed.querySelector('figcaption').textContent = `Signed on ${when}. A copy is in your inbox.`;
  Object.assign(contract.querySelector('bb-badge'), { variant: 'success', textContent: 'Signed' });
  form.hidden = true;
  signed.hidden = false;
  signed.focus();
});
