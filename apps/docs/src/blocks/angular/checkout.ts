import { Component, input, output, signal } from '@angular/core';
import {
  BbButton,
  BbFieldGroup,
  BbInput,
  BbMaskedInput,
  BbPhoneInput,
  BbStep,
  BbStepper,
} from '@bonbon-ui/angular';

@Component({
  selector: 'app-checkout',
  imports: [BbButton, BbFieldGroup, BbInput, BbMaskedInput, BbPhoneInput, BbStep, BbStepper],
  template: `
    <section class="checkout">
      <h1>Checkout</h1>
      <bb-stepper [step]="step()" label="Order">
        <bb-step>Basket</bb-step>
        <bb-step>Address and payment</bb-step>
        <bb-step>Done</bb-step>
      </bb-stepper>
      <form (submit)="submit($event)">
        <bb-field-group [framed]="true" label="Where to" [columns]="2">
          <bb-input name="name" label="Name" autocomplete="name" [required]="true" />
          <bb-phone-input name="phone" label="Phone" country="GB" />
          <bb-input
            name="street"
            label="Street and number"
            autocomplete="street-address"
            [required]="true"
          />
          <bb-input name="city" label="City" autocomplete="address-level2" [required]="true" />
        </bb-field-group>
        <bb-field-group [framed]="true" label="How to pay" [columns]="2">
          <bb-masked-input
            name="card"
            format="card"
            label="Card number"
            autocomplete="cc-number"
            [required]="true"
          />
          <bb-input
            name="holder"
            label="Name on the card"
            autocomplete="cc-name"
            [required]="true"
          />
          <bb-masked-input
            name="expiry"
            format="expiry"
            label="Valid until"
            autocomplete="cc-exp"
            [required]="true"
          />
          <bb-masked-input
            name="cvc"
            format="cvc"
            label="Security code"
            autocomplete="cc-csc"
            [required]="true"
          />
        </bb-field-group>
        <div class="checkout-actions">
          <a href="#basket" (click)="back.emit($event)">Back to the basket</a>
          <bb-button type="submit" size="lg">Pay {{ '$' + total() }}</bb-button>
        </div>
      </form>
    </section>
  `,
})
export class Checkout {
  /** What is to pay, in dollars. */
  readonly total = input(60);
  /** Somebody wants to see the basket again. The event stops the link. */
  readonly back = output<Event>();
  readonly done = output();
  readonly step = signal(2);

  submit(event: Event) {
    event.preventDefault();
    // Card numbers belong to your payment provider: hand the form to its library here.
    this.step.set(4);
    this.done.emit();
  }
}
