<script lang="ts">
  import { Alert, Button, Card, Input } from '@bonbon-ui/svelte';
  import type { BbInput } from 'bonbon-ui/input';
  import { tick } from 'svelte';

  let email = $state('');
  let field = $state<BbInput | null>(null);
  let sent = $state<HTMLElement>();

  const submit = async (event: SubmitEvent) => {
    event.preventDefault();
    // Ask your server for the link here. Say the same for an unknown address.
    email = String(new FormData(event.target as HTMLFormElement).get('email'));
    await tick();
    sent?.focus();
  };
  const back = async () => {
    email = '';
    await tick();
    field?.focus();
  };
</script>

<section class="reset">
  <Card>
    {#snippet children()}
      <h1 slot="heading">Forgot your password?</h1>
      <form hidden={email !== ''} onsubmit={submit}>
        <p>Tell us your email. We send you a link to choose a new one.</p>
        <Input
          bind:el={field}
          name="email"
          type="email"
          label="Email"
          autocomplete="email"
          required
        />
        <Button type="submit">Send the link</Button>
      </form>
      <div bind:this={sent} class="reset-sent" tabindex="-1" hidden={email === ''}>
        <Alert variant="success" heading="Look into your inbox">
          The link for
          <strong>{email}</strong>
          works for one hour.
        </Alert>
        <Button variant="ghost" onclick={back}>Use another email</Button>
      </div>
      <p class="reset-back"><a href="#sign-in">Back to sign in</a></p>
    {/snippet}
  </Card>
</section>
