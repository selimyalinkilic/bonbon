import { Component, ElementRef, signal, viewChild } from '@angular/core';
import {
  BbButton,
  BbCountrySelect,
  BbDialog,
  BbFieldGroup,
  BbFileDrop,
  BbInput,
  BbSwitch,
  BbTagInput,
  BbTextarea,
} from '@bonbon-ui/angular';
import { BbCropper } from '@bonbon-ui/angular/cropper';
import { toast } from 'bonbon-ui/toast';

@Component({
  selector: 'app-profile',
  imports: [
    BbButton,
    BbCountrySelect,
    BbCropper,
    BbDialog,
    BbFieldGroup,
    BbFileDrop,
    BbInput,
    BbSwitch,
    BbTagInput,
    BbTextarea,
  ],
  template: `
    <section class="profile">
      <h1>Your profile</h1>
      <form (submit)="submit($event)">
        <div class="profile-picture">
          <img [src]="picture()" alt="Your picture" width="128" height="128" />
          <div>
            <p>Others see it beside your reviews and messages.</p>
            <bb-button size="sm" variant="ghost" (click)="changing.set(true)">
              Change the picture
            </bb-button>
          </div>
        </div>
        <bb-field-group [framed]="true" label="About you" [columns]="2">
          <bb-input
            name="name"
            label="Name"
            value="Maya Chen"
            autocomplete="name"
            [required]="true"
          />
          <bb-input name="job" label="What you do" value="Roaster" />
          <bb-country-select name="country" label="Where you live" value="GB" />
          <bb-input name="site" type="url" label="Website" placeholder="https://" />
        </bb-field-group>
        <bb-textarea
          name="text"
          label="A few words"
          value="I roast on Tuesdays and swim before work."
          [rows]="3"
          [maxlength]="160"
          [counter]="true"
        />
        <bb-tag-input name="topics" label="You like to talk about" value="Filter coffee,Bikes" />
        <div class="profile-actions">
          <bb-switch name="visible" value="yes" [checked]="true">Everybody can see it</bb-switch>
          <bb-button type="submit">Save</bb-button>
        </div>
      </form>
      <bb-dialog [open]="changing()" (bbClose)="changing.set(false)">
        <h2 slot="heading">Your picture</h2>
        <div class="profile-crop">
          <bb-cropper #cropper label="Your picture" shape="round" [fixed]="true" [noFlip]="true">
            <img src="/demo/person-1.svg" alt="" />
          </bb-cropper>
          <bb-file-drop
            label="Take another one"
            accept="image/*"
            (change)="load($any($event.target).files)"
          >
            Drop a picture here or choose one
          </bb-file-drop>
        </div>
        <bb-button slot="footer" variant="ghost" (click)="changing.set(false)">Cancel</bb-button>
        <bb-button slot="footer" (click)="use()">Use it</bb-button>
      </bb-dialog>
    </section>
  `,
})
export class Profile {
  readonly picture = signal('/demo/person-1.svg');
  readonly changing = signal(false);
  readonly cropper = viewChild.required('cropper', { read: ElementRef });

  load([file]: File[]) {
    if (file) this.cropper().nativeElement.load(file);
  }

  async use() {
    const file: Blob | null = await this.cropper().nativeElement.toBlob({ width: 256 });
    if (!file) return;
    // Send the file to your server here.
    URL.revokeObjectURL(this.picture());
    this.picture.set(URL.createObjectURL(file));
    this.changing.set(false);
  }

  submit(event: Event) {
    event.preventDefault();
    // Send the form to your server, then say that it worked.
    toast({ message: 'Your profile is saved', variant: 'success' });
  }
}
