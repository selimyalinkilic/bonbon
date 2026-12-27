<script lang="ts">
  import { Badge, Button, Checkbox, Signature } from '@bonbon-ui/svelte';
  import { tick } from 'svelte';

  let signed = $state<{ picture: string; when: string }>();
  let figure = $state<HTMLElement>();

  const submit = async (event: SubmitEvent) => {
    event.preventDefault();
    // Send the form to your server. The signature in it is the address of an SVG picture.
    const picture = String(new FormData(event.target as HTMLFormElement).get('signature'));
    const when = new Date().toLocaleString('en', { dateStyle: 'long', timeStyle: 'short' });
    signed = { picture, when };
    await tick();
    figure?.focus();
  };
</script>

<section class="contract">
  <header>
    <h1>Rent of the roastery kitchen</h1>
    <Badge variant={signed ? 'success' : 'warning'} live>
      {signed ? 'Signed' : 'Waiting for you'}
    </Badge>
  </header>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div class="contract-text" role="region" aria-label="Text of the contract" tabindex="0">
    <h2>Who and what</h2>
    <p>
      Bean &amp; Cup lets the kitchen beside the roastery to Maya Chen, with the oven, the long
      table and everything in the blue cupboard.
    </p>
    <h2>When</h2>
    <p>Every Monday from seven to noon, for one year. The first Monday is 4 January 2027.</p>
    <h2>Price</h2>
    <p>$240 a month, by the fifth day of the month. Water and power are part of it.</p>
    <h2>The end</h2>
    <p>Both sides may end it with a letter, one month ahead. Nobody has to say why.</p>
  </div>
  {#if signed}
    <figure bind:this={figure} tabindex="-1">
      <img src={signed.picture} alt="Your signature" />
      <figcaption>Signed on {signed.when}. A copy is in your inbox.</figcaption>
    </figure>
  {:else}
    <form onsubmit={submit}>
      <Signature name="signature" label="Your signature" required />
      <Checkbox name="read" value="yes" required>I have read it and I agree</Checkbox>
      <div class="contract-actions">
        <Button variant="ghost" href="#print">Print it</Button>
        <Button type="submit">Sign it</Button>
      </div>
    </form>
  {/if}
</section>
