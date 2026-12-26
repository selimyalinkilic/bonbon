const news = document.querySelector('.news');
const badge = news.querySelector('bb-badge');
const button = news.querySelector('bb-button');
const filter = news.querySelector('bb-segmented');
const items = [...news.querySelectorAll('bb-list-item')];

const draw = () => {
  const fresh = items.filter((item) => 'new' in item.dataset);
  badge.textContent = `${fresh.length} new`;
  badge.hidden = fresh.length === 0;
  button.disabled = fresh.length === 0;
  for (const item of items) item.hidden = filter.value === 'new' && !fresh.includes(item);
  const none = items.every((item) => item.hidden);
  news.querySelector('bb-list').hidden = none;
  news.querySelector('bb-empty-state').hidden = !none;
};
const read = (item) => {
  delete item.dataset.new;
  item.querySelector('.news-dot')?.remove();
};

for (const item of items)
  item.addEventListener('click', () => {
    read(item);
    draw();
  });
button.addEventListener('click', () => {
  items.forEach(read);
  draw();
});
filter.addEventListener('change', draw);
