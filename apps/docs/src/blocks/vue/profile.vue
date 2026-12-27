<script setup lang="ts">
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
} from '@bonbon-ui/vue';
import { BbCropper } from '@bonbon-ui/vue/cropper';
import { toast } from 'bonbon-ui/toast';
import { ref, useTemplateRef } from 'vue';

const picture = ref('/demo/person-1.svg');
const dialog = useTemplateRef<InstanceType<typeof BbDialog>>('dialog');
const cropper = useTemplateRef<InstanceType<typeof BbCropper>>('cropper');
const drop = useTemplateRef<InstanceType<typeof BbFileDrop>>('drop');

const load = () => {
  const [file] = drop.value?.$el.files ?? [];
  if (file) cropper.value?.$el.load(file);
};
const use = async () => {
  const file = await cropper.value?.$el.toBlob({ width: 256 });
  if (!file) return;
  // Send the file to your server here.
  URL.revokeObjectURL(picture.value);
  picture.value = URL.createObjectURL(file);
  dialog.value?.$el.close();
};
const submit = () => {
  // Send the form to your server, then say that it worked.
  toast({ message: 'Your profile is saved', variant: 'success' });
};
</script>

<template>
  <section class="profile">
    <h1>Your profile</h1>
    <form @submit.prevent="submit">
      <div class="profile-picture">
        <img :src="picture" alt="Your picture" width="128" height="128" />
        <div>
          <p>Others see it beside your reviews and messages.</p>
          <BbButton size="sm" variant="ghost" @click="dialog?.$el.show()">
            Change the picture
          </BbButton>
        </div>
      </div>
      <BbFieldGroup framed label="About you" :columns="2">
        <BbInput name="name" label="Name" value="Maya Chen" autocomplete="name" required />
        <BbInput name="job" label="What you do" value="Roaster" />
        <BbCountrySelect name="country" label="Where you live" value="GB" />
        <BbInput name="site" type="url" label="Website" placeholder="https://" />
      </BbFieldGroup>
      <BbTextarea
        name="text"
        label="A few words"
        value="I roast on Tuesdays and swim before work."
        :rows="3"
        :maxlength="160"
        counter
      />
      <BbTagInput name="topics" label="You like to talk about" value="Filter coffee,Bikes" />
      <div class="profile-actions">
        <BbSwitch name="visible" value="yes" checked>Everybody can see it</BbSwitch>
        <BbButton type="submit">Save</BbButton>
      </div>
    </form>
    <BbDialog ref="dialog">
      <h2 slot="heading">Your picture</h2>
      <div class="profile-crop">
        <BbCropper ref="cropper" label="Your picture" shape="round" fixed no-flip>
          <img src="/demo/person-1.svg" alt="" />
        </BbCropper>
        <BbFileDrop ref="drop" label="Take another one" accept="image/*" @change="load">
          Drop a picture here or choose one
        </BbFileDrop>
      </div>
      <BbButton slot="footer" variant="ghost" @click="dialog?.$el.close()">Cancel</BbButton>
      <BbButton slot="footer" @click="use">Use it</BbButton>
    </BbDialog>
  </section>
</template>
