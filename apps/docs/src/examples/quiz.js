import 'bonbon-ui';

const questions = [
  { text: 'Which planet has the shortest day?', options: ['Earth', 'Jupiter', 'Mars'], answer: 1 },
  { text: 'How many hearts does an octopus have?', options: ['One', 'Two', 'Three'], answer: 2 },
  {
    text: 'What is a group of flamingos called?',
    options: ['A flamboyance', 'A parade', 'A blush'],
    answer: 0,
  },
];

const form = document.querySelector('#quiz');
const group = form.querySelector('bb-radio-group');
const progress = form.querySelector('bb-progress');
const button = form.querySelector('bb-button');
const part = (name) => form.querySelector(`[data-${name}]`);

let step = 0;
let score = 0;
let checked = false;

function ask() {
  const { text, options } = questions[step];
  checked = false;
  part('step').textContent = `Question ${step + 1} of ${questions.length}`;
  part('question').textContent = text;
  part('result').textContent = '';
  group.hidden = false;
  group.disabled = false;
  group.value = null;
  group.replaceChildren(
    ...options.map((option, index) => {
      const radio = document.createElement('bb-radio');
      radio.value = String(index);
      radio.textContent = option;
      return radio;
    }),
  );
  button.textContent = 'Check answer';
}

function check() {
  if (group.value === null) {
    part('result').textContent = 'Pick an answer first.';
    return;
  }
  const { options, answer } = questions[step];
  const right = Number(group.value) === answer;
  if (right) score += 1;
  checked = true;
  group.disabled = true;
  progress.value = ((step + 1) / questions.length) * 100;
  part('result').textContent = right ? 'Correct!' : `Not quite. It is ${options[answer]}.`;
  button.textContent = step + 1 < questions.length ? 'Next question' : 'See your score';
}

function next() {
  step += 1;
  if (step < questions.length) {
    ask();
  } else if (step === questions.length) {
    part('step').textContent = 'Finished';
    part('question').textContent = `You got ${score} of ${questions.length}`;
    part('result').textContent =
      score === questions.length ? 'A perfect round.' : 'Have another go?';
    group.hidden = true;
    button.textContent = 'Play again';
  } else {
    step = 0;
    score = 0;
    progress.value = 0;
    ask();
  }
  // The question changed: move there, so the keyboard and screen readers follow.
  part('question').focus();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (checked) next();
  else check();
});

await customElements.whenDefined('bb-radio-group');
ask();
