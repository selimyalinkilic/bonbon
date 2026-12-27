import { Badge, Button, Checkbox, Signature } from '@bonbon-ui/react';
import { useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';

export function Contract() {
  const [signed, setSigned] = useState<{ picture: string; when: string }>();
  const figure = useRef<HTMLElement>(null);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Send the form to your server. The signature in it is the address of an SVG picture.
    const picture = String(new FormData(event.currentTarget).get('signature'));
    const when = new Date().toLocaleString('en', { dateStyle: 'long', timeStyle: 'short' });
    // Drawn at once, so that the focus finds its place.
    flushSync(() => setSigned({ picture, when }));
    figure.current?.focus();
  };

  return (
    <section className="contract">
      <header>
        <h1>Rent of the roastery kitchen</h1>
        <Badge variant={signed ? 'success' : 'warning'} live>
          {signed ? 'Signed' : 'Waiting for you'}
        </Badge>
      </header>
      <div className="contract-text" role="region" aria-label="Text of the contract" tabIndex={0}>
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
      {signed ? (
        <figure ref={figure} tabIndex={-1}>
          <img src={signed.picture} alt="Your signature" />
          <figcaption>Signed on {signed.when}. A copy is in your inbox.</figcaption>
        </figure>
      ) : (
        <form onSubmit={submit}>
          <Signature name="signature" label="Your signature" required />
          <Checkbox name="read" value="yes" required>
            I have read it and I agree
          </Checkbox>
          <div className="contract-actions">
            <Button variant="ghost" href="#print">
              Print it
            </Button>
            <Button type="submit">Sign it</Button>
          </div>
        </form>
      )}
    </section>
  );
}
