<script setup lang="ts">
import {
  BbButton,
  BbCard,
  BbCelebrate,
  BbDatePicker,
  BbEmptyState,
  BbInput,
  BbNumberField,
  BbPhoneInput,
  BbSticker,
  BbTextarea,
  BbTimePicker,
} from '@bonbon-ui/vue';
import { nextTick, ref, useTemplateRef } from 'vue';

// Today as 2027-06-01; `sv` writes a day like this.
const today = new Date().toLocaleDateString('sv');
// Closed on Mondays. Leave out the days without a free table here too.
const isClosed = (date: string) => new Date(`${date}T12:00`).getDay() === 1;

const booked = ref('');
const first = useTemplateRef<InstanceType<typeof BbDatePicker>>('first');
const time = useTemplateRef<InstanceType<typeof BbTimePicker>>('time');
const name = useTemplateRef<InstanceType<typeof BbInput>>('name');
const wish = useTemplateRef<InstanceType<typeof BbTextarea>>('wish');
const done = useTemplateRef<InstanceType<typeof BbEmptyState>>('done');
const party = useTemplateRef<InstanceType<typeof BbCelebrate>>('party');

defineExpose({
  /** Fills the form in and goes to the name. */
  suggest: (date: string, hour: string, text: string) => {
    if (first.value) first.value.$el.value = date;
    if (time.value) time.value.$el.value = hour;
    if (wish.value) wish.value.$el.value = text;
    name.value?.$el.focus({ preventScroll: true });
  },
});

const submit = async (event: Event) => {
  // Send the form to your server here.
  const data = new FormData(event.target as HTMLFormElement);
  const { day, time, guests } = Object.fromEntries(data);
  const when = new Date(`${day}T${time}`);
  const date = when.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' });
  booked.value = `${date} at ${time}, for ${guests}. See you then!`;
  await nextTick();
  done.value?.$el.focus();
  party.value?.$el.celebrate();
};
const change = async () => {
  booked.value = '';
  await nextTick();
  first.value?.$el.focus();
};
</script>

<template>
  <section class="booking" aria-labelledby="booking-title">
    <BbCard>
      <h2 id="booking-title" slot="heading">Book a table</h2>
      <form :hidden="booked !== ''" @submit.prevent="submit">
        <p>Tuesday to Sunday, from five in the evening.</p>
        <div class="booking-when">
          <BbDatePicker
            ref="first"
            name="day"
            label="Day"
            :min="today"
            :is-disabled="isClosed"
            required
          />
          <BbTimePicker
            ref="time"
            name="time"
            label="Time"
            placeholder="19:30"
            min="17:00"
            max="21:30"
            :step="15"
            required
          />
          <BbNumberField name="guests" label="Guests" :value="2" :min="1" :max="8" />
        </div>
        <BbInput ref="name" name="name" label="Name" autocomplete="name" required />
        <BbPhoneInput name="phone" label="Phone" country="GB" required />
        <BbTextarea
          ref="wish"
          name="wish"
          label="Anything we should know?"
          description="An allergy, a birthday, a dog"
          :rows="2"
        />
        <BbButton type="submit">Book the table</BbButton>
      </form>
      <BbEmptyState ref="done" tabindex="-1" :hidden="booked === ''">
        <BbCelebrate ref="party" slot="picture">
          <BbSticker shape="flower" size="lg">Yes!</BbSticker>
        </BbCelebrate>
        <h3 slot="heading">Your table is booked</h3>
        <span>{{ booked }}</span>
        <BbButton slot="actions" variant="ghost" @click="change">Change it</BbButton>
      </BbEmptyState>
    </BbCard>
  </section>
</template>
