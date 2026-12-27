import {
  Button,
  FieldGroup,
  Input,
  MaskedInput,
  PhoneInput,
  Step,
  Stepper,
} from '@bonbon-ui/react';
import { useState, type FormEvent } from 'react';

interface Props {
  /** What is to pay, in dollars. */
  total?: number;
  /** Instead of the link to the basket. */
  onBack?: () => void;
  onDone?: () => void;
}

export function Checkout({ total = 60, onBack, onDone }: Props) {
  const [step, setStep] = useState(2);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Card numbers belong to your payment provider: hand the form to its library here.
    setStep(4);
    onDone?.();
  };

  return (
    <section className="checkout">
      <h1>Checkout</h1>
      <Stepper step={step} label="Order">
        <Step>Basket</Step>
        <Step>Address and payment</Step>
        <Step>Done</Step>
      </Stepper>
      <form onSubmit={submit}>
        <FieldGroup framed label="Where to" columns={2}>
          <Input name="name" label="Name" autocomplete="name" required />
          <PhoneInput name="phone" label="Phone" country="GB" />
          <Input name="street" label="Street and number" autocomplete="street-address" required />
          <Input name="city" label="City" autocomplete="address-level2" required />
        </FieldGroup>
        <FieldGroup framed label="How to pay" columns={2}>
          <MaskedInput
            name="card"
            format="card"
            label="Card number"
            autocomplete="cc-number"
            required
          />
          <Input name="holder" label="Name on the card" autocomplete="cc-name" required />
          <MaskedInput
            name="expiry"
            format="expiry"
            label="Valid until"
            autocomplete="cc-exp"
            required
          />
          <MaskedInput
            name="cvc"
            format="cvc"
            label="Security code"
            autocomplete="cc-csc"
            required
          />
        </FieldGroup>
        <div className="checkout-actions">
          <a
            href="#basket"
            onClick={(event) => {
              if (!onBack) return;
              event.preventDefault();
              onBack();
            }}
          >
            Back to the basket
          </a>
          <Button type="submit" size="lg">
            {`Pay $${total}`}
          </Button>
        </div>
      </form>
    </section>
  );
}
