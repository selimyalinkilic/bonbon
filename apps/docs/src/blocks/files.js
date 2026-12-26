import { toast } from 'bonbon-ui';

const files = document.querySelector('.files');

// One listener for every menu, also of files that are added later.
files.addEventListener('bb-choose', (event) => {
  const row = event.target.closest('bb-list-item');
  const { label } = event.target;
  if (event.detail.value === 'delete') {
    const next = row.nextElementSibling ?? row.previousElementSibling;
    row.remove();
    next?.querySelector('bb-button').focus();
    toast({ message: `${label} is deleted`, variant: 'success' });
  } else {
    // Send the reader to the address of the file here.
    toast({ message: `${label} is on its way` });
  }
});
files.querySelector('bb-file-drop').addEventListener('change', (event) => {
  // Upload event.target.files here, then add a row for each.
  console.log('upload', event.target.files.length);
});
