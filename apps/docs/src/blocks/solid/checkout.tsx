import '@bonbon-ui/solid';
import 'bonbon-ui/button';
import 'bonbon-ui/field-group';
import 'bonbon-ui/input';
import 'bonbon-ui/masked-input';
import 'bonbon-ui/phone-input';
import 'bonbon-ui/stepper';
import { createSignal } from 'solid-js';

interface Props {
  /** What is to pay, in dollars. */
  total?: number;
  /** Somebody wants to see the basket again. */
  onBack?: () => void;
  onDone?: () => void;
}

export function Checkout(props: Props) {
  const [step, setStep] = createSignal(2);
  const back = (event: MouseEvent) => {
    if (!props.onBack) return;
    event.preventDefault();
    props.onBack();
  };
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    // Card numbers belong to your payment provider: hand the form to its library here.
    setStep(4);
    props.onDone?.();
  };

  return (
    <section class="checkout">
      <h1>Checkout</h1>
      <bb-stepper step={step()} label="Order">
        <bb-step>Basket</bb-step>
        <bb-step>Address and payment</bb-step>
        <bb-step>Done</bb-step>
      </bb-stepper>
      <form onSubmit={submit}>
        <bb-field-group framed label="Where to" columns={2}>
          <bb-input name="name" label="Name" autocomplete="name" required />
          <bb-phone-input name="phone" label="Phone" country="GB" />
          <bb-input
            name="street"
            label="Street and number"
            autocomplete="street-address"
            required
          />
          <bb-input name="city" label="City" autocomplete="address-level2" required />
        </bb-field-group>
        <bb-field-group framed label="How to pay" columns={2}>
          <bb-masked-input
            name="card"
            format="card"
            label="Card number"
            autocomplete="cc-number"
            required
          />
          <bb-input name="holder" label="Name on the card" autocomplete="cc-name" required />
          <bb-masked-input
            name="expiry"
            format="expiry"
            label="Valid until"
            autocomplete="cc-exp"
            required
          />
          <bb-masked-input
            name="cvc"
            format="cvc"
            label="Security code"
            autocomplete="cc-csc"
            required
          />
        </bb-field-group>
        <div class="checkout-actions">
          <a href="#basket" onClick={back}>
            Back to the basket
          </a>
          <bb-button type="submit" size="lg">
            Pay ${props.total ?? 60}
          </bb-button>
        </div>
      </form>
    </section>
  );
}
