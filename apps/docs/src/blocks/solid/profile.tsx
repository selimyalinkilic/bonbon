import '@bonbon-ui/solid';
import '@bonbon-ui/solid/cropper';
import '@bonbon-ui/cropper';
import 'bonbon-ui/button';
import 'bonbon-ui/country-select';
import 'bonbon-ui/dialog';
import 'bonbon-ui/field-group';
import 'bonbon-ui/file-drop';
import 'bonbon-ui/input';
import 'bonbon-ui/switch';
import 'bonbon-ui/tag-input';
import 'bonbon-ui/textarea';
import type { BbCropper } from '@bonbon-ui/cropper';
import type { BbDialog } from 'bonbon-ui/dialog';
import type { BbFileDrop } from 'bonbon-ui/file-drop';
import { toast } from 'bonbon-ui/toast';
import { createSignal } from 'solid-js';

export function Profile() {
  let dialog!: BbDialog;
  let cropper!: BbCropper;
  const [picture, setPicture] = createSignal('/demo/person-1.svg');

  const load = (event: Event) => {
    const [file] = (event.target as BbFileDrop).files;
    if (file) void cropper.load(file);
  };
  const use = async () => {
    const file = await cropper.toBlob({ width: 256 });
    if (!file) return;
    // Send the file to your server here.
    URL.revokeObjectURL(picture());
    setPicture(URL.createObjectURL(file));
    dialog.close();
  };
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    // Send the form to your server, then say that it worked.
    toast({ message: 'Your profile is saved', variant: 'success' });
  };

  return (
    <section class="profile">
      <h1>Your profile</h1>
      <form onSubmit={submit}>
        <div class="profile-picture">
          <img src={picture()} alt="Your picture" width="128" height="128" />
          <div>
            <p>Others see it beside your reviews and messages.</p>
            <bb-button size="sm" variant="ghost" onClick={() => dialog.show()}>
              Change the picture
            </bb-button>
          </div>
        </div>
        <bb-field-group framed label="About you" columns={2}>
          <bb-input name="name" label="Name" value="Maya Chen" autocomplete="name" required />
          <bb-input name="job" label="What you do" value="Roaster" />
          <bb-country-select name="country" label="Where you live" value="GB" />
          <bb-input name="site" type="url" label="Website" placeholder="https://" />
        </bb-field-group>
        <bb-textarea
          name="text"
          label="A few words"
          value="I roast on Tuesdays and swim before work."
          rows={3}
          maxlength={160}
          counter
        />
        <bb-tag-input name="topics" label="You like to talk about" value="Filter coffee,Bikes" />
        <div class="profile-actions">
          <bb-switch name="visible" value="yes" checked>
            Everybody can see it
          </bb-switch>
          <bb-button type="submit">Save</bb-button>
        </div>
      </form>
      <bb-dialog ref={(el) => (dialog = el as BbDialog)}>
        <h2 slot="heading">Your picture</h2>
        <div class="profile-crop">
          <bb-cropper
            ref={(el) => (cropper = el as BbCropper)}
            label="Your picture"
            shape="round"
            fixed
            no-flip
          >
            <img src="/demo/person-1.svg" alt="" />
          </bb-cropper>
          <bb-file-drop label="Take another one" accept="image/*" onChange={load}>
            Drop a picture here or choose one
          </bb-file-drop>
        </div>
        <bb-button slot="footer" variant="ghost" onClick={() => dialog.close()}>
          Cancel
        </bb-button>
        <bb-button slot="footer" onClick={use}>
          Use it
        </bb-button>
      </bb-dialog>
    </section>
  );
}
