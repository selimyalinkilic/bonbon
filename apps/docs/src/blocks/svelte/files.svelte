<script lang="ts">
  import {
    Button,
    FileDrop,
    Icon,
    List,
    ListItem,
    Menu,
    MenuItem,
    Progress,
  } from '@bonbon-ui/svelte';
  import type { BbFileDrop } from 'bonbon-ui/file-drop';
  import { toast } from 'bonbon-ui/toast';
  import { tick } from 'svelte';

  let files = $state([
    { name: 'Price list 2026', kind: 'PDF', accent: 'pink', what: 'PDF, 1.2 MB, today' },
    { name: 'Farm photos', kind: 'ZIP', accent: 'sky', what: 'Pictures, 8.4 MB, yesterday' },
    { name: 'Orders of November', kind: 'CSV', accent: 'mint', what: 'Table, 90 KB, 12 December' },
  ]);
  let box = $state<HTMLElement>();

  const choose = async (what: string, name: string) => {
    if (what === 'delete') {
      const at = files.findIndex((file) => file.name === name);
      files.splice(at, 1);
      await tick();
      // The button that had the focus is gone; the next one takes it.
      const buttons = box?.querySelectorAll<HTMLElement>('bb-list bb-button');
      buttons?.[Math.min(at, buttons.length - 1)]?.focus();
      toast({ message: `${name} is deleted`, variant: 'success' });
    } else {
      // Send the reader to the address of the file here.
      toast({ message: `${name} is on its way` });
    }
  };
  const upload = (event: Event) => {
    // Upload the files here, then add a row for each.
    console.log('upload', (event.target as BbFileDrop).files.length);
  };
</script>

<section bind:this={box} class="files">
  <h1>Files</h1>
  <FileDrop
    label="Add files"
    description="Up to 10 MB each"
    maxSize={10_000_000}
    multiple
    onchange={upload}
  />
  <List label="Files">
    {#each files as file (file.name)}
      <ListItem description={file.what}>
        {#snippet children()}
          <span slot="start" class="files-kind" data-accent={file.accent}>{file.kind}</span>
          {file.name}
          <Menu
            slot="end"
            label={file.name}
            placement="bottom-end"
            onbb-choose={(event) => choose(event.detail.value, file.name)}
          >
            {#snippet children()}
              <Button slot="trigger" size="sm" variant="ghost" aria-label={`More for ${file.name}`}>
                <Icon name="more" />
              </Button>
              <MenuItem value="download">Download</MenuItem>
              <MenuItem value="delete" variant="danger">Delete</MenuItem>
            {/snippet}
          </Menu>
        {/snippet}
      </ListItem>
    {/each}
  </List>
  <Progress label="2.1 of 5 GB used" value={42} />
</section>
