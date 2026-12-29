import '@bonbonui/solid';
import 'bonbonui/button';
import 'bonbonui/card';
import 'bonbonui/checkbox';
import 'bonbonui/divider';
import 'bonbonui/icon';
import 'bonbonui/input';
import 'bonbonui/password-input';

export function SignIn() {
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    // Runs once the browser has checked the fields. Send them to your server here.
    const { email } = Object.fromEntries(new FormData(form));
    console.log('sign in', email);
  };

  return (
    <section class="sign-in">
      <bb-card>
        <h1 slot="heading">Welcome back</h1>
        <form onSubmit={submit}>
          <bb-input
            name="email"
            type="email"
            label="Email"
            autocomplete="email"
            placeholder="name@example.com"
            required
          />
          <bb-password-input
            name="password"
            label="Password"
            autocomplete="current-password"
            required
          />
          <div class="sign-in-row">
            <bb-checkbox name="remember">Stay signed in</bb-checkbox>
            <a href="#forgot">Forgot it?</a>
          </div>
          <bb-button type="submit">Sign in</bb-button>
        </form>
        <bb-divider label="or" />
        <bb-button class="sign-in-mail" variant="ghost">
          <bb-icon slot="start" name="mail" size="sm" />
          Send me a link
        </bb-button>
        <p>
          New here? <a href="#sign-up">Create an account</a>
        </p>
      </bb-card>
    </section>
  );
}
