import { Component, signal } from '@angular/core';
import { BbButton, BbInput } from '@bonbon-ui/angular';

@Component({
  selector: 'app-newsletter',
  imports: [BbButton, BbInput],
  template: `
    <section class="letter" aria-labelledby="letter-title">
      <div class="letter-box">
        <h2 id="letter-title">One letter a month</h2>
        <p>The new roast, a recipe and nothing else.</p>
        <form (submit)="submit($event)">
          <bb-input
            name="email"
            type="email"
            label="Email"
            autocomplete="email"
            placeholder="name@example.com"
            [required]="true"
          />
          <bb-button type="submit">Send it to me</bb-button>
        </form>
        <p role="status">{{ email() && 'Thank you. The next letter goes to ' + email() + '.' }}</p>
      </div>
    </section>
  `,
})
export class Newsletter {
  readonly email = signal('');

  submit(event: Event) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    // Send the address to your newsletter service here.
    this.email.set(String(new FormData(form).get('email')));
    form.reset();
  }
}
