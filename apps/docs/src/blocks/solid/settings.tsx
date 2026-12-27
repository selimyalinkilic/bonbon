import '@bonbon-ui/solid';
import 'bonbon-ui/alert';
import 'bonbon-ui/button';
import 'bonbon-ui/country-select';
import 'bonbon-ui/field-group';
import 'bonbon-ui/input';
import 'bonbon-ui/list';
import 'bonbon-ui/switch';
import { toast } from 'bonbon-ui/toast';

export function Settings() {
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    // Send the form to your server, then say that it worked.
    toast({ message: 'Your settings are saved', variant: 'success' });
  };

  return (
    <section class="settings">
      <h1>Settings</h1>
      <form onSubmit={submit}>
        <bb-field-group
          framed
          label="Profile"
          description="Shown on your orders and reviews."
          columns={2}
        >
          <bb-input name="first" label="First name" value="Maya" autocomplete="given-name" />
          <bb-input name="last" label="Last name" value="Chen" autocomplete="family-name" />
          <bb-input
            name="email"
            type="email"
            label="Email"
            value="maya@example.com"
            autocomplete="email"
            required
          />
          <bb-country-select name="country" label="Country" value="GB" />
        </bb-field-group>
        <div>
          <h2 id="settings-news">Messages</h2>
          <bb-list label="Messages">
            <bb-list-item description="When a parcel leaves or is late">
              Deliveries
              <bb-switch slot="end" name="deliveries" aria-label="Deliveries" checked />
            </bb-list-item>
            <bb-list-item description="Once a month, before the new roast">
              Newsletter
              <bb-switch slot="end" name="newsletter" aria-label="Newsletter" />
            </bb-list-item>
            <bb-list-item description="Only when somebody signs in from a new place">
              Security
              <bb-switch slot="end" name="security" aria-label="Security" checked />
            </bb-list-item>
          </bb-list>
        </div>
        <div class="settings-actions">
          <bb-button type="reset" variant="ghost">
            Undo changes
          </bb-button>
          <bb-button type="submit">Save</bb-button>
        </div>
      </form>
      <bb-alert variant="error" heading="Delete the account">
        Your orders and points are gone after that.
        <bb-button slot="action" size="sm" variant="danger">
          Delete my account
        </bb-button>
      </bb-alert>
    </section>
  );
}
