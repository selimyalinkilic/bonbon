import '@bonbon-ui/solid';
import 'bonbon-ui/badge';
import 'bonbon-ui/button';
import 'bonbon-ui/checkbox';
import 'bonbon-ui/signature';
import { Show, createSignal, flush } from 'solid-js';

export function Contract() {
  let figure!: HTMLElement;
  const [signed, setSigned] = createSignal<{ picture: string; when: string }>();

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    // Send the form to your server. The signature in it is the address of an SVG picture.
    const picture = String(new FormData(event.target as HTMLFormElement).get('signature'));
    const when = new Date().toLocaleString('en', { dateStyle: 'long', timeStyle: 'short' });
    setSigned({ picture, when });
    // Drawn at once, so that the focus finds its place.
    flush();
    figure.focus();
  };

  return (
    <section class="contract">
      <header>
        <h1>Rent of the roastery kitchen</h1>
        <bb-badge variant={signed() ? 'success' : 'warning'} live>
          {signed() ? 'Signed' : 'Waiting for you'}
        </bb-badge>
      </header>
      <div class="contract-text" role="region" aria-label="Text of the contract" tabindex={0}>
        <h2>Who and what</h2>
        <p>
          Bean &amp; Cup lets the kitchen beside the roastery to Maya Chen, with the oven, the long
          table and everything in the blue cupboard.
        </p>
        <h2>When</h2>
        <p>Every Monday from seven to noon, for one year. The first Monday is 4 January 2027.</p>
        <h2>Price</h2>
        <p>$240 a month, by the fifth day of the month. Water and power are part of it.</p>
        <h2>The end</h2>
        <p>Both sides may end it with a letter, one month ahead. Nobody has to say why.</p>
      </div>
      <Show
        when={signed()}
        fallback={
          <form onSubmit={submit}>
            <bb-signature name="signature" label="Your signature" required />
            <bb-checkbox name="read" value="yes" required>
              I have read it and I agree
            </bb-checkbox>
            <div class="contract-actions">
              <bb-button variant="ghost" href="#print">
                Print it
              </bb-button>
              <bb-button type="submit">Sign it</bb-button>
            </div>
          </form>
        }
      >
        <figure ref={(el) => (figure = el)} tabindex={-1}>
          <img src={signed()?.picture} alt="Your signature" />
          <figcaption>Signed on {signed()?.when}. A copy is in your inbox.</figcaption>
        </figure>
      </Show>
    </section>
  );
}
