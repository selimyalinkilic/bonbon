import { pages } from 'virtual:bb-pages';

import './setup.js';

const list = document.querySelector<HTMLUListElement>('#pages');
if (list) {
  for (const page of pages) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = page.href;
    link.textContent = page.name;
    link.dataset['testid'] = `page-link-${page.name}`;
    item.append(link);
    list.append(item);
  }
}
