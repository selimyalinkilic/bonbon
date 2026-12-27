<script setup lang="ts">
import {
  BbButton,
  BbFieldGroup,
  BbInput,
  BbMaskedInput,
  BbPhoneInput,
  BbStep,
  BbStepper,
} from '@bonbon-ui/vue';
import { ref } from 'vue';

withDefaults(
  defineProps<{
    /** What is to pay, in dollars. */
    total?: number;
  }>(),
  { total: 60 },
);
/** `back`: somebody wants to see the basket again. */
const emit = defineEmits<{ back: [event: MouseEvent]; done: [] }>();

const step = ref(2);
const submit = () => {
  // Card numbers belong to your payment provider: hand the form to its library here.
  step.value = 4;
  emit('done');
};
</script>

<template>
  <section class="checkout">
    <h1>Checkout</h1>
    <BbStepper :step="step" label="Order">
      <BbStep>Basket</BbStep>
      <BbStep>Address and payment</BbStep>
      <BbStep>Done</BbStep>
    </BbStepper>
    <form @submit.prevent="submit">
      <BbFieldGroup framed label="Where to" :columns="2">
        <BbInput name="name" label="Name" autocomplete="name" required />
        <BbPhoneInput name="phone" label="Phone" country="GB" />
        <BbInput name="street" label="Street and number" autocomplete="street-address" required />
        <BbInput name="city" label="City" autocomplete="address-level2" required />
      </BbFieldGroup>
      <BbFieldGroup framed label="How to pay" :columns="2">
        <BbMaskedInput
          name="card"
          format="card"
          label="Card number"
          autocomplete="cc-number"
          required
        />
        <BbInput name="holder" label="Name on the card" autocomplete="cc-name" required />
        <BbMaskedInput
          name="expiry"
          format="expiry"
          label="Valid until"
          autocomplete="cc-exp"
          required
        />
        <BbMaskedInput
          name="cvc"
          format="cvc"
          label="Security code"
          autocomplete="cc-csc"
          required
        />
      </BbFieldGroup>
      <div class="checkout-actions">
        <a href="#basket" @click="emit('back', $event)">Back to the basket</a>
        <BbButton type="submit" size="lg">Pay ${{ total }}</BbButton>
      </div>
    </form>
  </section>
</template>
