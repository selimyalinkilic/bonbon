const soon = document.querySelector('.soon');
const form = soon.querySelector('form');

// Your own day here, with its time zone: '2027-06-01T09:00:00Z'.
soon.querySelector('bb-countdown').until = new Date(Date.now() + 12.4 * 86_400_000).toISOString();

form.addEventListener('submit', (event) => {
  event.preventDefault();
  // Send the address to your newsletter here.
  soon.querySelector('[role="status"]').textContent =
    `Thank you! We write to ${new FormData(form).get('email')}.`;
  form.reset();
});
