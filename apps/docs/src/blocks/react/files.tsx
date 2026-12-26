import { Button, FileDrop, Icon, List, ListItem, Menu, MenuItem, Progress } from '@bonbon-ui/react';
import type { BbFileDrop } from 'bonbon-ui/file-drop';
import type { BbList } from 'bonbon-ui/list';
import { toast } from 'bonbon-ui/toast';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';

const start = [
  { name: 'Price list 2026', kind: 'PDF', accent: 'pink', what: 'PDF, 1.2 MB, today' },
  { name: 'Farm photos', kind: 'ZIP', accent: 'sky', what: 'Pictures, 8.4 MB, yesterday' },
  { name: 'Orders of November', kind: 'CSV', accent: 'mint', what: 'Table, 90 KB, 12 December' },
];

export function Files() {
  const [files, setFiles] = useState(start);
  const list = useRef<BbList>(null);

  const choose = (what: string, name: string) => {
    if (what === 'delete') {
      const at = files.findIndex((file) => file.name === name);
      flushSync(() => setFiles(files.filter((file) => file.name !== name)));
      // The button that had the focus is gone; the next one takes it.
      const buttons = list.current?.querySelectorAll<HTMLElement>('bb-button');
      buttons?.[Math.min(at, buttons.length - 1)]?.focus();
      toast({ message: `${name} is deleted`, variant: 'success' });
    } else {
      // Send the reader to the address of the file here.
      toast({ message: `${name} is on its way` });
    }
  };

  return (
    <section className="files">
      <h1>Files</h1>
      <FileDrop
        label="Add files"
        description="Up to 10 MB each"
        maxSize={10_000_000}
        multiple
        onChange={(event) => {
          // Upload the files here, then add a row for each.
          console.log('upload', (event.target as BbFileDrop).files.length);
        }}
      />
      <List ref={list} label="Files">
        {files.map(({ name, kind, accent, what }) => (
          <ListItem key={name} description={what}>
            <span slot="start" className="files-kind" data-accent={accent}>
              {kind}
            </span>
            {name}
            <Menu
              slot="end"
              label={name}
              placement="bottom-end"
              onChoose={(event) => choose(event.detail.value, name)}
            >
              <Button slot="trigger" size="sm" variant="ghost" aria-label={`More for ${name}`}>
                <Icon name="more" />
              </Button>
              <MenuItem value="download">Download</MenuItem>
              <MenuItem value="delete" variant="danger">
                Delete
              </MenuItem>
            </Menu>
          </ListItem>
        ))}
      </List>
      <Progress label="2.1 of 5 GB used" value={42} />
    </section>
  );
}
