const booking = document.querySelector('.booking');
const form = booking.querySelector('form');
const day = booking.querySelector('bb-date-picker');
const done = booking.querySelector('bb-empty-state');

// Today as 2027-06-01; `sv` writes a day like this.
day.min = new Date().toLocaleDateString('sv');
// Closed on Mondays. Leave out the days without a free table here too.
day.isDisabled = (date) => new Date(`${date}T12:00`).getDay() === 1;

form.addEventListener('submit', (event) => {
  event.preventDefault();
  // Send new FormData(form) to your server here.
  const { day, time, guests } = Object.fromEntries(new FormData(form));
  const when = new Date(`${day}T${time}`);
  const date = when.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' });
  done.querySelector('span').textContent = `${date} at ${time}, for ${guests}. See you then!`;
  form.hidden = true;
  done.hidden = false;
  done.focus();
  done.querySelector('bb-celebrate').celebrate();
});
done.querySelector('bb-button').addEventListener('click', () => {
  done.hidden = true;
  form.hidden = false;
  day.focus();
});
