const verify = document.querySelector('.verify');
const form = verify.querySelector('form');
const pin = verify.querySelector('bb-pin-input');
const again = verify.querySelector('.verify-again');
const fresh = verify.querySelector('.verify-new');

const check = () => {
  // Ask your server here. This sample takes 123456.
  const right = pin.value === '123456';
  pin.error = right ? '' : 'This code is not right';
  if (right) again.textContent = 'Thank you, you are in.';
};
form.addEventListener('submit', (event) => {
  event.preventDefault();
  check();
});
pin.addEventListener('bb-complete', check);
pin.addEventListener('input', () => {
  if (pin.value.length < 6) pin.error = '';
});

const wait = () => {
  fresh.disabled = true;
  again.textContent = 'You can ask for a new code in 30 seconds.';
  setTimeout(() => {
    fresh.disabled = false;
    again.textContent = 'Nothing arrived?';
  }, 30_000);
};
fresh.addEventListener('click', () => {
  // Send the code once more here.
  pin.value = '';
  pin.focus();
  wait();
});
wait();
