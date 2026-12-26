<script setup lang="ts">
import { BbAlert, BbButton, BbCard, BbInput } from '@bonbon-ui/vue';
import { nextTick, ref, useTemplateRef } from 'vue';

const email = ref('');
const field = useTemplateRef<InstanceType<typeof BbInput>>('field');
const sent = useTemplateRef<HTMLElement>('sent');

const submit = async (event: Event) => {
  // Ask your server for the link here. Say the same for an unknown address.
  email.value = String(new FormData(event.target as HTMLFormElement).get('email'));
  await nextTick();
  sent.value?.focus();
};
const back = async () => {
  email.value = '';
  await nextTick();
  field.value?.$el.focus();
};
</script>

<template>
  <section class="reset">
    <BbCard>
      <h1 slot="heading">Forgot your password?</h1>
      <form :hidden="email !== ''" @submit.prevent="submit">
        <p>Tell us your email. We send you a link to choose a new one.</p>
        <BbInput
          ref="field"
          name="email"
          type="email"
          label="Email"
          autocomplete="email"
          required
        />
        <BbButton type="submit">Send the link</BbButton>
      </form>
      <div ref="sent" class="reset-sent" tabindex="-1" :hidden="email === ''">
        <BbAlert variant="success" heading="Look into your inbox">
          The link for
          <strong>{{ email }}</strong>
          works for one hour.
        </BbAlert>
        <BbButton variant="ghost" @click="back">Use another email</BbButton>
      </div>
      <p class="reset-back"><a href="#sign-in">Back to sign in</a></p>
    </BbCard>
  </section>
</template>
