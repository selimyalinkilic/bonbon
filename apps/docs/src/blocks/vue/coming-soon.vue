<script setup lang="ts">
import { BbBadge, BbButton, BbCountdown, BbInput } from '@bonbon-ui/vue';
import { ref } from 'vue';

// Your own day here, with its time zone: '2027-06-01T09:00:00Z'.
const opens = new Date(Date.now() + 12.4 * 86_400_000).toISOString();
const note = ref('One letter on the day, and a free bun with it.');

const submit = (event: Event) => {
  const form = event.target as HTMLFormElement;
  // Send the address to your newsletter here.
  note.value = `Thank you! We write to ${new FormData(form).get('email')}.`;
  form.reset();
};
</script>

<template>
  <section class="soon">
    <BbBadge dot pulse>Still in the oven</BbBadge>
    <h1>A bakery beside the roastery</h1>
    <p>Bread from six in the morning, buns until they are gone. The door opens in</p>
    <BbCountdown :until="opens" size="lg" label="Time until the bakery opens">
      <p class="soon-open">We are open. Come in!</p>
    </BbCountdown>
    <form @submit.prevent="submit">
      <BbInput name="email" type="email" label="Email" autocomplete="email" required />
      <BbButton type="submit">Tell me first</BbButton>
    </form>
    <p class="soon-note" role="status">{{ note }}</p>
  </section>
</template>
