<script lang="ts">
  import { Button, Input } from '@bonbon-ui/svelte';

  let email = $state('');

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    // Send the address to your newsletter service here.
    email = String(new FormData(form).get('email'));
    form.reset();
  };
</script>

<section class="letter" aria-labelledby="letter-title">
  <div class="letter-box">
    <h2 id="letter-title">One letter a month</h2>
    <p>The new roast, a recipe and nothing else.</p>
    <form onsubmit={submit}>
      <Input
        name="email"
        type="email"
        label="Email"
        autocomplete="email"
        placeholder="name@example.com"
        required
      />
      <Button type="submit">Send it to me</Button>
    </form>
    <p role="status">{email && `Thank you. The next letter goes to ${email}.`}</p>
  </div>
</section>
