import 'bonbon-ui';
import { toast } from 'bonbon-ui/toast';

const root = document.querySelector('#focus');
const ring = root.querySelector('bb-progress');
const time = root.querySelector('[data-time]');
const status = root.querySelector('[data-status]');
const length = root.querySelector('bb-segmented');
const fast = root.querySelector('[data-fast]');
const start = root.querySelector('[data-start]');
const reset = root.querySelector('[data-reset]');

let passed = 0; // seconds
let last = 0;
let timer = 0;
const total = () => Number(length.value) * 60;

function draw(text) {
  const left = Math.max(0, Math.ceil(total() - passed));
  const seconds = String(left % 60).padStart(2, '0');
  time.textContent = `${Math.floor(left / 60)}:${seconds}`;
  ring.value = Math.min(100, (passed / total()) * 100);
  start.textContent = timer ? 'Pause' : passed ? 'Continue' : 'Start';
  reset.disabled = passed === 0;
  length.disabled = passed > 0;
  if (text) status.textContent = text;
}

function stop(text) {
  clearInterval(timer);
  timer = 0;
  draw(text);
}

function tick() {
  const now = Date.now();
  passed += ((now - last) / 1000) * (fast.checked ? 60 : 1);
  last = now;
  if (passed < total()) return draw();
  passed = 0;
  stop('Done. Take a short break');
  toast({ message: `${length.value} minutes of focus finished.`, variant: 'success' });
}

start.addEventListener('click', () => {
  if (timer) return stop('Paused');
  last = Date.now();
  timer = setInterval(tick, 250);
  draw('Focusing');
});
reset.addEventListener('click', () => {
  passed = 0;
  stop('Ready when you are');
});
length.addEventListener('change', () => draw());
