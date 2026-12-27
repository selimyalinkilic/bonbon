<script lang="ts">
  import { Button, Card, PinInput } from '@bonbon-ui/svelte';
  import type { BbPinInput } from 'bonbon-ui/pin-input';
  import { onMount } from 'svelte';

  let pin = $state<BbPinInput | null>(null);
  let value = $state('');
  let error = $state('');
  let inside = $state(false);
  let waiting = $state(true);
  let timer: ReturnType<typeof setTimeout>;

  const wait = () => {
    waiting = true;
    timer = setTimeout(() => (waiting = false), 30_000);
  };
  onMount(() => {
    wait();
    return () => clearTimeout(timer);
  });

  const typed = () => {
    if (value.length < 6) error = '';
  };
  const check = () => {
    // Ask your server here. This sample takes 123456.
    inside = value === '123456';
    error = inside ? '' : 'This code is not right';
  };
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    check();
  };
  const again = () => {
    // Send the code once more here.
    value = '';
    pin?.focus();
    wait();
  };
</script>

<section class="verify">
  <Card>
    {#snippet children()}
      <h1 slot="heading">Enter the code</h1>
      <form onsubmit={submit}>
        <p>We sent six numbers to the phone that ends with 43.</p>
        <PinInput
          bind:el={pin}
          bind:value
          name="code"
          label="Code"
          length={6}
          required
          {error}
          oninput={typed}
          onbb-complete={check}
        />
        <Button type="submit">Go on</Button>
      </form>
      <p class="verify-again" role="status">
        {inside
          ? 'Thank you, you are in.'
          : waiting
            ? 'You can ask for a new code in 30 seconds.'
            : 'Nothing arrived?'}
      </p>
      <Button class="verify-new" variant="ghost" disabled={waiting} onclick={again}>
        Send a new code
      </Button>
    {/snippet}
  </Card>
</section>
