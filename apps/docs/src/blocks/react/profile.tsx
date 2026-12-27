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
} from '@bonbon-ui/react';
import { Cropper } from '@bonbon-ui/react/cropper';
import type { BbCropper } from '@bonbon-ui/cropper';
import type { BbDialog } from 'bonbon-ui/dialog';
import type { BbFileDrop } from 'bonbon-ui/file-drop';
import { toast } from 'bonbon-ui/toast';
import { useRef, useState, type FormEvent } from 'react';

export function Profile() {
  const [picture, setPicture] = useState('/demo/person-1.svg');
  const dialog = useRef<BbDialog>(null);
  const cropper = useRef<BbCropper>(null);

  const load = (drop: BbFileDrop) => {
    const [file] = drop.files;
    if (file) void cropper.current?.load(file);
  };
  const use = async () => {
    const file = await cropper.current?.toBlob({ width: 256 });
    if (!file) return;
    // Send the file to your server here.
    URL.revokeObjectURL(picture);
    setPicture(URL.createObjectURL(file));
    dialog.current?.close();
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Send new FormData(event.currentTarget) to your server, then say that it worked.
    toast({ message: 'Your profile is saved', variant: 'success' });
  };

  return (
    <section className="profile">
      <h1>Your profile</h1>
      <form onSubmit={submit}>
        <div className="profile-picture">
          <img src={picture} alt="Your picture" width="128" height="128" />
          <div>
            <p>Others see it beside your reviews and messages.</p>
            <Button size="sm" variant="ghost" onClick={() => dialog.current?.show()}>
              Change the picture
            </Button>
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
        <div className="profile-actions">
          <Switch name="visible" value="yes" checked>
            Everybody can see it
          </Switch>
          <Button type="submit">Save</Button>
        </div>
      </form>
      <Dialog ref={dialog}>
        <h2 slot="heading">Your picture</h2>
        <div className="profile-crop">
          <Cropper ref={cropper} label="Your picture" shape="round" fixed noFlip>
            <img src="/demo/person-1.svg" alt="" />
          </Cropper>
          <FileDrop
            label="Take another one"
            accept="image/*"
            onChange={(event) => load(event.currentTarget as BbFileDrop)}
          >
            Drop a picture here or choose one
          </FileDrop>
        </div>
        <Button slot="footer" variant="ghost" onClick={() => dialog.current?.close()}>
          Cancel
        </Button>
        <Button slot="footer" onClick={() => void use()}>
          Use it
        </Button>
      </Dialog>
    </section>
  );
}
