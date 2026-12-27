import { Component, signal } from '@angular/core';
import { BbBadge, BbButton, BbCountdown, BbInput } from '@bonbon-ui/angular';

// Your own day here, with its time zone: '2027-06-01T09:00:00Z'.
const opens = new Date(Date.now() + 12.4 * 86_400_000).toISOString();

@Component({
  selector: 'app-coming-soon',
  imports: [BbBadge, BbButton, BbCountdown, BbInput],
  template: `
    <section class="soon">
      <bb-badge [dot]="true" [pulse]="true">Still in the oven</bb-badge>
      <h1>A bakery beside the roastery</h1>
      <p>Bread from six in the morning, buns until they are gone. The door opens in</p>
      <bb-countdown [until]="opens" size="lg" label="Time until the bakery opens">
        <p class="soon-open">We are open. Come in!</p>
      </bb-countdown>
      <form (submit)="submit($event)">
        <bb-input name="email" type="email" label="Email" autocomplete="email" [required]="true" />
        <bb-button type="submit">Tell me first</bb-button>
      </form>
      <p class="soon-note" role="status">{{ note() }}</p>
    </section>
  `,
})
export class ComingSoon {
  readonly opens = opens;
  readonly note = signal('One letter on the day, and a free bun with it.');

  submit(event: Event) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    // Send the address to your newsletter here.
    this.note.set(`Thank you! We write to ${new FormData(form).get('email')}.`);
    form.reset();
  }
}
