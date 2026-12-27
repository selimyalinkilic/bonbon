<script lang="ts">
  import {
    Alert,
    Button,
    CountrySelect,
    FieldGroup,
    Input,
    List,
    ListItem,
    Switch,
  } from '@bonbon-ui/svelte';
  import { toast } from 'bonbon-ui/toast';

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    // Send the form to your server, then say that it worked.
    toast({ message: 'Your settings are saved', variant: 'success' });
  };
</script>

<section class="settings">
  <h1>Settings</h1>
  <form onsubmit={submit}>
    <FieldGroup framed label="Profile" description="Shown on your orders and reviews." columns={2}>
      <Input name="first" label="First name" value="Maya" autocomplete="given-name" />
      <Input name="last" label="Last name" value="Chen" autocomplete="family-name" />
      <Input
        name="email"
        type="email"
        label="Email"
        value="maya@example.com"
        autocomplete="email"
        required
      />
      <CountrySelect name="country" label="Country" value="GB" />
    </FieldGroup>
    <div>
      <h2 id="settings-news">Messages</h2>
      <List label="Messages">
        <ListItem description="When a parcel leaves or is late">
          {#snippet children()}
            Deliveries<Switch slot="end" name="deliveries" aria-label="Deliveries" checked />
          {/snippet}
        </ListItem>
        <ListItem description="Once a month, before the new roast">
          {#snippet children()}
            Newsletter<Switch slot="end" name="newsletter" aria-label="Newsletter" />
          {/snippet}
        </ListItem>
        <ListItem description="Only when somebody signs in from a new place">
          {#snippet children()}
            Security<Switch slot="end" name="security" aria-label="Security" checked />
          {/snippet}
        </ListItem>
      </List>
    </div>
    <div class="settings-actions">
      <Button type="reset" variant="ghost">Undo changes</Button>
      <Button type="submit">Save</Button>
    </div>
  </form>
  <Alert variant="error" heading="Delete the account">
    {#snippet children()}
      Your orders and points are gone after that.<Button slot="action" size="sm" variant="danger">
        Delete my account
      </Button>
    {/snippet}
  </Alert>
</section>
