import { Component, ElementRef, Injector, afterNextRender, inject, signal } from '@angular/core';
import {
  BbButton,
  BbFileDrop,
  BbIcon,
  BbList,
  BbListItem,
  BbMenu,
  BbMenuItem,
  BbProgress,
} from '@bonbon-ui/angular';
import { toast } from 'bonbon-ui/toast';

const start = [
  { name: 'Price list 2026', kind: 'PDF', accent: 'pink', what: 'PDF, 1.2 MB, today' },
  { name: 'Farm photos', kind: 'ZIP', accent: 'sky', what: 'Pictures, 8.4 MB, yesterday' },
  { name: 'Orders of November', kind: 'CSV', accent: 'mint', what: 'Table, 90 KB, 12 December' },
];

@Component({
  selector: 'app-files',
  imports: [BbButton, BbFileDrop, BbIcon, BbList, BbListItem, BbMenu, BbMenuItem, BbProgress],
  template: `
    <section class="files">
      <h1>Files</h1>
      <bb-file-drop
        label="Add files"
        description="Up to 10 MB each"
        [maxSize]="10_000_000"
        [multiple]="true"
        (change)="upload($any($event.target).files)"
      />
      <bb-list label="Files">
        @for (file of files(); track file.name) {
          <bb-list-item [description]="file.what">
            <span slot="start" class="files-kind" [attr.data-accent]="file.accent">
              {{ file.kind }}
            </span>
            {{ file.name }}
            <bb-menu
              slot="end"
              [label]="file.name"
              placement="bottom-end"
              (bbChoose)="choose($event.detail.value, file.name)"
            >
              <bb-button
                slot="trigger"
                size="sm"
                variant="ghost"
                [attr.aria-label]="'More for ' + file.name"
              >
                <bb-icon name="more" />
              </bb-button>
              <bb-menu-item value="download">Download</bb-menu-item>
              <bb-menu-item value="delete" variant="danger">Delete</bb-menu-item>
            </bb-menu>
          </bb-list-item>
        }
      </bb-list>
      <bb-progress label="2.1 of 5 GB used" [value]="42" />
    </section>
  `,
})
export class Files {
  readonly injector = inject(Injector);
  readonly host: HTMLElement = inject(ElementRef).nativeElement;
  readonly files = signal(start);

  choose(what: string, name: string) {
    if (what === 'delete') {
      const at = this.files().findIndex((file) => file.name === name);
      this.files.update((all) => all.filter((file) => file.name !== name));
      // The button that had the focus is gone; the next one takes it.
      const next = () => {
        const buttons = this.host.querySelectorAll<HTMLElement>('bb-list bb-button');
        buttons[Math.min(at, buttons.length - 1)]?.focus();
      };
      afterNextRender(next, { injector: this.injector });
      toast({ message: `${name} is deleted`, variant: 'success' });
    } else {
      // Send the reader to the address of the file here.
      toast({ message: `${name} is on its way` });
    }
  }

  upload(files: File[]) {
    // Upload the files here, then add a row for each.
    console.log('upload', files.length);
  }
}
