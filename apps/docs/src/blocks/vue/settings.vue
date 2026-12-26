<script setup lang="ts">
import {
  BbAlert,
  BbButton,
  BbCountrySelect,
  BbFieldGroup,
  BbInput,
  BbList,
  BbListItem,
  BbSwitch,
} from '@bonbon-ui/vue';
import { toast } from 'bonbon-ui/toast';

const submit = () => {
  // Send the form to your server, then say that it worked.
  toast({ message: 'Your settings are saved', variant: 'success' });
};
</script>

<template>
  <section class="settings">
    <h1>Settings</h1>
    <form @submit.prevent="submit">
      <BbFieldGroup
        framed
        label="Profile"
        description="Shown on your orders and reviews."
        :columns="2"
      >
        <BbInput name="first" label="First name" value="Maya" autocomplete="given-name" />
        <BbInput name="last" label="Last name" value="Chen" autocomplete="family-name" />
        <BbInput
          name="email"
          type="email"
          label="Email"
          value="maya@example.com"
          autocomplete="email"
          required
        />
        <BbCountrySelect name="country" label="Country" value="GB" />
      </BbFieldGroup>
      <div>
        <h2 id="settings-news">Messages</h2>
        <BbList label="Messages">
          <BbListItem description="When a parcel leaves or is late">
            Deliveries
            <BbSwitch slot="end" name="deliveries" aria-label="Deliveries" checked />
          </BbListItem>
          <BbListItem description="Once a month, before the new roast">
            Newsletter
            <BbSwitch slot="end" name="newsletter" aria-label="Newsletter" />
          </BbListItem>
          <BbListItem description="Only when somebody signs in from a new place">
            Security
            <BbSwitch slot="end" name="security" aria-label="Security" checked />
          </BbListItem>
        </BbList>
      </div>
      <div class="settings-actions">
        <BbButton type="reset" variant="ghost">Undo changes</BbButton>
        <BbButton type="submit">Save</BbButton>
      </div>
    </form>
    <BbAlert variant="error" heading="Delete the account">
      Your orders and points are gone after that.
      <BbButton slot="action" size="sm" variant="danger">Delete my account</BbButton>
    </BbAlert>
  </section>
</template>
