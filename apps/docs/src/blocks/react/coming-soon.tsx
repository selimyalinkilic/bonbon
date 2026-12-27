import { Badge, Button, Countdown, Input } from '@bonbon-ui/react';
import { useState, type FormEvent } from 'react';

// Your own day here, with its time zone: '2027-06-01T09:00:00Z'.
const opens = new Date(Date.now() + 12.4 * 86_400_000).toISOString();

export function ComingSoon() {
  const [note, setNote] = useState('One letter on the day, and a free bun with it.');
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Send the address to your newsletter here.
    setNote(`Thank you! We write to ${new FormData(event.currentTarget).get('email')}.`);
    event.currentTarget.reset();
  };

  return (
    <section className="soon">
      <Badge dot pulse>
        Still in the oven
      </Badge>
      <h1>A bakery beside the roastery</h1>
      <p>Bread from six in the morning, buns until they are gone. The door opens in</p>
      <Countdown until={opens} size="lg" label="Time until the bakery opens">
        <p className="soon-open">We are open. Come in!</p>
      </Countdown>
      <form onSubmit={submit}>
        <Input name="email" type="email" label="Email" autocomplete="email" required />
        <Button type="submit">Tell me first</Button>
      </form>
      <p className="soon-note" role="status">
        {note}
      </p>
    </section>
  );
}
