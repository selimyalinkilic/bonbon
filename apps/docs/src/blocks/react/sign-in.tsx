import { Button, Card, Checkbox, Divider, Icon, Input, PasswordInput } from '@bonbon-ui/react';
import type { FormEvent } from 'react';

export function SignIn() {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Runs once the browser has checked the fields. Send them to your server here.
    const { email } = Object.fromEntries(new FormData(event.currentTarget));
    console.log('sign in', email);
  };

  return (
    <section className="sign-in">
      <Card>
        <h1 slot="heading">Welcome back</h1>
        <form onSubmit={submit}>
          <Input
            name="email"
            type="email"
            label="Email"
            autocomplete="email"
            placeholder="name@example.com"
            required
          />
          <PasswordInput
            name="password"
            label="Password"
            autocomplete="current-password"
            required
          />
          <div className="sign-in-row">
            <Checkbox name="remember">Stay signed in</Checkbox>
            <a href="#forgot">Forgot it?</a>
          </div>
          <Button type="submit">Sign in</Button>
        </form>
        <Divider label="or" />
        <Button className="sign-in-mail" variant="ghost">
          <Icon slot="start" name="mail" size="sm" />
          Send me a link
        </Button>
        <p>
          New here? <a href="#sign-up">Create an account</a>
        </p>
      </Card>
    </section>
  );
}
