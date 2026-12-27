<script lang="ts">
  import {
    Button,
    Card,
    Checkbox,
    Input,
    PasswordInput,
    Timeline,
    TimelineItem,
  } from '@bonbon-ui/svelte';

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    // Runs once the browser has checked the fields. Send them to your server here.
    console.log('sign up', new FormData(form).get('email'));
  };
</script>

<section class="sign-up">
  <div class="sign-up-side">
    <h1>Your first bag is on us</h1>
    <Timeline label="What happens next">
      <TimelineItem heading="Tell us how you brew" status="current">
        Two questions, one minute.
      </TimelineItem>
      <TimelineItem heading="We roast" status="upcoming">Every Tuesday morning.</TimelineItem>
      <TimelineItem heading="You taste" status="upcoming">Keep it, change it or stop.</TimelineItem>
    </Timeline>
  </div>
  <Card>
    {#snippet children()}
      <h2 slot="heading">Create an account</h2>
      <form onsubmit={submit}>
        <Input name="name" label="Name" autocomplete="name" required />
        <Input name="email" type="email" label="Email" autocomplete="email" required />
        <PasswordInput
          name="password"
          label="Password"
          autocomplete="new-password"
          meter
          minlength={8}
          required
        />
        <Checkbox name="terms" required>I accept the terms</Checkbox>
        <Button type="submit">Create account</Button>
      </form>
      <p>
        Already have one?
        <a href="#sign-in">Sign in</a>
      </p>
    {/snippet}
  </Card>
</section>
