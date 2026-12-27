import '@bonbon-ui/cropper';
import { toast } from 'bonbon-ui';

const profile = document.querySelector('.profile');
const picture = profile.querySelector('.profile-picture img');
const dialog = profile.querySelector('bb-dialog');
const cropper = profile.querySelector('bb-cropper');
const drop = profile.querySelector('bb-file-drop');
const [cancel, use] = dialog.querySelectorAll('[slot="footer"]');

profile.querySelector('.profile-picture bb-button').addEventListener('click', () => dialog.show());
drop.addEventListener('change', () => {
  const [file] = drop.files;
  if (file) cropper.load(file);
});
cancel.addEventListener('click', () => dialog.close());
use.addEventListener('click', async () => {
  const file = await cropper.toBlob({ width: 256 });
  if (!file) return;
  // Send the file to your server here.
  URL.revokeObjectURL(picture.src);
  picture.src = URL.createObjectURL(file);
  dialog.close();
});
profile.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
  // Send new FormData(event.target) to your server, then say that it worked.
  toast({ message: 'Your profile is saved', variant: 'success' });
});
