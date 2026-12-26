<script setup lang="ts">
import {
  BbButton,
  BbCard,
  BbCheckbox,
  BbInput,
  BbPasswordInput,
  BbTimeline,
  BbTimelineItem,
} from '@bonbon-ui/vue';

const submit = (event: Event) => {
  const form = event.target as HTMLFormElement;
  // Runs once the browser has checked the fields. Send them to your server here.
  console.log('sign up', new FormData(form).get('email'));
};
</script>

<template>
  <section class="sign-up">
    <div class="sign-up-side">
      <h1>Your first bag is on us</h1>
      <BbTimeline label="What happens next">
        <BbTimelineItem heading="Tell us how you brew" status="current">
          Two questions, one minute.
        </BbTimelineItem>
        <BbTimelineItem heading="We roast" status="upcoming">Every Tuesday morning.</BbTimelineItem>
        <BbTimelineItem heading="You taste" status="upcoming">
          Keep it, change it or stop.
        </BbTimelineItem>
      </BbTimeline>
    </div>
    <BbCard>
      <h2 slot="heading">Create an account</h2>
      <form @submit.prevent="submit">
        <BbInput name="name" label="Name" autocomplete="name" required />
        <BbInput name="email" type="email" label="Email" autocomplete="email" required />
        <BbPasswordInput
          name="password"
          label="Password"
          autocomplete="new-password"
          meter
          :minlength="8"
          required
        />
        <BbCheckbox name="terms" required>I accept the terms</BbCheckbox>
        <BbButton type="submit">Create account</BbButton>
      </form>
      <p>
        Already have one?
        <a href="#sign-in">Sign in</a>
      </p>
    </BbCard>
  </section>
</template>
