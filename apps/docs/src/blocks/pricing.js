const pricing = document.querySelector('.pricing');

pricing.querySelector('.pricing-period').addEventListener('change', (event) => {
  const period = event.target.value;
  for (const price of pricing.querySelectorAll('[data-month]')) {
    price.textContent = price.dataset[period];
  }
  for (const per of pricing.querySelectorAll('[data-per]')) {
    per.textContent = `a ${period}`;
  }
});
