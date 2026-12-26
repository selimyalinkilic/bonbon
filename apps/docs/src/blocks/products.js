import { toast } from 'bonbon-ui';

document.querySelector('.goods').addEventListener('click', (event) => {
  const button = event.target.closest('bb-button');
  if (!button) return;
  // Put it into your basket here.
  const name = button.closest('bb-card').querySelector('h3').textContent.trim();
  toast({ message: `${name} is in the basket`, variant: 'success' });
});
