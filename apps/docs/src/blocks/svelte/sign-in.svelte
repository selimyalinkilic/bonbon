<script lang="ts">
  import { Button, Card, Checkbox, Divider, Icon, Input, PasswordInput } from '@bonbon-ui/svelte';

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    // Runs once the browser has checked the fields. Send them to your server here.
    const { email } = Object.fromEntries(new FormData(form));
    console.log('sign in', email);
  };
</script>

<section class="sign-in">
  <Card>
    {#snippet children()}
      <h1 slot="heading">Welcome back</h1>
      <form onsubmit={submit}>
        <Input
          name="email"
          type="email"
          label="Email"
          autocomplete="email"
          placeholder="name@example.com"
          required
        />
        <PasswordInput name="password" label="Password" autocomplete="current-password" required />
        <div class="sign-in-row">
          <Checkbox name="remember">Stay signed in</Checkbox>
          <a href="#forgot">Forgot it?</a>
        </div>
        <Button type="submit">Sign in</Button>
      </form>
      <Divider label="or" />
      <Button class="sign-in-mail" variant="ghost">
        {#snippet children()}
          <Icon slot="start" name="mail" size="sm" />Send me a link
        {/snippet}
      </Button>
      <p>
        New here?
        <a href="#sign-up">Create an account</a>
      </p>
    {/snippet}
  </Card>
</section>
