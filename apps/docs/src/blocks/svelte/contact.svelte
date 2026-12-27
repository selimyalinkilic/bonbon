<script lang="ts">
  import { Button, Card, Icon, Input, Option, Select, Textarea } from '@bonbon-ui/svelte';

  let sent = $state(false);

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    // Send new FormData(form) to your server here.
    form.reset();
    sent = true;
  };
</script>

<section class="contact">
  <div>
    <h2>Write to us</h2>
    <p>Somebody of the four of us reads it, most of the time before lunch.</p>
    <ul>
      <li>
        <Icon name="mail" />
        <a href="#mail">hello@example.com</a>
      </li>
      <li>
        <Icon name="chat" />
        <a href="#phone">+1 202 555 0143</a>
      </li>
      <li>
        <Icon name="clock" />
        Monday to Friday, 9 to 17
      </li>
    </ul>
  </div>
  <Card>
    <form onsubmit={submit}>
      <Input name="name" label="Name" autocomplete="name" required />
      <Input name="email" type="email" label="Email" autocomplete="email" required />
      <Select name="topic" label="About" value="order">
        <Option value="order">An order</Option>
        <Option value="coffee">A coffee</Option>
        <Option value="work">Working together</Option>
      </Select>
      <Textarea name="message" label="Message" rows={4} maxlength={500} counter required />
      <Button type="submit">Send</Button>
      <p role="status">{sent ? 'Thank you! We answer within a day.' : ''}</p>
    </form>
  </Card>
</section>
