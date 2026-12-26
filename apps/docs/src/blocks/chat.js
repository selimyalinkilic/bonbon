const chat = document.querySelector('.chat');
const log = chat.querySelector('.chat-log');
const form = chat.querySelector('form');
const field = form.querySelector('bb-textarea');

const say = (text, side) => {
  const bubble = document.createElement('bb-chat-bubble');
  bubble.side = side;
  bubble.time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  bubble.textContent = text;
  log.append(bubble);
  log.scrollTop = log.scrollHeight;
  return bubble;
};

const send = () => {
  const text = field.value.trim();
  if (text === '') return;
  // Send the text to your server here; answers come from there too.
  say(text, 'end').status = 'Sent';
  field.value = '';
  field.focus();
};
form.addEventListener('submit', (event) => {
  event.preventDefault();
  send();
});
// Enter sends, Shift and Enter begin a new line.
field.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
  event.preventDefault();
  send();
});
