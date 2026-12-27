import '@bonbon-ui/solid';
import 'bonbon-ui/button';
import 'bonbon-ui/card';
import 'bonbon-ui/icon';
import 'bonbon-ui/input';
import 'bonbon-ui/select';
import 'bonbon-ui/textarea';
import { createSignal } from 'solid-js';

export function Contact() {
  const [sent, setSent] = createSignal(false);
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    // Send new FormData(form) to your server here.
    form.reset();
    setSent(true);
  };

  return (
    <section class="contact">
      <div>
        <h2>Write to us</h2>
        <p>Somebody of the four of us reads it, most of the time before lunch.</p>
        <ul>
          <li>
            <bb-icon name="mail" />
            <a href="#mail">hello@example.com</a>
          </li>
          <li>
            <bb-icon name="chat" />
            <a href="#phone">+1 202 555 0143</a>
          </li>
          <li>
            <bb-icon name="clock" /> Monday to Friday, 9 to 17
          </li>
        </ul>
      </div>
      <bb-card>
        <form onSubmit={submit}>
          <bb-input name="name" label="Name" autocomplete="name" required />
          <bb-input name="email" type="email" label="Email" autocomplete="email" required />
          <bb-select name="topic" label="About" value="order">
            <bb-option value="order">An order</bb-option>
            <bb-option value="coffee">A coffee</bb-option>
            <bb-option value="work">Working together</bb-option>
          </bb-select>
          <bb-textarea name="message" label="Message" rows={4} maxlength={500} counter required />
          <bb-button type="submit">Send</bb-button>
          <p role="status">{sent() ? 'Thank you! We answer within a day.' : ''}</p>
        </form>
      </bb-card>
    </section>
  );
}
