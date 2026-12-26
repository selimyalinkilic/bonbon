<script setup lang="ts">
import {
  BbBadge,
  BbButton,
  BbCard,
  BbCheckbox,
  BbDialog,
  BbInput,
  BbOption,
  BbProgress,
  BbSelect,
  BbSwitch,
  BbTab,
  BbTabPanel,
  BbTabs,
  BbThemeToggle,
  BbToastRegion,
} from '@bonbon-ui/vue';
import { toast } from 'bonbon-ui/toast';

useHead({ title: 'bonbonUI on Nuxt' });

const name = ref('Robin');
const language = ref('en');
const newsletter = ref(true);
const terms = ref(false);
const confirming = ref(false);
const saved = ref(0);

function save() {
  saved.value += 1;
  toast({ message: `Saved settings for ${name.value}`, variant: 'success', testId: 'saved-toast' });
}

function remove() {
  confirming.value = false;
  toast({ message: 'Account deleted', variant: 'error', testId: 'deleted-toast' });
}
</script>

<template>
  <main class="page">
    <div class="row" style="justify-content: space-between">
      <h1>Settings</h1>
      <BbThemeToggle />
    </div>

    <BbCard>
      <BbTabs value="profile">
        <BbTab value="profile">Profile</BbTab>
        <BbTab value="notifications">Notifications</BbTab>
        <BbTabPanel value="profile">
          <div class="stack">
            <BbInput v-model="name" label="Name" name="name" />
            <BbSelect v-model="language" label="Language">
              <BbOption value="en">English</BbOption>
              <BbOption value="de">Deutsch</BbOption>
            </BbSelect>
            <BbProgress label="Profile complete" :value="saved > 0 ? 100 : 60" show-value />
          </div>
        </BbTabPanel>
        <BbTabPanel value="notifications">
          <div class="stack">
            <BbSwitch v-model="newsletter">Send the newsletter</BbSwitch>
            <BbCheckbox v-model="terms">I read the terms</BbCheckbox>
          </div>
        </BbTabPanel>
      </BbTabs>
    </BbCard>

    <div class="row">
      <BbButton data-testid="save" @click="save">Save</BbButton>
      <BbButton variant="danger" data-testid="delete" @click="confirming = true">
        Delete account
      </BbButton>
      <BbBadge>{{ saved }} saved</BbBadge>
    </div>

    <BbDialog
      label="Delete account"
      :open="confirming"
      data-testid="confirm"
      @bb-close="confirming = false"
    >
      <div class="stack">
        <p>This cannot be undone.</p>
        <div class="row">
          <BbButton variant="ghost" @click="confirming = false">Cancel</BbButton>
          <BbButton variant="danger" data-testid="confirm-delete" @click="remove">Delete</BbButton>
        </div>
      </div>
    </BbDialog>

    <BbToastRegion />
  </main>
</template>
