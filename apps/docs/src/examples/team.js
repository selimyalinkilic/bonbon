import 'bonbon-ui';
import { toast } from 'bonbon-ui/toast';

const root = document.querySelector('#team');
const list = root.querySelector('ul');
const form = root.querySelector('form');
const dialog = root.querySelector('bb-dialog');
let leaving = null;

function add(email, role, invited) {
  const item = document.createElement('li');
  const name = document.createElement('span');
  name.textContent = email;
  const badge = document.createElement('bb-badge');
  badge.variant = invited ? 'warning' : 'neutral';
  badge.textContent = invited ? `${role}, invited` : role;
  const remove = document.createElement('bb-button');
  remove.variant = 'ghost';
  remove.size = 'sm';
  remove.append('Remove');
  remove.addEventListener('click', () => {
    leaving = item;
    root.querySelector('[data-who]').textContent = email;
    dialog.show();
  });
  item.append(name, badge, remove);
  list.prepend(item);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  add(data.get('email'), data.get('role'), true);
  toast({ message: `Invite sent to ${data.get('email')}.`, variant: 'success' });
  form.reset();
});
root.querySelector('[data-keep]').addEventListener('click', () => dialog.close());
root.querySelector('[data-remove]').addEventListener('click', () => {
  leaving?.remove();
  dialog.close();
  toast({ message: 'Member removed.' });
});

add('sam@example.com', 'Viewer');
add('robin@example.com', 'Editor');
add('kim@example.com', 'Admin');
