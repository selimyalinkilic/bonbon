const reset = document.querySelector('.reset');
const ask = reset.querySelector('form');
const sent = reset.querySelector('.reset-sent');

ask.addEventListener('submit', (event) => {
  event.preventDefault();
  // Ask your server for the link here. Say the same for an unknown address.
  sent.querySelector('strong').textContent = new FormData(ask).get('email');
  ask.hidden = true;
  sent.hidden = false;
  sent.focus();
});
sent.querySelector('bb-button').addEventListener('click', () => {
  sent.hidden = true;
  ask.hidden = false;
  ask.querySelector('bb-input').focus();
});
