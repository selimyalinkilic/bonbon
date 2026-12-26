<script setup lang="ts">
import { BbButton, BbCard, BbIcon, BbInput, BbOption, BbSelect, BbTextarea } from '@bonbon-ui/vue';
import { ref } from 'vue';

const sent = ref(false);
const submit = (event: Event) => {
  const form = event.target as HTMLFormElement;
  // Send new FormData(form) to your server here.
  form.reset();
  sent.value = true;
};
</script>

<template>
  <section class="contact">
    <div>
      <h2>Write to us</h2>
      <p>Somebody of the four of us reads it, most of the time before lunch.</p>
      <ul>
        <li>
          <BbIcon name="mail" />
          <a href="#mail">hello@example.com</a>
        </li>
        <li>
          <BbIcon name="chat" />
          <a href="#phone">+1 202 555 0143</a>
        </li>
        <li>
          <BbIcon name="clock" />
          Monday to Friday, 9 to 17
        </li>
      </ul>
    </div>
    <BbCard>
      <form @submit.prevent="submit">
        <BbInput name="name" label="Name" autocomplete="name" required />
        <BbInput name="email" type="email" label="Email" autocomplete="email" required />
        <BbSelect name="topic" label="About" value="order">
          <BbOption value="order">An order</BbOption>
          <BbOption value="coffee">A coffee</BbOption>
          <BbOption value="work">Working together</BbOption>
        </BbSelect>
        <BbTextarea name="message" label="Message" :rows="4" :maxlength="500" counter required />
        <BbButton type="submit">Send</BbButton>
        <p role="status">{{ sent ? 'Thank you! We answer within a day.' : '' }}</p>
      </form>
    </BbCard>
  </section>
</template>
