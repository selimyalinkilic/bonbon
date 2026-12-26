import {
  Alert,
  Button,
  CountrySelect,
  FieldGroup,
  Input,
  List,
  ListItem,
  Switch,
} from '@bonbon-ui/react';
import { toast } from 'bonbon-ui/toast';
import type { FormEvent } from 'react';

export function Settings() {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Send new FormData(event.currentTarget) to your server, then say that it worked.
    toast({ message: 'Your settings are saved', variant: 'success' });
  };

  return (
    <section className="settings">
      <h1>Settings</h1>
      <form onSubmit={submit}>
        <FieldGroup
          framed
          label="Profile"
          description="Shown on your orders and reviews."
          columns={2}
        >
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
              Deliveries
              <Switch slot="end" name="deliveries" aria-label="Deliveries" checked />
            </ListItem>
            <ListItem description="Once a month, before the new roast">
              Newsletter
              <Switch slot="end" name="newsletter" aria-label="Newsletter" />
            </ListItem>
            <ListItem description="Only when somebody signs in from a new place">
              Security
              <Switch slot="end" name="security" aria-label="Security" checked />
            </ListItem>
          </List>
        </div>
        <div className="settings-actions">
          <Button type="reset" variant="ghost">
            Undo changes
          </Button>
          <Button type="submit">Save</Button>
        </div>
      </form>
      <Alert variant="error" heading="Delete the account">
        Your orders and points are gone after that.{' '}
        <Button slot="action" size="sm" variant="danger">
          Delete my account
        </Button>
      </Alert>
    </section>
  );
}
