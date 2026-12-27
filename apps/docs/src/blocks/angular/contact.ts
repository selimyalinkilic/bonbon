import { Component, signal } from '@angular/core';
import {
  BbButton,
  BbCard,
  BbIcon,
  BbInput,
  BbOption,
  BbSelect,
  BbTextarea,
} from '@bonbon-ui/angular';

@Component({
  selector: 'app-contact',
  imports: [BbButton, BbCard, BbIcon, BbInput, BbOption, BbSelect, BbTextarea],
  template: `
    <section class="contact">
      <div>
        <h2>Write to us</h2>
        <p>Somebody of the four of us reads it, most of the time before lunch.</p>
        <ul>
          <li>
            <bb-icon name="mail" />
            <a href="#mail">hello&#64;example.com</a>
          </li>
          <li>
            <bb-icon name="chat" />
            <a href="#phone">+1 202 555 0143</a>
          </li>
          <li>
            <bb-icon name="clock" />
            Monday to Friday, 9 to 17
          </li>
        </ul>
      </div>
      <bb-card>
        <form (submit)="submit($event)">
          <bb-input name="name" label="Name" autocomplete="name" [required]="true" />
          <bb-input
            name="email"
            type="email"
            label="Email"
            autocomplete="email"
            [required]="true"
          />
          <bb-select name="topic" label="About" value="order">
            <bb-option value="order">An order</bb-option>
            <bb-option value="coffee">A coffee</bb-option>
            <bb-option value="work">Working together</bb-option>
          </bb-select>
          <bb-textarea
            name="message"
            label="Message"
            [rows]="4"
            [maxlength]="500"
            [counter]="true"
            [required]="true"
          />
          <bb-button type="submit">Send</bb-button>
          <p role="status">{{ sent() ? 'Thank you! We answer within a day.' : '' }}</p>
        </form>
      </bb-card>
    </section>
  `,
})
export class Contact {
  readonly sent = signal(false);

  submit(event: Event) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    // Send new FormData(form) to your server here.
    form.reset();
    this.sent.set(true);
  }
}
