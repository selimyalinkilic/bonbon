<script lang="ts">
  import {
    Button,
    FieldGroup,
    Input,
    MaskedInput,
    PhoneInput,
    Step,
    Stepper,
  } from '@bonbon-ui/svelte';

  interface Props {
    /** What is to pay, in dollars. */
    total?: number;
    /** Somebody wants to see the basket again. */
    onback?: () => void;
    ondone?: () => void;
  }
  let { total = 60, onback, ondone }: Props = $props();
  let step = $state(2);

  const back = (event: MouseEvent) => {
    if (!onback) return;
    event.preventDefault();
    onback();
  };
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    // Card numbers belong to your payment provider: hand the form to its library here.
    step = 4;
    ondone?.();
  };
</script>

<section class="checkout">
  <h1>Checkout</h1>
  <Stepper {step} label="Order">
    <Step>Basket</Step>
    <Step>Address and payment</Step>
    <Step>Done</Step>
  </Stepper>
  <form onsubmit={submit}>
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
      <MaskedInput name="cvc" format="cvc" label="Security code" autocomplete="cc-csc" required />
    </FieldGroup>
    <div class="checkout-actions">
      <a href="#basket" onclick={back}>Back to the basket</a>
      <Button type="submit" size="lg">Pay ${total}</Button>
    </div>
  </form>
</section>
