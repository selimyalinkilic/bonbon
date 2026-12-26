<script lang="ts">
  import {
    Badge,
    Button,
    Card,
    Checkbox,
    Dialog,
    Input,
    Option,
    Progress,
    Select,
    Switch,
    Tab,
    TabPanel,
    Tabs,
    ThemeToggle,
    ToastRegion,
  } from '@bonbon-ui/svelte';
  import { toast } from 'bonbon-ui/toast';

  let name = $state('Robin');
  let language = $state('en');
  let newsletter = $state(true);
  let terms = $state(false);
  let confirming = $state(false);
  let saved = $state(0);

  function save() {
    saved += 1;
    toast({ message: `Saved settings for ${name}`, variant: 'success', testId: 'saved-toast' });
  }

  function remove() {
    confirming = false;
    toast({ message: 'Account deleted', variant: 'error', testId: 'deleted-toast' });
  }
</script>

<svelte:head>
  <title>bonbonUI on SvelteKit</title>
</svelte:head>

<main class="page">
  <div class="row" style="justify-content: space-between">
    <h1>Settings</h1>
    <ThemeToggle />
  </div>

  <Card>
    <Tabs value="profile">
      <Tab value="profile">Profile</Tab>
      <Tab value="notifications">Notifications</Tab>
      <TabPanel value="profile">
        <div class="stack">
          <Input label="Name" name="name" bind:value={name} />
          <Select label="Language" bind:value={language}>
            <Option value="en">English</Option>
            <Option value="de">Deutsch</Option>
          </Select>
          <Progress label="Profile complete" value={saved > 0 ? 100 : 60} showValue />
        </div>
      </TabPanel>
      <TabPanel value="notifications">
        <div class="stack">
          <Switch bind:checked={newsletter}>Send the newsletter</Switch>
          <Checkbox bind:checked={terms}>I read the terms</Checkbox>
        </div>
      </TabPanel>
    </Tabs>
  </Card>

  <div class="row">
    <Button data-testid="save" onclick={save}>Save</Button>
    <Button variant="danger" data-testid="delete" onclick={() => (confirming = true)}>
      Delete account
    </Button>
    <Badge>{saved} saved</Badge>
  </div>

  <Dialog label="Delete account" open={confirming} data-testid="confirm" onbb-close={() => (confirming = false)}>
    <div class="stack">
      <p>This cannot be undone.</p>
      <div class="row">
        <Button variant="ghost" onclick={() => (confirming = false)}>Cancel</Button>
        <Button variant="danger" data-testid="confirm-delete" onclick={remove}>Delete</Button>
      </div>
    </div>
  </Dialog>

  <ToastRegion />
</main>
