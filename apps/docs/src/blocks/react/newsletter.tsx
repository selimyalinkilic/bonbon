import { Button, Input } from '@bonbon-ui/react';
import { useState, type FormEvent } from 'react';

export function Newsletter() {
  const [email, setEmail] = useState('');
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Send the address to your newsletter service here.
    setEmail(String(new FormData(event.currentTarget).get('email')));
    event.currentTarget.reset();
  };

  return (
    <section className="letter" aria-labelledby="letter-title">
      <div className="letter-box">
        <h2 id="letter-title">One letter a month</h2>
        <p>The new roast, a recipe and nothing else.</p>
        <form onSubmit={submit}>
          <Input
            name="email"
            type="email"
            label="Email"
            autocomplete="email"
            placeholder="name@example.com"
            required
          />
          <Button type="submit">Send it to me</Button>
        </form>
        <p role="status">{email && `Thank you. The next letter goes to ${email}.`}</p>
      </div>
    </section>
  );
}
