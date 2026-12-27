<script lang="ts">
  import { Badge, Button, Countdown, Input } from '@bonbon-ui/svelte';

  // Your own day here, with its time zone: '2027-06-01T09:00:00Z'.
  const opens = new Date(Date.now() + 12.4 * 86_400_000).toISOString();
  let note = $state('One letter on the day, and a free bun with it.');

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    // Send the address to your newsletter here.
    note = `Thank you! We write to ${new FormData(form).get('email')}.`;
    form.reset();
  };
</script>

<section class="soon">
  <Badge dot pulse>Still in the oven</Badge>
  <h1>A bakery beside the roastery</h1>
  <p>Bread from six in the morning, buns until they are gone. The door opens in</p>
  <Countdown until={opens} size="lg" label="Time until the bakery opens">
    <p class="soon-open">We are open. Come in!</p>
  </Countdown>
  <form onsubmit={submit}>
    <Input name="email" type="email" label="Email" autocomplete="email" required />
    <Button type="submit">Tell me first</Button>
  </form>
  <p class="soon-note" role="status">{note}</p>
</section>
