<script setup lang="ts">
import {
  BbButton,
  BbCard,
  BbCheckbox,
  BbDivider,
  BbIcon,
  BbInput,
  BbPasswordInput,
} from '@bonbon-ui/vue';

const submit = (event: Event) => {
  const form = event.target as HTMLFormElement;
  // Runs once the browser has checked the fields. Send them to your server here.
  const { email } = Object.fromEntries(new FormData(form));
  console.log('sign in', email);
};
</script>

<template>
  <section class="sign-in">
    <BbCard>
      <h1 slot="heading">Welcome back</h1>
      <form @submit.prevent="submit">
        <BbInput
          name="email"
          type="email"
          label="Email"
          autocomplete="email"
          placeholder="name@example.com"
          required
        />
        <BbPasswordInput
          name="password"
          label="Password"
          autocomplete="current-password"
          required
        />
        <div class="sign-in-row">
          <BbCheckbox name="remember">Stay signed in</BbCheckbox>
          <a href="#forgot">Forgot it?</a>
        </div>
        <BbButton type="submit">Sign in</BbButton>
      </form>
      <BbDivider label="or" />
      <BbButton class="sign-in-mail" variant="ghost">
        <BbIcon slot="start" name="mail" size="sm" />
        Send me a link
      </BbButton>
      <p>
        New here?
        <a href="#sign-up">Create an account</a>
      </p>
    </BbCard>
  </section>
</template>
