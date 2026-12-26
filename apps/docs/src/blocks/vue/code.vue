<script setup lang="ts">
import { BbButton, BbCard, BbPinInput } from '@bonbon-ui/vue';
import { onMounted, onUnmounted, ref, useTemplateRef } from 'vue';

const pin = useTemplateRef<InstanceType<typeof BbPinInput>>('pin');
const value = ref('');
const error = ref('');
const inside = ref(false);
const waiting = ref(true);
let timer: ReturnType<typeof setTimeout>;

const wait = () => {
  waiting.value = true;
  timer = setTimeout(() => (waiting.value = false), 30_000);
};
onMounted(wait);
onUnmounted(() => clearTimeout(timer));

const typed = () => {
  if (value.value.length < 6) error.value = '';
};
const check = () => {
  // Ask your server here. This sample takes 123456.
  inside.value = value.value === '123456';
  error.value = inside.value ? '' : 'This code is not right';
};
const again = () => {
  // Send the code once more here.
  value.value = '';
  pin.value?.$el.focus();
  wait();
};
</script>

<template>
  <section class="verify">
    <BbCard>
      <h1 slot="heading">Enter the code</h1>
      <form @submit.prevent="check">
        <p>We sent six numbers to the phone that ends with 43.</p>
        <BbPinInput
          ref="pin"
          v-model="value"
          name="code"
          label="Code"
          :length="6"
          required
          :error="error"
          @input="typed"
          @bb-complete="check"
        />
        <BbButton type="submit">Go on</BbButton>
      </form>
      <p class="verify-again" role="status">
        {{
          inside
            ? 'Thank you, you are in.'
            : waiting
              ? 'You can ask for a new code in 30 seconds.'
              : 'Nothing arrived?'
        }}
      </p>
      <BbButton class="verify-new" variant="ghost" :disabled="waiting" @click="again">
        Send a new code
      </BbButton>
    </BbCard>
  </section>
</template>
