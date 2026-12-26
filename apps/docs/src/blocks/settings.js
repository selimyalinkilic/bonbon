import { toast } from 'bonbon-ui';

const settings = document.querySelector('.settings form');

settings.addEventListener('submit', (event) => {
  event.preventDefault();
  // Send new FormData(settings) to your server, then say that it worked.
  toast({ message: 'Your settings are saved', variant: 'success' });
});
