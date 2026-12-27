import '@bonbon-ui/solid';
import 'bonbon-ui/button';
import 'bonbon-ui/input';
import { createSignal } from 'solid-js';

export function Newsletter() {
  const [email, setEmail] = createSignal('');
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    // Send the address to your newsletter service here.
    setEmail(String(new FormData(form).get('email')));
    form.reset();
  };

  return (
    <section class="letter" aria-labelledby="letter-title">
      <div class="letter-box">
        <h2 id="letter-title">One letter a month</h2>
        <p>The new roast, a recipe and nothing else.</p>
        <form onSubmit={submit}>
          <bb-input
            name="email"
            type="email"
            label="Email"
            autocomplete="email"
            placeholder="name@example.com"
            required
          />
          <bb-button type="submit">Send it to me</bb-button>
        </form>
        <p role="status">{email() && `Thank you. The next letter goes to ${email()}.`}</p>
      </div>
    </section>
  );
}
