import { Alert, Button, Card, Input } from '@bonbon-ui/react';
import type { BbInput } from 'bonbon-ui/input';
import { useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';

export function Password() {
  const [email, setEmail] = useState('');
  const field = useRef<BbInput>(null);
  const sent = useRef<HTMLDivElement>(null);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Ask your server for the link here. Say the same for an unknown address.
    const given = String(new FormData(event.currentTarget).get('email'));
    // Drawn at once, so that the focus finds its place.
    flushSync(() => setEmail(given));
    sent.current?.focus();
  };
  const back = () => {
    flushSync(() => setEmail(''));
    field.current?.focus();
  };

  return (
    <section className="reset">
      <Card>
        <h1 slot="heading">Forgot your password?</h1>
        <form hidden={email !== ''} onSubmit={submit}>
          <p>Tell us your email. We send you a link to choose a new one.</p>
          <Input
            ref={field}
            name="email"
            type="email"
            label="Email"
            autocomplete="email"
            required
          />
          <Button type="submit">Send the link</Button>
        </form>
        <div ref={sent} className="reset-sent" tabIndex={-1} hidden={email === ''}>
          <Alert variant="success" heading="Look into your inbox">
            The link for <strong>{email}</strong> works for one hour.
          </Alert>
          <Button variant="ghost" onClick={back}>
            Use another email
          </Button>
        </div>
        <p className="reset-back">
          <a href="#sign-in">Back to sign in</a>
        </p>
      </Card>
    </section>
  );
}
