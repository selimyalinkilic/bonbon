const letter = document.querySelector('.letter form');

letter.addEventListener('submit', (event) => {
  event.preventDefault();
  const email = new FormData(letter).get('email');
  // Send the address to your newsletter service here.
  document.querySelector('.letter [role="status"]').textContent =
    `Thank you. The next letter goes to ${email}.`;
  letter.reset();
});
