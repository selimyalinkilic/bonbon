const checkout = document.querySelector('.checkout form');

checkout.addEventListener('submit', (event) => {
  event.preventDefault();
  // Card numbers belong to your payment provider: hand the form to its library here.
  document.querySelector('.checkout bb-stepper').step = 4;
});
