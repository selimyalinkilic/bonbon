const contact = document.querySelector('.contact form');

contact.addEventListener('submit', (event) => {
  event.preventDefault();
  // Send new FormData(contact) to your server here.
  contact.querySelector('[role="status"]').textContent = 'Thank you! We answer within a day.';
  contact.reset();
});
