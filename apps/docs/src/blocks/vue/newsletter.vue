<script setup lang="ts">
import { BbButton, BbInput } from '@bonbon-ui/vue';
import { ref } from 'vue';

const email = ref('');
const submit = (event: Event) => {
  const form = event.target as HTMLFormElement;
  // Send the address to your newsletter service here.
  email.value = String(new FormData(form).get('email'));
  form.reset();
};
</script>

<template>
  <section class="letter" aria-labelledby="letter-title">
    <div class="letter-box">
      <h2 id="letter-title">One letter a month</h2>
      <p>The new roast, a recipe and nothing else.</p>
      <form @submit.prevent="submit">
        <BbInput
          name="email"
          type="email"
          label="Email"
          autocomplete="email"
          placeholder="name@example.com"
          required
        />
        <BbButton type="submit">Send it to me</BbButton>
      </form>
      <p role="status">{{ email && `Thank you. The next letter goes to ${email}.` }}</p>
    </div>
  </section>
</template>
