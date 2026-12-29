import '@bonbonui/hotspots';
import { toast } from 'bonbonui';

document.querySelector('.look').addEventListener('click', (event) => {
  const button = event.target.closest('bb-button');
  if (!button) return;
  // Put it into your basket here.
  toast({ message: `${button.dataset.name} is in the basket`, variant: 'success' });
});
