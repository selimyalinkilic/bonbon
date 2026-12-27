import '@bonbon-ui/solid';
import 'bonbon-ui/button';
import 'bonbon-ui/card';
import 'bonbon-ui/pin-input';
import type { BbPinInput } from 'bonbon-ui/pin-input';
import { createSignal, onSettled } from 'solid-js';

export function Code() {
  let pin!: BbPinInput;
  let timer: ReturnType<typeof setTimeout>;
  const [value, setValue] = createSignal('');
  const [error, setError] = createSignal('');
  const [inside, setInside] = createSignal(false);
  const [waiting, setWaiting] = createSignal(true);

  const wait = () => {
    timer = setTimeout(() => setWaiting(false), 30_000);
  };
  onSettled(() => {
    wait();
    return () => clearTimeout(timer);
  });

  const typed = () => {
    setValue(pin.value);
    if (pin.value.length < 6) setError('');
  };
  const check = () => {
    // Ask your server here. This sample takes 123456.
    const right = pin.value === '123456';
    setInside(right);
    setError(right ? '' : 'This code is not right');
  };
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    check();
  };
  const again = () => {
    // Send the code once more here.
    setValue('');
    setWaiting(true);
    pin.focus();
    wait();
  };

  return (
    <section class="verify">
      <bb-card>
        <h1 slot="heading">Enter the code</h1>
        <form onSubmit={submit}>
          <p>We sent six numbers to the phone that ends with 43.</p>
          <bb-pin-input
            ref={(el) => {
              pin = el as BbPinInput;
              el.addEventListener('bb-complete', check);
            }}
            name="code"
            label="Code"
            length={6}
            required
            error={error()}
            prop:value={value()}
            onInput={typed}
          />
          <bb-button type="submit">Go on</bb-button>
        </form>
        <p class="verify-again" role="status">
          {inside()
            ? 'Thank you, you are in.'
            : waiting()
              ? 'You can ask for a new code in 30 seconds.'
              : 'Nothing arrived?'}
        </p>
        <bb-button class="verify-new" variant="ghost" disabled={waiting()} onClick={again}>
          Send a new code
        </bb-button>
      </bb-card>
    </section>
  );
}
