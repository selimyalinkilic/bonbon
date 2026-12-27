import '@bonbon-ui/solid';
import 'bonbon-ui/badge';
import 'bonbon-ui/button';
import 'bonbon-ui/countdown';
import 'bonbon-ui/input';
import { createSignal } from 'solid-js';

// Your own day here, with its time zone: '2027-06-01T09:00:00Z'.
const opens = new Date(Date.now() + 12.4 * 86_400_000).toISOString();

export function ComingSoon() {
  const [note, setNote] = createSignal('One letter on the day, and a free bun with it.');
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    // Send the address to your newsletter here.
    setNote(`Thank you! We write to ${new FormData(form).get('email')}.`);
    form.reset();
  };

  return (
    <section class="soon">
      <bb-badge dot pulse>
        Still in the oven
      </bb-badge>
      <h1>A bakery beside the roastery</h1>
      <p>Bread from six in the morning, buns until they are gone. The door opens in</p>
      <bb-countdown until={opens} size="lg" label="Time until the bakery opens">
        <p class="soon-open">We are open. Come in!</p>
      </bb-countdown>
      <form onSubmit={submit}>
        <bb-input name="email" type="email" label="Email" autocomplete="email" required />
        <bb-button type="submit">Tell me first</bb-button>
      </form>
      <p class="soon-note" role="status">
        {note()}
      </p>
    </section>
  );
}
