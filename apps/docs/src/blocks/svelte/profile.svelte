<script lang="ts">
  import {
    Button,
    CountrySelect,
    Dialog,
    FieldGroup,
    FileDrop,
    Input,
    Switch,
    TagInput,
    Textarea,
  } from '@bonbon-ui/svelte';
  import { Cropper } from '@bonbon-ui/svelte/cropper';
  import type { BbCropper } from '@bonbon-ui/cropper';
  import type { BbDialog } from 'bonbon-ui/dialog';
  import type { BbFileDrop } from 'bonbon-ui/file-drop';
  import { toast } from 'bonbon-ui/toast';

  let picture = $state('/demo/person-1.svg');
  let dialog = $state<BbDialog | null>(null);
  let cropper = $state<BbCropper | null>(null);

  const load = (event: Event) => {
    const [file] = (event.target as BbFileDrop).files;
    if (file) void cropper?.load(file);
  };
  const use = async () => {
    const file = await cropper?.toBlob({ width: 256 });
    if (!file) return;
    // Send the file to your server here.
    URL.revokeObjectURL(picture);
    picture = URL.createObjectURL(file);
    dialog?.close();
  };
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    // Send the form to your server, then say that it worked.
    toast({ message: 'Your profile is saved', variant: 'success' });
  };
</script>

<section class="profile">
  <h1>Your profile</h1>
  <form onsubmit={submit}>
    <div class="profile-picture">
      <!-- svelte-ignore a11y_img_redundant_alt -->
      <img src={picture} alt="Your picture" width="128" height="128" />
      <div>
        <p>Others see it beside your reviews and messages.</p>
        <Button size="sm" variant="ghost" onclick={() => dialog?.show()}>Change the picture</Button>
      </div>
    </div>
    <FieldGroup framed label="About you" columns={2}>
      <Input name="name" label="Name" value="Maya Chen" autocomplete="name" required />
      <Input name="job" label="What you do" value="Roaster" />
      <CountrySelect name="country" label="Where you live" value="GB" />
      <Input name="site" type="url" label="Website" placeholder="https://" />
    </FieldGroup>
    <Textarea
      name="text"
      label="A few words"
      value="I roast on Tuesdays and swim before work."
      rows={3}
      maxlength={160}
      counter
    />
    <TagInput name="topics" label="You like to talk about" value="Filter coffee,Bikes" />
    <div class="profile-actions">
      <Switch name="visible" value="yes" checked>Everybody can see it</Switch>
      <Button type="submit">Save</Button>
    </div>
  </form>
  <Dialog bind:el={dialog}>
    {#snippet children()}
      <h2 slot="heading">Your picture</h2>
      <div class="profile-crop">
        <Cropper bind:el={cropper} label="Your picture" shape="round" fixed noFlip>
          <img src="/demo/person-1.svg" alt="" />
        </Cropper>
        <FileDrop label="Take another one" accept="image/*" onchange={load}>
          Drop a picture here or choose one
        </FileDrop>
      </div>
      <Button slot="footer" variant="ghost" onclick={() => dialog?.close()}>Cancel</Button>
      <Button slot="footer" onclick={use}>Use it</Button>
    {/snippet}
  </Dialog>
</section>
