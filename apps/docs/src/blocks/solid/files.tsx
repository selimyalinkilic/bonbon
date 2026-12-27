import '@bonbon-ui/solid';
import 'bonbon-ui/button';
import 'bonbon-ui/file-drop';
import 'bonbon-ui/icon';
import 'bonbon-ui/list';
import 'bonbon-ui/menu';
import 'bonbon-ui/progress';
import type { BbFileDrop } from 'bonbon-ui/file-drop';
import { toast } from 'bonbon-ui/toast';
import { For, createSignal, flush } from 'solid-js';

const start = [
  { name: 'Price list 2026', kind: 'PDF', accent: 'pink', what: 'PDF, 1.2 MB, today' },
  { name: 'Farm photos', kind: 'ZIP', accent: 'sky', what: 'Pictures, 8.4 MB, yesterday' },
  { name: 'Orders of November', kind: 'CSV', accent: 'mint', what: 'Table, 90 KB, 12 December' },
];

export function Files() {
  let box!: HTMLElement;
  const [files, setFiles] = createSignal(start);

  const choose = (what: string, name: string) => {
    if (what === 'delete') {
      const at = files().findIndex((file) => file.name === name);
      setFiles((all) => all.filter((file) => file.name !== name));
      flush();
      // The button that had the focus is gone; the next one takes it.
      const buttons = box.querySelectorAll<HTMLElement>('bb-list bb-button');
      buttons[Math.min(at, buttons.length - 1)]?.focus();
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

  return (
    <section ref={(el) => (box = el)} class="files">
      <h1>Files</h1>
      <bb-file-drop
        label="Add files"
        description="Up to 10 MB each"
        max-size={10_000_000}
        multiple
        onChange={upload}
      />
      <bb-list label="Files">
        <For each={files()}>
          {(file) => (
            <bb-list-item description={file.what}>
              <span slot="start" class="files-kind" data-accent={file.accent}>
                {file.kind}
              </span>
              {file.name}
              <bb-menu
                slot="end"
                label={file.name}
                placement="bottom-end"
                ref={(el) =>
                  el.addEventListener('bb-choose', (event) =>
                    choose((event as CustomEvent).detail.value, file.name),
                  )
                }
              >
                <bb-button
                  slot="trigger"
                  size="sm"
                  variant="ghost"
                  aria-label={`More for ${file.name}`}
                >
                  <bb-icon name="more" />
                </bb-button>
                <bb-menu-item value="download">Download</bb-menu-item>
                <bb-menu-item value="delete" variant="danger">
                  Delete
                </bb-menu-item>
              </bb-menu>
            </bb-list-item>
          )}
        </For>
      </bb-list>
      <bb-progress label="2.1 of 5 GB used" value={42} />
    </section>
  );
}
