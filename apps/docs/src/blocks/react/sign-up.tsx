import {
  Button,
  Card,
  Checkbox,
  Input,
  PasswordInput,
  Timeline,
  TimelineItem,
} from '@bonbon-ui/react';
import type { FormEvent } from 'react';

export function SignUp() {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Runs once the browser has checked the fields. Send them to your server here.
    console.log('sign up', new FormData(event.currentTarget).get('email'));
  };

  return (
    <section className="sign-up">
      <div className="sign-up-side">
        <h1>Your first bag is on us</h1>
        <Timeline label="What happens next">
          <TimelineItem heading="Tell us how you brew" status="current">
            Two questions, one minute.
          </TimelineItem>
          <TimelineItem heading="We roast" status="upcoming">
            Every Tuesday morning.
          </TimelineItem>
          <TimelineItem heading="You taste" status="upcoming">
            Keep it, change it or stop.
          </TimelineItem>
        </Timeline>
      </div>
      <Card>
        <h2 slot="heading">Create an account</h2>
        <form onSubmit={submit}>
          <Input name="name" label="Name" autocomplete="name" required />
          <Input name="email" type="email" label="Email" autocomplete="email" required />
          <PasswordInput
            name="password"
            label="Password"
            autocomplete="new-password"
            meter
            minlength={8}
            required
          />
          <Checkbox name="terms" required>
            I accept the terms
          </Checkbox>
          <Button type="submit">Create account</Button>
        </form>
        <p>
          Already have one? <a href="#sign-in">Sign in</a>
        </p>
      </Card>
    </section>
  );
}
