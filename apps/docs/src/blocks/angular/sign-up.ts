import { Component } from '@angular/core';
import {
  BbButton,
  BbCard,
  BbCheckbox,
  BbInput,
  BbPasswordInput,
  BbTimeline,
  BbTimelineItem,
} from '@bonbon-ui/angular';

@Component({
  selector: 'app-sign-up',
  imports: [BbButton, BbCard, BbCheckbox, BbInput, BbPasswordInput, BbTimeline, BbTimelineItem],
  template: `
    <section class="sign-up">
      <div class="sign-up-side">
        <h1>Your first bag is on us</h1>
        <bb-timeline label="What happens next">
          <bb-timeline-item heading="Tell us how you brew" status="current">
            Two questions, one minute.
          </bb-timeline-item>
          <bb-timeline-item heading="We roast" status="upcoming">
            Every Tuesday morning.
          </bb-timeline-item>
          <bb-timeline-item heading="You taste" status="upcoming">
            Keep it, change it or stop.
          </bb-timeline-item>
        </bb-timeline>
      </div>
      <bb-card>
        <h2 slot="heading">Create an account</h2>
        <form (submit)="submit($event)">
          <bb-input name="name" label="Name" autocomplete="name" [required]="true" />
          <bb-input
            name="email"
            type="email"
            label="Email"
            autocomplete="email"
            [required]="true"
          />
          <bb-password-input
            name="password"
            label="Password"
            autocomplete="new-password"
            [meter]="true"
            [minlength]="8"
            [required]="true"
          />
          <bb-checkbox name="terms" [required]="true">I accept the terms</bb-checkbox>
          <bb-button type="submit">Create account</bb-button>
        </form>
        <p>
          Already have one?
          <a href="#sign-in">Sign in</a>
        </p>
      </bb-card>
    </section>
  `,
})
export class SignUp {
  submit(event: Event) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    // Runs once the browser has checked the fields. Send them to your server here.
    console.log('sign up', new FormData(form).get('email'));
  }
}
