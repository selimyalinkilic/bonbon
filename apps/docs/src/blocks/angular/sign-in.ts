import { Component } from '@angular/core';
import {
  BbButton,
  BbCard,
  BbCheckbox,
  BbDivider,
  BbIcon,
  BbInput,
  BbPasswordInput,
} from '@bonbon-ui/angular';

@Component({
  selector: 'app-sign-in',
  imports: [BbButton, BbCard, BbCheckbox, BbDivider, BbIcon, BbInput, BbPasswordInput],
  template: `
    <section class="sign-in">
      <bb-card>
        <h1 slot="heading">Welcome back</h1>
        <form (submit)="submit($event)">
          <bb-input
            name="email"
            type="email"
            label="Email"
            autocomplete="email"
            placeholder="name@example.com"
            [required]="true"
          />
          <bb-password-input
            name="password"
            label="Password"
            autocomplete="current-password"
            [required]="true"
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
          New here?
          <a href="#sign-up">Create an account</a>
        </p>
      </bb-card>
    </section>
  `,
})
export class SignIn {
  submit(event: Event) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    // Runs once the browser has checked the fields. Send them to your server here.
    const { email } = Object.fromEntries(new FormData(form));
    console.log('sign in', email);
  }
}
