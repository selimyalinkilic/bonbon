import '@bonbon-ui/solid';
import 'bonbon-ui/alert';
import 'bonbon-ui/button';
import 'bonbon-ui/card';
import 'bonbon-ui/input';
import type { BbInput } from 'bonbon-ui/input';
import { createSignal, flush } from 'solid-js';

export function Password() {
  let field!: BbInput;
  let sent!: HTMLElement;
  const [email, setEmail] = createSignal('');

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    // Ask your server for the link here. Say the same for an unknown address.
    setEmail(String(new FormData(event.target as HTMLFormElement).get('email')));
    // Drawn at once, so that the focus finds its place.
    flush();
    sent.focus();
  };
  const back = () => {
    setEmail('');
    flush();
    field.focus();
  };

  return (
    <section class="reset">
      <bb-card>
        <h1 slot="heading">Forgot your password?</h1>
        <form hidden={email() !== ''} onSubmit={submit}>
          <p>Tell us your email. We send you a link to choose a new one.</p>
          <bb-input
            ref={(el) => (field = el as BbInput)}
            name="email"
            type="email"
            label="Email"
            autocomplete="email"
            required
          />
          <bb-button type="submit">Send the link</bb-button>
        </form>
        <div ref={(el) => (sent = el)} class="reset-sent" tabindex={-1} hidden={email() === ''}>
          <bb-alert variant="success" heading="Look into your inbox">
            The link for <strong>{email()}</strong> works for one hour.
          </bb-alert>
          <bb-button variant="ghost" onClick={back}>
            Use another email
          </bb-button>
        </div>
        <p class="reset-back">
          <a href="#sign-in">Back to sign in</a>
        </p>
      </bb-card>
    </section>
  );
}
